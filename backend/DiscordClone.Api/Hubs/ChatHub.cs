using System.Collections.Concurrent;
using System.Security.Claims;
using DiscordClone.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.SignalR;

public class ChatHub : Hub
{
    private static readonly ConcurrentDictionary<string, string> UserIdByConnection = new();
    private static readonly ConcurrentDictionary<string, VoicePresence> VoicePresenceByConnection = new();
    private readonly UserManager<AppUser> userManager;

    public ChatHub(UserManager<AppUser> userManager)
    {
        this.userManager = userManager;
    }

    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!string.IsNullOrWhiteSpace(userId))
        {
            UserIdByConnection[Context.ConnectionId] = userId;
            await BroadcastOnlineUsers();
        }

        await base.OnConnectedAsync();
    }

    public Task JoinChannel(string serverId, string channelName)
        => Groups.AddToGroupAsync(Context.ConnectionId, ChannelGroup(serverId, channelName));

    public Task LeaveChannel(string serverId, string channelName)
        => Groups.RemoveFromGroupAsync(Context.ConnectionId, ChannelGroup(serverId, channelName));

    public Task JoinConversation(int conversationId)
        => Groups.AddToGroupAsync(Context.ConnectionId, ConversationGroup(conversationId));

    public Task LeaveConversation(int conversationId)
        => Groups.RemoveFromGroupAsync(Context.ConnectionId, ConversationGroup(conversationId));

    public Task<string[]> GetOnlineUserIds()
        => Task.FromResult(GetOnlineUserIdsSnapshot());

    public async Task JoinVoiceChannel(string serverId, string channelName)
    {
        var userId = Context.User?.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userId))
        {
            return;
        }

        var user = await userManager.FindByIdAsync(userId);

        if (user is null)
        {
            return;
        }

        VoicePresenceByConnection.TryGetValue(Context.ConnectionId, out var previousPresence);
        VoicePresenceByConnection.AddOrUpdate(
            Context.ConnectionId,
            _ => new VoicePresence(serverId, channelName, user.Id, user.DisplayName, user.AvatarDataUrl),
            (_, _) => new VoicePresence(serverId, channelName, user.Id, user.DisplayName, user.AvatarDataUrl));

        if (previousPresence is not null &&
            (previousPresence.ServerId != serverId || previousPresence.ChannelName != channelName))
        {
            await BroadcastVoiceOccupants(previousPresence.ServerId, previousPresence.ChannelName);
        }

        await BroadcastVoiceOccupants(serverId, channelName);
    }

    public async Task LeaveVoiceChannel(string serverId, string channelName)
    {
        if (VoicePresenceByConnection.TryRemove(Context.ConnectionId, out var previousPresence))
        {
            await BroadcastVoiceOccupants(previousPresence.ServerId, previousPresence.ChannelName);
            return;
        }

        await BroadcastVoiceOccupants(serverId, channelName);
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var removedUser = UserIdByConnection.TryRemove(Context.ConnectionId, out _);

        if (VoicePresenceByConnection.TryRemove(Context.ConnectionId, out var previousPresence))
        {
            await BroadcastVoiceOccupants(previousPresence.ServerId, previousPresence.ChannelName);
        }

        if (removedUser)
        {
            await BroadcastOnlineUsers();
        }

        await base.OnDisconnectedAsync(exception);
    }

    public static string ChannelGroup(string serverId, string channelName) => $"channel:{serverId}:{channelName}";
    public static string ConversationGroup(int conversationId) => $"dm:{conversationId}";
    public static string[] ConnectionIdsForUsers(params string[] userIds)
    {
        var userIdSet = userIds.ToHashSet();

        return UserIdByConnection
            .Where(connection => userIdSet.Contains(connection.Value))
            .Select(connection => connection.Key)
            .ToArray();
    }

    private Task BroadcastVoiceOccupants(string serverId, string channelName)
    {
        var participants = VoicePresenceByConnection.Values
            .Where(presence => presence.ServerId == serverId && presence.ChannelName == channelName)
            .GroupBy(presence => presence.UserId)
            .Select(group =>
            {
                var presence = group.First();
                return new VoiceParticipantResponse(presence.UserId, presence.Name, presence.AvatarDataUrl);
            })
            .ToArray();

        return Clients.All.SendAsync("ReceiveVoiceOccupants", serverId, channelName, participants);
    }

    private Task BroadcastOnlineUsers()
        => Clients.All.SendAsync("ReceiveOnlineUsers", GetOnlineUserIdsSnapshot());

    private static string[] GetOnlineUserIdsSnapshot()
        => UserIdByConnection.Values
            .Distinct()
            .ToArray();

    private sealed record VoicePresence(string ServerId, string ChannelName, string UserId, string Name, string? AvatarDataUrl);
    private sealed record VoiceParticipantResponse(string Id, string Name, string? AvatarDataUrl);
}
