using DiscordClone.Api.Data;
using System.Security.Claims;
using DiscordClone.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.SignalR;

namespace DiscordClone.Api.Endpoints;

public static class ServerEndpoints
{
    public static IEndpointRouteBuilder MapServerEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/servers",
            async (AppDbContext db) =>
            {
                return await db.Servers
                    .OrderBy(server => server.SortOrder)
                    .ToListAsync();
            });

        app.MapPost("/api/servers",
            async (AppDbContext db, ClaimsPrincipal user, CreateServerRequest request) =>
            {
                var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Results.Unauthorized();
                }

                var server = new Server
                {
                    Id = request.Id,
                    Name = request.Name,
                    IconDataUrl = request.IconDataUrl,
                    SortOrder = await db.Servers.CountAsync() + 1
                };

                db.Servers.Add(server);
                await db.SaveChangesAsync();

                await EnsureDefaultChannelCategories(db, server.Id);
                var ownerRole = await EnsureServerRole(db, server.Id, "Owner", "#facc15", 1, allPermissions: true);
                await EnsureServerRole(db, server.Id, "Admin", "#a78bfa", 2, allPermissions: false);
                await EnsureServerRole(db, server.Id, "Member", "#9ca3af", 3, allPermissions: false);
                await AddServerMembership(db, server.Id, userId);
                await AddServerRoleAssignment(db, server.Id, userId, ownerRole.Id);

                return Results.Ok(server);
            })
            .RequireAuthorization();

        app.MapPut("/api/servers/{serverId}",
            async (
                AppDbContext db,
                ClaimsPrincipal user,
                string serverId,
                UpdateServerRequest request) =>
            {
                if (!await UserCanManageChannels(db, user, serverId))
                {
                    return Results.Forbid();
                }

                var name = request.Name.Trim();

                if (string.IsNullOrWhiteSpace(name))
                {
                    return Results.BadRequest("Server name is required.");
                }

                var server = await db.Servers.FirstOrDefaultAsync(existingServer => existingServer.Id == serverId);

                if (server is null)
                {
                    return Results.NotFound();
                }

                var iconChanged = request.IconDataUrl != server.IconDataUrl;

                if (iconChanged && request.IconDataUrl is not null && request.IconDataUrl.Length > 360_000)
                {
                    return Results.BadRequest("Image is too large. Please upload a smaller photo.");
                }

                server.Name = name;
                server.IconDataUrl = request.IconDataUrl;
                await db.SaveChangesAsync();

                return Results.Ok(server);
            })
            .RequireAuthorization();

        app.MapPut("/api/servers/{serverId}/icon",
            async (
                AppDbContext db,
                ClaimsPrincipal user,
                string serverId,
                UpdateServerIconRequest request) =>
            {
                if (!await UserCanManageChannels(db, user, serverId))
                {
                    return Results.Forbid();
                }

                if (request.IconDataUrl is not null && request.IconDataUrl.Length > 360_000)
                {
                    return Results.BadRequest("Image is too large. Please upload a smaller photo.");
                }

                var server = await db.Servers.FirstOrDefaultAsync(server => server.Id == serverId);

                if (server is null)
                {
                    return Results.NotFound();
                }

                server.IconDataUrl = request.IconDataUrl;
                await db.SaveChangesAsync();

                return Results.Ok(server);
            })
            .RequireAuthorization();

        app.MapPut("/api/servers/{serverId}/name",
            async (
                AppDbContext db,
                ClaimsPrincipal user,
                string serverId,
                UpdateServerNameRequest request) =>
            {
                if (!await UserCanManageChannels(db, user, serverId))
                {
                    return Results.Forbid();
                }

                var name = request.Name.Trim();

                if (string.IsNullOrWhiteSpace(name))
                {
                    return Results.BadRequest("Server name is required.");
                }

                var server = await db.Servers.FirstOrDefaultAsync(existingServer => existingServer.Id == serverId);

                if (server is null)
                {
                    return Results.NotFound();
                }

                server.Name = name;
                await db.SaveChangesAsync();

                return Results.Ok(server);
            })
            .RequireAuthorization();

        app.MapGet("/api/servers/{serverId}/channels",
            async (AppDbContext db, string serverId) =>
            {
                return await db.TextChannels
                    .Where(channel => channel.ServerId == serverId)
                    .Where(channel =>
                        channel.CategoryId == null ||
                        db.ChannelCategories.Any(category =>
                            category.Id == channel.CategoryId &&
                            !category.IsDeleted))
                    .OrderBy(channel => channel.SortOrder)
                    .ToListAsync();
            });

        app.MapGet("/api/servers/{serverId}/channel-categories",
            async (AppDbContext db, string serverId) =>
            {
                await EnsureDefaultChannelCategories(db, serverId);

                return await db.ChannelCategories
                    .Where(category => category.ServerId == serverId && !category.IsDeleted)
                    .OrderBy(category => category.SortOrder)
                    .ToListAsync();
            });

        app.MapPut("/api/servers/{serverId}/channel-categories/{categoryId:int}",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId,
                int categoryId,
                UpdateChannelCategoryRequest request) =>
            {
                if (!await UserCanManageChannels(db, user, serverId))
                {
                    return Results.Forbid();
                }

                var name = request.Name.Trim();

                if (string.IsNullOrWhiteSpace(name))
                {
                    return Results.BadRequest("Category name is required.");
                }

                var category = await db.ChannelCategories.FirstOrDefaultAsync(category =>
                    category.Id == categoryId &&
                    category.ServerId == serverId &&
                    !category.IsDeleted);

                if (category is null)
                {
                    return Results.NotFound();
                }

                category.Name = name;
                await db.SaveChangesAsync();
                await hub.Clients.All.SendAsync("ServerChannelsChanged", serverId);

                return Results.Ok(category);
            })
            .RequireAuthorization();

        app.MapDelete("/api/servers/{serverId}/channel-categories/{categoryId:int}",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId,
                int categoryId) =>
            {
                if (!await UserCanManageChannels(db, user, serverId))
                {
                    return Results.Forbid();
                }

                var category = await db.ChannelCategories.FirstOrDefaultAsync(category =>
                    category.Id == categoryId &&
                    category.ServerId == serverId &&
                    !category.IsDeleted);

                if (category is null)
                {
                    return Results.NoContent();
                }

                foreach (var channel in db.TextChannels.Where(channel => channel.CategoryId == category.Id))
                {
                    channel.CategoryId = null;
                }

                foreach (var channel in db.VoiceChannels.Where(channel => channel.CategoryId == category.Id))
                {
                    channel.CategoryId = null;
                }

                category.IsDeleted = true;
                await db.SaveChangesAsync();
                await hub.Clients.All.SendAsync("ServerChannelsChanged", serverId);

                return Results.NoContent();
            })
            .RequireAuthorization();

        app.MapPut("/api/servers/sort-order",
            async (AppDbContext db, UpdateServerSortOrderRequest request) =>
            {
                var sortOrderById = request.ServerIds
                    .Select((serverId, index) => new { serverId, sortOrder = index + 1 })
                    .ToDictionary(item => item.serverId, item => item.sortOrder);

                var servers = await db.Servers
                    .Where(server => sortOrderById.Keys.Contains(server.Id))
                    .ToListAsync();

                foreach (var server in servers)
                {
                    server.SortOrder = sortOrderById[server.Id];
                }

                await db.SaveChangesAsync();

                return await db.Servers
                    .OrderBy(server => server.SortOrder)
                    .ToListAsync();
            });

        app.MapPost("/api/servers/{serverId}/channels",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId,
                CreateTextChannelRequest request) =>
            {
                if (!await UserCanManageChannels(db, user, serverId))
                {
                    return Results.Forbid();
                }

                var channelName = NormalizeChannelName(request.Name);

                if (string.IsNullOrWhiteSpace(channelName))
                {
                    return Results.BadRequest("Channel name is required.");
                }

                var channel = new TextChannel
                {
                    ServerId = serverId,
                    Name = channelName,
                    Description = request.Description,
                    SortOrder = await db.TextChannels.CountAsync(channel => channel.ServerId == serverId) + 1,
                    CategoryId = await ValidCategoryIdOrDefault(db, serverId, request.CategoryId, "text")
                };

                db.TextChannels.Add(channel);
                await db.SaveChangesAsync();
                await hub.Clients.All.SendAsync("ServerChannelsChanged", serverId);

                return Results.Ok(channel);
            })
            .RequireAuthorization();

        app.MapPut("/api/servers/{serverId}/channels/{channelName}",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId,
                string channelName,
                UpdateTextChannelRequest request) =>
            {
                if (!await UserCanManageChannels(db, user, serverId))
                {
                    return Results.Forbid();
                }

                var oldChannelName = NormalizeChannelName(channelName);
                var newChannelName = NormalizeChannelName(request.Name);

                if (string.IsNullOrWhiteSpace(oldChannelName) || string.IsNullOrWhiteSpace(newChannelName))
                {
                    return Results.BadRequest("Channel name is required.");
                }

                var channel = await db.TextChannels.FirstOrDefaultAsync(existingChannel =>
                    existingChannel.ServerId == serverId &&
                    existingChannel.Name == oldChannelName);

                if (channel is null)
                {
                    return Results.NotFound();
                }

                var nameAlreadyExists = await db.TextChannels.AnyAsync(existingChannel =>
                    existingChannel.ServerId == serverId &&
                    existingChannel.Name == newChannelName &&
                    existingChannel.Name != oldChannelName);

                if (nameAlreadyExists)
                {
                    return Results.BadRequest("A channel with that name already exists.");
                }

                channel.Name = newChannelName;
                channel.Description = request.Description ?? channel.Description;

                foreach (var message in db.ChannelMessages.Where(message =>
                    message.ServerId == serverId &&
                    message.ChannelName == oldChannelName))
                {
                    message.ChannelName = newChannelName;
                }

                await db.SaveChangesAsync();
                await hub.Clients.All.SendAsync("ServerChannelsChanged", serverId);

                return Results.Ok(channel);
            })
            .RequireAuthorization();

        app.MapGet("/api/servers/{serverId}/voice-channels",
            async (AppDbContext db, string serverId) =>
            {
                return await db.VoiceChannels
                    .Where(channel => channel.ServerId == serverId)
                    .Where(channel =>
                        channel.CategoryId == null ||
                        db.ChannelCategories.Any(category =>
                            category.Id == channel.CategoryId &&
                            !category.IsDeleted))
                    .OrderBy(channel => channel.SortOrder)
                    .ToListAsync();
            });

        app.MapPost("/api/servers/{serverId}/voice-channels",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId,
                CreateVoiceChannelRequest request) =>
            {
                if (!await UserCanManageChannels(db, user, serverId))
                {
                    return Results.Forbid();
                }

                var channelName = request.Name.Trim();

                if (string.IsNullOrWhiteSpace(channelName))
                {
                    return Results.BadRequest("Channel name is required.");
                }

                var channel = new VoiceChannel
                {
                    ServerId = serverId,
                    Name = channelName,
                    SortOrder = await db.VoiceChannels.CountAsync(channel => channel.ServerId == serverId) + 1,
                    CategoryId = await ValidCategoryIdOrDefault(db, serverId, request.CategoryId, "voice")
                };

                db.VoiceChannels.Add(channel);
                await db.SaveChangesAsync();
                await hub.Clients.All.SendAsync("ServerChannelsChanged", serverId);

                return Results.Ok(channel);
            })
            .RequireAuthorization();

        app.MapGet("/api/servers/{serverId}/members",
            async (AppDbContext db, string serverId) =>
            {
                var serverMembers = await db.ServerMembers
                    .Where(serverMember => serverMember.ServerId == serverId)
                    .Join(
                        db.Members,
                        serverMember => serverMember.UserId,
                        member => member.Id,
                        (serverMember, member) => new { serverMember.SortOrder, Member = member })
                    .OrderBy(item => item.SortOrder)
                    .ToListAsync();

                var memberIds = serverMembers.Select(item => item.Member.Id).ToArray();
                var avatarByUserId = await db.Users
                    .Where(user => memberIds.Contains(user.Id))
                    .ToDictionaryAsync(user => user.Id, user => user.AvatarDataUrl);
                var roleByUserId = await db.ServerMemberRoles
                    .Where(memberRole => memberRole.ServerId == serverId && memberIds.Contains(memberRole.UserId))
                    .Join(
                        db.ServerRoles,
                        memberRole => memberRole.RoleId,
                        role => role.Id,
                        (memberRole, role) => new { memberRole.UserId, Role = role })
                    .OrderBy(item => RolePriority(item.Role.Name))
                    .ThenBy(item => item.Role.SortOrder)
                    .GroupBy(item => item.UserId)
                    .ToDictionaryAsync(
                        group => group.Key,
                        group => group.First().Role);

                return serverMembers.Select(item =>
                {
                    roleByUserId.TryGetValue(item.Member.Id, out var role);

                    return new ServerMemberResponse(
                        item.Member.Id,
                        item.Member.Name,
                        item.Member.Username,
                        role?.Name ?? item.Member.Role,
                        item.Member.Status,
                        item.Member.About,
                        item.Member.MemberSince,
                        item.Member.MutualServers,
                        item.Member.MutualFriends,
                        role?.Name == "Owner",
                        avatarByUserId.GetValueOrDefault(item.Member.Id));
                });
            });

        app.MapDelete("/api/servers/{serverId}/members/me",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId) =>
            {
                var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Results.Unauthorized();
                }

                var membership = await db.ServerMembers.FirstOrDefaultAsync(serverMember =>
                    serverMember.ServerId == serverId &&
                    serverMember.UserId == userId);

                if (membership is null)
                {
                    return Results.NoContent();
                }

                db.ServerMembers.Remove(membership);
                await db.SaveChangesAsync();
                await hub.Clients.All.SendAsync("ServerMembersChanged", serverId);

                return Results.NoContent();
            });

        app.MapPost("/api/servers/{serverId}/members/me",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId) =>
            {
                var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Results.Unauthorized();
                }

                var server = await db.Servers.FirstOrDefaultAsync(server => server.Id == serverId);

                if (server is null)
                {
                    return Results.NotFound();
                }

                var alreadyJoined = await db.ServerMembers.AnyAsync(serverMember =>
                    serverMember.ServerId == serverId &&
                    serverMember.UserId == userId);

                if (!alreadyJoined)
                {
                    await AddServerMembership(db, serverId, userId);
                    var memberRole = await EnsureServerRole(db, serverId, "Member", "#9ca3af", 3, allPermissions: false);
                    await AddServerRoleAssignment(db, serverId, userId, memberRole.Id);
                    await hub.Clients.All.SendAsync("ServerMembersChanged", serverId);
                }

                return Results.Ok(server);
            });

        app.MapPost("/api/servers/{serverId}/members/{memberId}/roles/admin",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId,
                string memberId) =>
            {
                if (!await UserIsOwner(db, user, serverId))
                {
                    return Results.Forbid();
                }

                var isMember = await db.ServerMembers.AnyAsync(member =>
                    member.ServerId == serverId &&
                    member.UserId == memberId);

                if (!isMember)
                {
                    return Results.NotFound();
                }

                var adminRole = await EnsureServerRole(db, serverId, "Admin", "#a78bfa", 2, allPermissions: false);
                adminRole.CanManageChannels = true;
                adminRole.CanInviteMembers = true;
                adminRole.CanKickMembers = true;
                adminRole.CanDeleteMessages = true;
                adminRole.CanSendMessages = true;
                adminRole.CanViewChannels = true;
                await db.SaveChangesAsync();

                await AddServerRoleAssignment(db, serverId, memberId, adminRole.Id);
                await hub.Clients.All.SendAsync("ServerMembersChanged", serverId);

                return Results.NoContent();
            })
            .RequireAuthorization();

        app.MapDelete("/api/servers/{serverId}/members/{memberId}/roles/admin",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId,
                string memberId) =>
            {
                if (!await UserIsOwner(db, user, serverId))
                {
                    return Results.Forbid();
                }

                var adminRole = await db.ServerRoles.FirstOrDefaultAsync(role =>
                    role.ServerId == serverId &&
                    role.Name == "Admin");

                if (adminRole is null)
                {
                    return Results.NoContent();
                }

                var assignment = await db.ServerMemberRoles.FirstOrDefaultAsync(memberRole =>
                    memberRole.ServerId == serverId &&
                    memberRole.UserId == memberId &&
                    memberRole.RoleId == adminRole.Id);

                if (assignment is null)
                {
                    return Results.NoContent();
                }

                db.ServerMemberRoles.Remove(assignment);
                await db.SaveChangesAsync();
                await hub.Clients.All.SendAsync("ServerMembersChanged", serverId);

                return Results.NoContent();
            })
            .RequireAuthorization();

        app.MapPut("/api/servers/{serverId}/voice-channels/{channelName}",
            async (
                AppDbContext db,
                IHubContext<ChatHub> hub,
                ClaimsPrincipal user,
                string serverId,
                string channelName,
                UpdateVoiceChannelRequest request) =>
            {
                if (!await UserCanManageChannels(db, user, serverId))
                {
                    return Results.Forbid();
                }

                var oldChannelName = channelName.Trim();
                var newChannelName = request.Name.Trim();

                if (string.IsNullOrWhiteSpace(oldChannelName) || string.IsNullOrWhiteSpace(newChannelName))
                {
                    return Results.BadRequest("Channel name is required.");
                }

                var channel = await db.VoiceChannels.FirstOrDefaultAsync(existingChannel =>
                    existingChannel.ServerId == serverId &&
                    existingChannel.Name == oldChannelName);

                if (channel is null)
                {
                    return Results.NotFound();
                }

                var nameAlreadyExists = await db.VoiceChannels.AnyAsync(existingChannel =>
                    existingChannel.ServerId == serverId &&
                    existingChannel.Name == newChannelName &&
                    existingChannel.Name != oldChannelName);

                if (nameAlreadyExists)
                {
                    return Results.BadRequest("A voice channel with that name already exists.");
                }

                channel.Name = newChannelName;
                await db.SaveChangesAsync();
                await hub.Clients.All.SendAsync("ServerChannelsChanged", serverId);

                return Results.Ok(channel);
            })
            .RequireAuthorization();

        app.MapGet("/api/members",
            async (AppDbContext db) =>
            {
                return await db.Members
                    .OrderBy(member => member.SortOrder)
                    .ToListAsync();
            });

        return app;
    }

    private sealed record CreateServerRequest(
        string Id,
        string Name,
        string? IconDataUrl
    );

    private sealed record UpdateServerSortOrderRequest(
        string[] ServerIds
    );

    private sealed record UpdateServerRequest(
        string Name,
        string? IconDataUrl
    );

    private sealed record UpdateServerIconRequest(
        string? IconDataUrl
    );

    private sealed record UpdateServerNameRequest(
        string Name
    );

    private sealed record CreateTextChannelRequest(
        string Name,
        string Description,
        int? CategoryId
    );

    private sealed record UpdateTextChannelRequest(
        string Name,
        string? Description
    );

    private sealed record CreateVoiceChannelRequest(
        string Name,
        int? CategoryId
    );

    private sealed record UpdateVoiceChannelRequest(
        string Name
    );

    private sealed record UpdateChannelCategoryRequest(
        string Name
    );

    private sealed record ServerMemberResponse(
        string Id,
        string Name,
        string Username,
        string Role,
        string Status,
        string About,
        string MemberSince,
        int MutualServers,
        int MutualFriends,
        bool IsOwner,
        string? AvatarDataUrl
    );

    private static async Task<ServerRole> EnsureServerRole(
        AppDbContext db,
        string serverId,
        string name,
        string color,
        int sortOrder,
        bool allPermissions)
    {
        var role = await db.ServerRoles.FirstOrDefaultAsync(role => role.ServerId == serverId && role.Name == name);

        if (role is null)
        {
            role = new ServerRole
            {
                ServerId = serverId,
                Name = name
            };
            db.ServerRoles.Add(role);
            await db.SaveChangesAsync();
        }

        role.Color = color;
        role.SortOrder = sortOrder;
        role.CanManageServer = allPermissions;
        role.CanManageChannels = allPermissions;
        role.CanInviteMembers = allPermissions;
        role.CanKickMembers = allPermissions;
        role.CanDeleteMessages = allPermissions;
        role.CanSendMessages = true;
        role.CanViewChannels = true;
        await db.SaveChangesAsync();

        return role;
    }

    private static async Task AddServerMembership(AppDbContext db, string serverId, string userId)
    {
        var alreadyMember = await db.ServerMembers.AnyAsync(member =>
            member.ServerId == serverId &&
            member.UserId == userId);

        if (alreadyMember)
        {
            return;
        }

        db.ServerMembers.Add(new ServerMember
        {
            ServerId = serverId,
            UserId = userId,
            SortOrder = await db.ServerMembers.CountAsync(member => member.ServerId == serverId) + 1
        });
        await db.SaveChangesAsync();
    }

    private static async Task AddServerRoleAssignment(AppDbContext db, string serverId, string userId, int roleId)
    {
        var alreadyAssigned = await db.ServerMemberRoles.AnyAsync(memberRole =>
            memberRole.ServerId == serverId &&
            memberRole.UserId == userId &&
            memberRole.RoleId == roleId);

        if (alreadyAssigned)
        {
            return;
        }

        db.ServerMemberRoles.Add(new ServerMemberRole
        {
            ServerId = serverId,
            UserId = userId,
            RoleId = roleId
        });
        await db.SaveChangesAsync();
    }

    private static async Task EnsureDefaultChannelCategories(AppDbContext db, string serverId)
    {
        await EnsureChannelCategory(db, serverId, "Information", "information", 1);
        await EnsureChannelCategory(db, serverId, "Text Channels", "text", 2);
        await EnsureChannelCategory(db, serverId, "Voice Channels", "voice", 3);
    }

    private static async Task<ChannelCategory> EnsureChannelCategory(
        AppDbContext db,
        string serverId,
        string name,
        string kind,
        int sortOrder)
    {
        var category = await db.ChannelCategories.FirstOrDefaultAsync(category =>
            category.ServerId == serverId &&
            category.Kind == kind);

        if (category is null)
        {
            category = new ChannelCategory
            {
                ServerId = serverId,
                Name = name,
                Kind = kind,
                SortOrder = sortOrder
            };
            db.ChannelCategories.Add(category);
            await db.SaveChangesAsync();
        }

        return category;
    }

    private static async Task<int?> ValidCategoryIdOrDefault(
        AppDbContext db,
        string serverId,
        int? categoryId,
        string defaultKind)
    {
        if (categoryId is not null)
        {
            var exists = await db.ChannelCategories.AnyAsync(category =>
                category.Id == categoryId &&
                category.ServerId == serverId &&
                !category.IsDeleted);

            if (exists)
            {
                return categoryId;
            }
        }

        await EnsureDefaultChannelCategories(db, serverId);

        return await db.ChannelCategories
            .Where(category =>
                category.ServerId == serverId &&
                category.Kind == defaultKind &&
                !category.IsDeleted)
            .Select(category => (int?)category.Id)
            .FirstOrDefaultAsync();
    }

    private static async Task<bool> UserCanManageChannels(AppDbContext db, ClaimsPrincipal user, string serverId)
    {
        var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userId))
        {
            return false;
        }

        return await db.ServerMemberRoles
            .Where(memberRole => memberRole.ServerId == serverId && memberRole.UserId == userId)
            .Join(
                db.ServerRoles,
                memberRole => memberRole.RoleId,
                role => role.Id,
                (_, role) => role)
            .AnyAsync(role => role.CanManageChannels);
    }

    private static int RolePriority(string roleName)
        => roleName switch
        {
            "Owner" => 0,
            "Admin" => 1,
            _ => 2
        };

    private static async Task<bool> UserIsOwner(AppDbContext db, ClaimsPrincipal user, string serverId)
    {
        var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userId))
        {
            return false;
        }

        return await db.ServerMemberRoles
            .Where(memberRole => memberRole.ServerId == serverId && memberRole.UserId == userId)
            .Join(
                db.ServerRoles,
                memberRole => memberRole.RoleId,
                role => role.Id,
                (_, role) => role)
            .AnyAsync(role => role.Name == "Owner");
    }

    private static string NormalizeChannelName(string name)
        => string.Join(
            "-",
            name
                .Trim()
                .ToLowerInvariant()
                .Split(' ', StringSplitOptions.RemoveEmptyEntries));
}
