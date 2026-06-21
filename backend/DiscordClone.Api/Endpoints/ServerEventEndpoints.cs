using DiscordClone.Api.Data;
using DiscordClone.Api.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace DiscordClone.Api.Endpoints;

public static class ServerEventEndpoints
{
    public static IEndpointRouteBuilder MapServerEventEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/servers/{serverId}/events",
            async (AppDbContext db, ClaimsPrincipal user, string serverId) =>
            {
                var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Results.Unauthorized();
                }

                if (!await UserIsServerMember(db, serverId, userId))
                {
                    return Results.Forbid();
                }

                var events = await db.ServerEvents
                    .Where(serverEvent => serverEvent.ServerId == serverId)
                    .OrderBy(serverEvent => serverEvent.StartsAt)
                    .ToListAsync();
                var eventIds = events.Select(serverEvent => serverEvent.Id).ToArray();

                var rsvpCountsByEventId = await db.ServerEventRsvps
                    .Where(rsvp => eventIds.Contains(rsvp.ServerEventId))
                    .GroupBy(rsvp => rsvp.ServerEventId)
                    .ToDictionaryAsync(group => group.Key, group => group.Count());

                var rsvpedEventIds = await db.ServerEventRsvps
                    .Where(rsvp => rsvp.UserId == userId && eventIds.Contains(rsvp.ServerEventId))
                    .Select(rsvp => rsvp.ServerEventId)
                    .ToListAsync();
                var rsvpedEventIdSet = rsvpedEventIds.ToHashSet();
                var interestedUsersByEventId = await InterestedUsersByEventId(db, eventIds);
                var createdByUserIds = events.Select(serverEvent => serverEvent.CreatedByUserId).Distinct().ToArray();
                var creators = await db.Users
                    .Where(user => createdByUserIds.Contains(user.Id))
                    .ToListAsync();
                var creatorsById = creators.ToDictionary(user => user.Id, ToEventUserResponse);

