using DiscordClone.Api.Data;
using DiscordClone.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace DiscordClone.Api.Endpoints;

public static class FriendEndpoints
{
    public static IEndpointRouteBuilder MapFriendEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/friends",
            async (AppDbContext db, ClaimsPrincipal principal) =>
            {
                var userId = principal.FindFirstValue(ClaimTypes.NameIdentifier);

                if (userId is null)
                {
                    return Results.Unauthorized();
                }

                return Results.Ok(await FriendsForUser(db, userId));
            })
            .RequireAuthorization();

        app.MapDelete("/api/friends/{friendId}",
            async (
                AppDbContext db,
                ClaimsPrincipal principal,
                IHubContext<ChatHub> hub,
                string friendId) =>
            {
                var userId = principal.FindFirstValue(ClaimTypes.NameIdentifier);

                if (userId is null)
                {
                    return Results.Unauthorized();
                }

                if (friendId == userId)
                {
                    return Results.BadRequest(new FriendErrorResponse(["You cannot remove yourself as a friend."]));
                }

                var (userAId, userBId) = OrderedFriendshipIds(userId, friendId);
                var friendship = await db.Friendships.FirstOrDefaultAsync(friendship =>
                    friendship.UserAId == userAId &&
                    friendship.UserBId == userBId);

                if (friendship is null)
                {
                    return Results.Ok();
                }

                db.Friendships.Remove(friendship);
                await db.SaveChangesAsync();

                await hub.Clients.User(userId).SendAsync("FriendRemoved", friendId);
                await hub.Clients.User(friendId).SendAsync("FriendRemoved", userId);

                return Results.Ok();
            })
            .RequireAuthorization();

        app.MapGet("/api/friend-requests/pending",
            async (AppDbContext db, ClaimsPrincipal principal) =>
            {
                var userId = principal.FindFirstValue(ClaimTypes.NameIdentifier);

                if (userId is null)
                {
                    return Results.Unauthorized();
                }

                return Results.Ok(await FriendRequestsForUser(db, userId, outgoing: false));
            })
            .RequireAuthorization();

        app.MapGet("/api/friend-requests/outgoing",
            async (AppDbContext db, ClaimsPrincipal principal) =>
            {
                var userId = principal.FindFirstValue(ClaimTypes.NameIdentifier);

                if (userId is null)
                {
                    return Results.Unauthorized();
                }

                return Results.Ok(await FriendRequestsForUser(db, userId, outgoing: true));
            })
            .RequireAuthorization();

        app.MapPost("/api/friend-requests",
            async (
                AppDbContext db,
                ClaimsPrincipal principal,
                UserManager<AppUser> userManager,
                IHubContext<ChatHub> hub,
                SendFriendRequestRequest request) =>
            {
                var fromUserId = principal.FindFirstValue(ClaimTypes.NameIdentifier);

                if (fromUserId is null)
                {
                    return Results.Unauthorized();
                }

                var username = SlugFromUserName(request.Username);

                if (string.IsNullOrWhiteSpace(username))
                {
                    return Results.BadRequest(new FriendErrorResponse(["Enter a username."]));
                }

                var toUser = await userManager.FindByNameAsync(username);

                if (toUser is null)
                {
                    return Results.NotFound(new FriendErrorResponse(["That username does not exist."]));
                }

                if (toUser.Id == fromUserId)
                {
                    return Results.BadRequest(new FriendErrorResponse(["You cannot send a friend request to yourself."]));
                }

                if (await AreFriends(db, fromUserId, toUser.Id))
                {
                    return Results.BadRequest(new FriendErrorResponse(["You are already friends with that user."]));
                }

                var pendingRequestExists = await db.FriendRequests.AnyAsync(friendRequest =>
                    friendRequest.FromUserId == fromUserId &&
                    friendRequest.ToUserId == toUser.Id);

                if (pendingRequestExists)
                {
                    return Results.BadRequest(new FriendErrorResponse(["Friend request already sent."]));
                }

                var incomingRequestExists = await db.FriendRequests.AnyAsync(friendRequest =>
                    friendRequest.FromUserId == toUser.Id &&
                    friendRequest.ToUserId == fromUserId);

                if (incomingRequestExists)
                {
                    return Results.BadRequest(new FriendErrorResponse(["That user has already sent you a friend request."]));
                }

                var friendRequest = new FriendRequest
                {
                    FromUserId = fromUserId,
                    ToUserId = toUser.Id,
                    CreatedAtUtc = DateTime.UtcNow
                };

                db.FriendRequests.Add(friendRequest);
                await db.SaveChangesAsync();

                var response = await ToFriendRequestResponse(db, friendRequest);

                if (response is not null)
                {
                    await hub.Clients.User(toUser.Id).SendAsync("ReceiveFriendRequest", response);
                }

                return Results.Ok(response);
            })
            .RequireAuthorization();

        app.MapPost("/api/friend-requests/{requestId:int}/accept",
            async (AppDbContext db, ClaimsPrincipal principal, IHubContext<ChatHub> hub, int requestId) =>
            {
                var userId = principal.FindFirstValue(ClaimTypes.NameIdentifier);

                if (userId is null)
                {
                    return Results.Unauthorized();
                }

                var request = await db.FriendRequests.FirstOrDefaultAsync(friendRequest =>
                    friendRequest.Id == requestId &&
                    friendRequest.ToUserId == userId);

                if (request is null)
                {
                    return Results.NotFound();
                }

                var (userAId, userBId) = OrderedFriendshipIds(request.FromUserId, request.ToUserId);

                if (!await db.Friendships.AnyAsync(friendship => friendship.UserAId == userAId && friendship.UserBId == userBId))
                {
                    db.Friendships.Add(new Friendship
                    {
                        UserAId = userAId,
                        UserBId = userBId,
                        CreatedAtUtc = DateTime.UtcNow
                    });
                }

                db.FriendRequests.Remove(request);
                await db.SaveChangesAsync();

                var friendForReceiver = await FriendResponseForUser(db, request.FromUserId);
                var friendForSender = await FriendResponseForUser(db, request.ToUserId);

                if (friendForReceiver is not null)
                {
                    await hub.Clients.User(request.ToUserId).SendAsync("FriendRequestAccepted", friendForReceiver);
                }

                if (friendForSender is not null)
                {
                    await hub.Clients.User(request.FromUserId).SendAsync("FriendRequestAccepted", friendForSender);
                }

                return friendForReceiver is null ? Results.NotFound() : Results.Ok(friendForReceiver);
            })
            .RequireAuthorization();

        app.MapPost("/api/friend-requests/{requestId:int}/decline",
            async (AppDbContext db, ClaimsPrincipal principal, IHubContext<ChatHub> hub, int requestId) =>
            {
                var userId = principal.FindFirstValue(ClaimTypes.NameIdentifier);

                if (userId is null)
                {
                    return Results.Unauthorized();
                }

                var request = await db.FriendRequests.FirstOrDefaultAsync(friendRequest =>
                    friendRequest.Id == requestId &&
                    friendRequest.ToUserId == userId);

                if (request is null)
                {
                    return Results.NotFound();
                }

                db.FriendRequests.Remove(request);
                await db.SaveChangesAsync();

                await hub.Clients.User(request.FromUserId).SendAsync("FriendRequestDeclined", request.Id);

                return Results.Ok();
            })
            .RequireAuthorization();

        return app;
    }

    private static string SlugFromUserName(string value)
    {
        var safeCharacters = value
            .Trim()
            .ToLowerInvariant()
            .Select(character => char.IsLetterOrDigit(character) ? character : '-')
            .ToArray();
        var slug = string.Join("-", new string(safeCharacters).Split('-', StringSplitOptions.RemoveEmptyEntries));
        return slug;
    }

    private static (string UserAId, string UserBId) OrderedFriendshipIds(string leftUserId, string rightUserId)
    {
        return string.CompareOrdinal(leftUserId, rightUserId) <= 0
            ? (leftUserId, rightUserId)
            : (rightUserId, leftUserId);
    }

    private static Task<bool> AreFriends(AppDbContext db, string leftUserId, string rightUserId)
    {
        var (userAId, userBId) = OrderedFriendshipIds(leftUserId, rightUserId);
        return db.Friendships.AnyAsync(friendship => friendship.UserAId == userAId && friendship.UserBId == userBId);
    }

    private static async Task<FriendResponse[]> FriendsForUser(AppDbContext db, string userId)
    {
        var friendIds = await db.Friendships
            .Where(friendship => friendship.UserAId == userId || friendship.UserBId == userId)
            .Select(friendship => friendship.UserAId == userId ? friendship.UserBId : friendship.UserAId)
            .ToArrayAsync();

        return await db.Users
            .Where(user => friendIds.Contains(user.Id))
            .OrderBy(user => user.DisplayName)
            .Select(user => new FriendResponse(user.Id, user.DisplayName, user.UserName ?? user.Id, user.AvatarDataUrl))
            .ToArrayAsync();
    }

    private static async Task<FriendResponse?> FriendResponseForUser(AppDbContext db, string userId)
    {
        var user = await db.Users.FirstOrDefaultAsync(user => user.Id == userId);
        return user is null
            ? null
            : new FriendResponse(user.Id, user.DisplayName, user.UserName ?? user.Id, user.AvatarDataUrl);
    }

    private static async Task<FriendRequestResponse[]> FriendRequestsForUser(
        AppDbContext db,
        string userId,
        bool outgoing)
    {
        var requests = await db.FriendRequests
            .Where(request => outgoing ? request.FromUserId == userId : request.ToUserId == userId)
            .OrderByDescending(request => request.CreatedAtUtc)
            .ToListAsync();

        return await ToFriendRequestResponses(db, requests);
    }

    private static async Task<FriendRequestResponse?> ToFriendRequestResponse(AppDbContext db, FriendRequest request)
    {
        var fromUser = await db.Users.FirstOrDefaultAsync(user => user.Id == request.FromUserId);
        var toUser = await db.Users.FirstOrDefaultAsync(user => user.Id == request.ToUserId);

        if (fromUser is null || toUser is null)
        {
            return null;
        }

        return new FriendRequestResponse(
            request.Id,
            request.FromUserId,
            fromUser.DisplayName,
            fromUser.UserName ?? fromUser.Id,
            fromUser.AvatarDataUrl,
            request.ToUserId,
            toUser.DisplayName,
            toUser.UserName ?? toUser.Id,
            toUser.AvatarDataUrl,
            request.CreatedAtUtc);
    }

    private static async Task<FriendRequestResponse[]> ToFriendRequestResponses(
        AppDbContext db,
        IEnumerable<FriendRequest> requests)
    {
        var requestList = requests.ToArray();
        var requestUserIds = requestList
            .SelectMany(request => new[] { request.FromUserId, request.ToUserId })
            .Distinct()
            .ToArray();
        var users = await db.Users
            .Where(user => requestUserIds.Contains(user.Id))
            .ToDictionaryAsync(user => user.Id);

        return requestList
            .Where(request => users.ContainsKey(request.FromUserId) && users.ContainsKey(request.ToUserId))
            .Select(request =>
            {
                var fromUser = users[request.FromUserId];
                var toUser = users[request.ToUserId];
                return new FriendRequestResponse(
                    request.Id,
                    request.FromUserId,
                    fromUser.DisplayName,
                    fromUser.UserName ?? fromUser.Id,
                    fromUser.AvatarDataUrl,
                    request.ToUserId,
                    toUser.DisplayName,
                    toUser.UserName ?? toUser.Id,
                    toUser.AvatarDataUrl,
                    request.CreatedAtUtc);
            })
            .ToArray();
    }

    private sealed record SendFriendRequestRequest(
        string Username
    );

    private sealed record FriendRequestResponse(
        int Id,
        string FromUserId,
        string FromName,
        string FromUsername,
        string? FromAvatarDataUrl,
        string ToUserId,
        string ToName,
        string ToUsername,
        string? ToAvatarDataUrl,
        DateTime CreatedAtUtc
    );

    private sealed record FriendResponse(
        string Id,
        string Name,
        string Username,
        string? AvatarDataUrl
    );

    private sealed record FriendErrorResponse(
        string[] Errors
    );
}
