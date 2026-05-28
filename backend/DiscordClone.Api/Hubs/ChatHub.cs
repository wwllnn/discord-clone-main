using Microsoft.AspNetCore.SignalR;

public class ChatHub : Hub
{
    public Task JoinChannel(string serverId, string channelName)
        => Groups.AddToGroupAsync(Context.ConnectionId, ChannelGroup(serverId, channelName));

    public Task LeaveChannel(string serverId, string channelName)
        => Groups.RemoveFromGroupAsync(Context.ConnectionId, ChannelGroup(serverId, channelName));

    public Task JoinConversation(int conversationId)
        => Groups.AddToGroupAsync(Context.ConnectionId, ConversationGroup(conversationId));

    public Task LeaveConversation(int conversationId)
        => Groups.RemoveFromGroupAsync(Context.ConnectionId, ConversationGroup(conversationId));

    public static string ChannelGroup(string serverId, string channelName) => $"channel:{serverId}:{channelName}";
    public static string ConversationGroup(int conversationId) => $"dm:{conversationId}";
}