                return Results.Ok(events.Select(serverEvent => ToResponse(
                    serverEvent,
                    rsvpCountsByEventId.GetValueOrDefault(serverEvent.Id),
                    rsvpedEventIdSet.Contains(serverEvent.Id),
                    interestedUsersByEventId.GetValueOrDefault(serverEvent.Id, []),
                    creatorsById.GetValueOrDefault(serverEvent.CreatedByUserId))));
            })
            .RequireAuthorization();

        app.MapPost("/api/servers/{serverId}/events",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId,
                UpsertServerEventRequest request) =>
            {
                var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Results.Unauthorized();
                }

                if (!await UserCanManageEvents(db, serverId, userId))
                {
                    return Results.Forbid();
                }

                var validationError = await ValidateEventRequest(db, serverId, request);

                if (validationError is not null)
                {
                    return Results.BadRequest(validationError);
                }

                var serverEvent = new ServerEvent
                {
                    ServerId = serverId,
                    Title = request.Title.Trim(),
                    Description = request.Description?.Trim() ?? "",
                    StartsAt = request.StartsAt.ToUniversalTime(),
                    EndsAt = request.EndsAt?.ToUniversalTime(),
                    EventType = NormalizedEventType(request.EventType),
                    VoiceChannelName = NormalizedEventType(request.EventType) == "Voice" ? request.VoiceChannelName?.Trim() : null,
                    ExternalUrl = NormalizedEventType(request.EventType) == "External" ? request.ExternalUrl?.Trim() : null,
                    PhysicalLocation = NormalizedEventType(request.EventType) == "Location" ? request.PhysicalLocation?.Trim() : null,
                    CreatedByUserId = userId,
                };

                db.ServerEvents.Add(serverEvent);
                await db.SaveChangesAsync();

                db.ServerEventRsvps.Add(new ServerEventRsvp
                {
                    ServerEventId = serverEvent.Id,
                    UserId = userId
                });
                await db.SaveChangesAsync();
                await hub.Clients.All.SendAsync("ServerEventsChanged", serverId);

                var creatorUser = await db.Users
                    .Where(user => user.Id == userId)
                    .FirstOrDefaultAsync();
                var creator = creatorUser is null ? null : ToEventUserResponse(creatorUser);
                var interestedUsers = creator is null ? [] : new[] { creator };

                return Results.Ok(ToResponse(serverEvent, 1, true, interestedUsers, creator));
            })
            .RequireAuthorization();

        app.MapPut("/api/servers/{serverId}/events/{eventId:int}",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId,
                int eventId,
                UpsertServerEventRequest request) =>
            {
                var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Results.Unauthorized();
                }

                if (!await UserCanManageEvents(db, serverId, userId))
                {
                    return Results.Forbid();
                }

                var serverEvent = await db.ServerEvents.FirstOrDefaultAsync(serverEvent =>
                    serverEvent.Id == eventId &&
                    serverEvent.ServerId == serverId);

                if (serverEvent is null)
                {
                    return Results.NotFound();
                }

                var validationError = await ValidateEventRequest(db, serverId, request);

                if (validationError is not null)
                {
                    return Results.BadRequest(validationError);
                }

                serverEvent.Title = request.Title.Trim();
                serverEvent.Description = request.Description?.Trim() ?? "";
                serverEvent.StartsAt = request.StartsAt.ToUniversalTime();
                serverEvent.EndsAt = request.EndsAt?.ToUniversalTime();
                serverEvent.EventType = NormalizedEventType(request.EventType);
                serverEvent.VoiceChannelName = serverEvent.EventType == "Voice" ? request.VoiceChannelName?.Trim() : null;
                serverEvent.ExternalUrl = serverEvent.EventType == "External" ? request.ExternalUrl?.Trim() : null;
                serverEvent.PhysicalLocation = serverEvent.EventType == "Location" ? request.PhysicalLocation?.Trim() : null;

                await db.SaveChangesAsync();
                await hub.Clients.All.SendAsync("ServerEventsChanged", serverId);

                var rsvpCount = await db.ServerEventRsvps.CountAsync(rsvp => rsvp.ServerEventId == eventId);
                var currentUserRsvped = await db.ServerEventRsvps.AnyAsync(rsvp =>
                    rsvp.ServerEventId == eventId &&
                    rsvp.UserId == userId);
                var interestedUsersByEventId = await InterestedUsersByEventId(db, [eventId]);
                var creatorUser = await db.Users
                    .Where(user => user.Id == serverEvent.CreatedByUserId)
                    .FirstOrDefaultAsync();
                var creator = creatorUser is null ? null : ToEventUserResponse(creatorUser);

                return Results.Ok(ToResponse(
                    serverEvent,
                    rsvpCount,
                    currentUserRsvped,
                    interestedUsersByEventId.GetValueOrDefault(eventId, []),
                    creator));
            })
            .RequireAuthorization();

        app.MapDelete("/api/servers/{serverId}/events/{eventId:int}",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId,
                int eventId) =>
            {
                var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Results.Unauthorized();
                }

                if (!await UserCanManageEvents(db, serverId, userId))
                {
                    return Results.Forbid();
                }

                var serverEvent = await db.ServerEvents.FirstOrDefaultAsync(serverEvent =>
                    serverEvent.Id == eventId &&
                    serverEvent.ServerId == serverId);

                if (serverEvent is null)
                {
                    return Results.NoContent();
                }

                db.ServerEventRsvps.RemoveRange(db.ServerEventRsvps.Where(rsvp => rsvp.ServerEventId == eventId));
                db.ServerEvents.Remove(serverEvent);
                await db.SaveChangesAsync();
                await hub.Clients.All.SendAsync("ServerEventsChanged", serverId);

                return Results.NoContent();
            })
            .RequireAuthorization();

        app.MapPost("/api/servers/{serverId}/events/{eventId:int}/rsvp",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId,
                int eventId) =>
            {
                var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Results.Unauthorized();
                }

                if (!await UserIsServerMember(db, serverId, userId))
                {
                    return Results.Forbid();
                }

                var eventExists = await db.ServerEvents.AnyAsync(serverEvent =>
                    serverEvent.Id == eventId &&
                    serverEvent.ServerId == serverId);

                if (!eventExists)
                {
                    return Results.NotFound();
                }

                var alreadyRsvped = await db.ServerEventRsvps.AnyAsync(rsvp =>
                    rsvp.ServerEventId == eventId &&
                    rsvp.UserId == userId);

                if (!alreadyRsvped)
                {
                    db.ServerEventRsvps.Add(new ServerEventRsvp
                    {
                        ServerEventId = eventId,
                        UserId = userId
                    });
                    await db.SaveChangesAsync();
                    await hub.Clients.All.SendAsync("ServerEventsChanged", serverId);
                }

                return Results.NoContent();
            })
            .RequireAuthorization();

        app.MapDelete("/api/servers/{serverId}/events/{eventId:int}/rsvp",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId,
                int eventId) =>
            {
                var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Results.Unauthorized();
                }

                if (!await UserIsServerMember(db, serverId, userId))
                {
                    return Results.Forbid();
                }

                var rsvp = await db.ServerEventRsvps.FirstOrDefaultAsync(rsvp =>
                    rsvp.ServerEventId == eventId &&
                    rsvp.UserId == userId);

                if (rsvp is not null)
                {
                    db.ServerEventRsvps.Remove(rsvp);
                    await db.SaveChangesAsync();
                    await hub.Clients.All.SendAsync("ServerEventsChanged", serverId);
                }

                return Results.NoContent();
            })
            .RequireAuthorization();

        return app;
    }

    private static ServerEventResponse ToResponse(
        ServerEvent serverEvent,
        int rsvpCount,
        bool currentUserRsvped,
        EventUserResponse[] interestedUsers,
        EventUserResponse? createdBy)
        => new(
            serverEvent.Id,
            serverEvent.ServerId,
            serverEvent.Title,
            serverEvent.Description,
            serverEvent.StartsAt,
            serverEvent.EndsAt,
            serverEvent.EventType,
            serverEvent.VoiceChannelName,
            serverEvent.ExternalUrl,
            serverEvent.PhysicalLocation,
            serverEvent.CreatedByUserId,
            rsvpCount,
            currentUserRsvped,
            interestedUsers,
            createdBy);

    private static async Task<Dictionary<int, EventUserResponse[]>> InterestedUsersByEventId(
        AppDbContext db,
        int[] eventIds)
    {
        if (eventIds.Length == 0)
        {
            return [];
        }

        var rsvps = await db.ServerEventRsvps
            .Where(rsvp => eventIds.Contains(rsvp.ServerEventId))
            .OrderBy(rsvp => rsvp.Id)
            .ToListAsync();
        var userIds = rsvps.Select(rsvp => rsvp.UserId).Distinct().ToArray();
        var usersById = await db.Users
            .Where(user => userIds.Contains(user.Id))
            .ToDictionaryAsync(user => user.Id);

        return rsvps
            .GroupBy(rsvp => rsvp.ServerEventId)
            .ToDictionary(
                group => group.Key,
                group => group
                    .Select(rsvp => usersById.GetValueOrDefault(rsvp.UserId))
                    .Where(user => user is not null)
                    .Select(user => ToEventUserResponse(user!))
                    .ToArray());
    }

    private static EventUserResponse ToEventUserResponse(AppUser user)
        => new(user.Id, user.DisplayName, user.UserName ?? user.Id, user.AvatarDataUrl);

    private static async Task<string?> ValidateEventRequest(AppDbContext db, string serverId, UpsertServerEventRequest request)
    {
        var eventType = NormalizedEventType(request.EventType);

        if (string.IsNullOrWhiteSpace(request.Title))
        {
            return "Event title is required.";
        }

        if (request.StartsAt == default)
        {
            return "Event start time is required.";
        }

        if (request.EndsAt is not null && request.EndsAt <= request.StartsAt)
        {
            return "Event end time must be after the start time.";
        }

        if (eventType == "Voice")
        {
            if (string.IsNullOrWhiteSpace(request.VoiceChannelName))
            {
                return "Choose a voice channel for this event.";
            }

            var voiceChannelExists = await db.VoiceChannels.AnyAsync(channel =>
                channel.ServerId == serverId &&
                channel.Name == request.VoiceChannelName.Trim());

            if (!voiceChannelExists)
            {
                return "That voice channel does not exist.";
            }
        }
        else if (eventType == "External")
        {
            if (string.IsNullOrWhiteSpace(request.ExternalUrl))
            {
                return "External events need a link.";
            }

            if (!Uri.TryCreate(request.ExternalUrl.Trim(), UriKind.Absolute, out var uri) ||
                (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
            {
                return "Use a valid http or https link.";
            }
        }
        else if (eventType == "Location")
        {
            if (string.IsNullOrWhiteSpace(request.PhysicalLocation))
            {
                return "Real-life events need a location.";
            }
        }
        else
        {
            return "Event type must be Voice, External, or Location.";
        }

        return null;
    }

    private static string NormalizedEventType(string eventType)
    {
        if (eventType.Trim().Equals("External", StringComparison.OrdinalIgnoreCase))
        {
            return "External";
        }

        return eventType.Trim().Equals("Location", StringComparison.OrdinalIgnoreCase) ? "Location" : "Voice";
    }

    private static async Task<bool> UserIsServerMember(AppDbContext db, string serverId, string userId)
        => await db.ServerMembers.AnyAsync(member => member.ServerId == serverId && member.UserId == userId);

    private static async Task<bool> UserCanManageEvents(AppDbContext db, string serverId, string userId)
        => await db.ServerMemberRoles
            .Where(memberRole => memberRole.ServerId == serverId && memberRole.UserId == userId)
            .Join(
                db.ServerRoles,
                memberRole => memberRole.RoleId,
                role => role.Id,
                (_, role) => role)
            .AnyAsync(role => role.CanManageChannels || role.CanManageServer);

    private sealed record UpsertServerEventRequest(
        string Title,
        string? Description,
        DateTime StartsAt,
        DateTime? EndsAt,
        string EventType,
        string? VoiceChannelName,
        string? ExternalUrl,
        string? PhysicalLocation
    );

    private sealed record ServerEventResponse(
        int Id,
        string ServerId,
        string Title,
        string Description,
        DateTime StartsAt,
        DateTime? EndsAt,
        string EventType,
        string? VoiceChannelName,
        string? ExternalUrl,
        string? PhysicalLocation,
        string CreatedByUserId,
        int RsvpCount,
        bool CurrentUserRsvped,
        EventUserResponse[] InterestedUsers,
        EventUserResponse? CreatedBy
    );

    private sealed record EventUserResponse(
        string Id,
        string Name,
        string Username,
        string? AvatarDataUrl
    );
}
