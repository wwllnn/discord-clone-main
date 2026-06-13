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
            async (AppDbContext db, CreateServerRequest request) =>
            {
                var server = new Server
                {
                    Id = request.Id,
                    Name = request.Name,
                    IconDataUrl = request.IconDataUrl,
                    SortOrder = await db.Servers.CountAsync() + 1
                };

                db.Servers.Add(server);
                await db.SaveChangesAsync();

                return Results.Ok(server);
            });

        app.MapGet("/api/servers/{serverId}/channels",
            async (AppDbContext db, string serverId) =>
            {
                return await db.TextChannels
                    .Where(channel => channel.ServerId == serverId)
                    .OrderBy(channel => channel.SortOrder)
                    .ToListAsync();
            });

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
            async (AppDbContext db, string serverId, CreateTextChannelRequest request) =>
            {
                var channel = new TextChannel
                {
                    ServerId = serverId,
                    Name = request.Name,
                    Description = request.Description,
                    SortOrder = await db.TextChannels.CountAsync(channel => channel.ServerId == serverId) + 1
                };

                db.TextChannels.Add(channel);
                await db.SaveChangesAsync();

                return Results.Ok(channel);
            });

        app.MapGet("/api/servers/{serverId}/voice-channels",
            async (AppDbContext db, string serverId) =>
            {
                return await db.VoiceChannels
                    .Where(channel => channel.ServerId == serverId)
                    .OrderBy(channel => channel.SortOrder)
                    .ToListAsync();
            });

        app.MapGet("/api/servers/{serverId}/members",
            async (AppDbContext db, string serverId) =>
            {
                return await db.ServerMembers
                    .Where(serverMember => serverMember.ServerId == serverId)
                    .Join(
                        db.Members,
                        serverMember => serverMember.UserId,
                        member => member.Id,
                        (serverMember, member) => new { serverMember.SortOrder, Member = member })
                    .OrderBy(item => item.SortOrder)
                    .Select(item => item.Member)
                    .ToListAsync();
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
                    db.ServerMembers.Add(new ServerMember
                    {
                        ServerId = serverId,
                        UserId = userId,
                        SortOrder = await db.ServerMembers.CountAsync(serverMember => serverMember.ServerId == serverId) + 1
                    });
                    await db.SaveChangesAsync();
                    await hub.Clients.All.SendAsync("ServerMembersChanged", serverId);
                }

                return Results.Ok(server);
            });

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

    private sealed record CreateTextChannelRequest(
        string Name,
        string Description
    );
}
