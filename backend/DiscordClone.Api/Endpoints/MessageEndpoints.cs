using DiscordClone.Api.Data;
using DiscordClone.Api.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace DiscordClone.Api.Endpoints;

public static class MessageEndpoints
{
    public static IEndpointRouteBuilder MapMessageEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/servers/{serverId}/channels/{channelName}/messages",
            async (AppDbContext db, string serverId, string channelName, int? beforeId, int? take) =>
            {
                return await ChannelMessagesForChannel(db, serverId, channelName, beforeId, take);
            });

        app.MapPost("/api/servers/{serverId}/channels/{channelName}/messages",
            async (
                AppDbContext db,
                ClaimsPrincipal user,
                IHubContext<ChatHub> hub,
                string serverId,
                string channelName,
                CreateMessageRequest request) =>
            {
                var authorId = user.FindFirstValue(ClaimTypes.NameIdentifier);

                if (authorId is null || string.IsNullOrWhiteSpace(request.Text))
                {
                    return Results.Unauthorized();
                }

                var message = new ChannelMessage
                {
                    ServerId = serverId,
                    ChannelName = channelName,
                    AuthorId = authorId,
                    Time = DateTime.Now.ToShortTimeString(),
                    Text = request.Text
                };

                db.ChannelMessages.Add(message);
                await db.SaveChangesAsync();

                var saved = await ChannelMessageById(db, message.Id);
                await hub.Clients.Group(ChatHub.ChannelGroup(serverId, channelName))
                    .SendAsync("ReceiveChannelMessage", saved);

                return Results.Ok(saved);
            })
            .RequireAuthorization();

        app.MapPost("/api/channel-messages/{messageId}/reactions/toggle",
            async (AppDbContext db, ClaimsPrincipal user, IHubContext<ChatHub> hub, int messageId, ToggleReactionRequest request) =>
            {
                var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);
                var messageExists = await db.ChannelMessages.AnyAsync(message => message.Id == messageId);

                if (!messageExists || userId is null || string.IsNullOrWhiteSpace(request.Emoji))
                {
                    return Results.NotFound();
                }

                var existingReaction = await db.ChannelMessageReactions.FirstOrDefaultAsync(reaction =>
                    reaction.ChannelMessageId == messageId &&
                    reaction.Emoji == request.Emoji &&
                    reaction.UserId == userId);

                if (existingReaction is null)
                {
                    db.ChannelMessageReactions.Add(new ChannelMessageReaction
                    {
                        ChannelMessageId = messageId,
                        Emoji = request.Emoji,
                        UserId = userId
                    });
                }
                else
                {
                    db.ChannelMessageReactions.Remove(existingReaction);
                }

                await db.SaveChangesAsync();

                var updated = await ChannelMessageById(db, messageId);
                if (updated is not null)
                {
                    await hub.Clients.Group(ChatHub.ChannelGroup(updated.ServerId, updated.ChannelName))
                        .SendAsync("ReceiveChannelMessage", updated);
                }

                return Results.Ok(updated);
            })
            .RequireAuthorization();

        app.MapGet("/api/direct-conversations/with/{otherUserId}/messages",
            async (AppDbContext db, ClaimsPrincipal user, string otherUserId, int? beforeId, int? take) =>
            {
                var currentUserId = user.FindFirstValue(ClaimTypes.NameIdentifier);

                if (currentUserId is null)
                {
                    return Results.Unauthorized();
                }

                var conversation = await GetOrCreateDirectConversation(db, currentUserId, otherUserId);
                var messages = await DirectMessagesForConversation(db, conversation.Id, currentUserId, beforeId, take);
                return Results.Ok(new DirectConversationMessagesResponse(conversation.Id, messages.ToArray()));
            })
            .RequireAuthorization();

        app.MapPost("/api/direct-conversations/with/{otherUserId}/messages",
            async (
                AppDbContext db,
                ClaimsPrincipal user,
                IHubContext<ChatHub> hub,
                string otherUserId,
                CreateDirectMessageRequest request) =>
            {
                var authorId = user.FindFirstValue(ClaimTypes.NameIdentifier);

                if (authorId is null || string.IsNullOrWhiteSpace(request.Text))
                {
                    return Results.Unauthorized();
                }

                var conversation = await GetOrCreateDirectConversation(db, authorId, otherUserId);
                var message = new DirectMessage
                {
                    ConversationId = conversation.Id,
                    AuthorId = authorId,
                    Time = DateTime.Now.ToShortTimeString(),
                    Text = request.Text
                };

                db.DirectMessages.Add(message);
                await db.SaveChangesAsync();

                var saved = await DirectMessageById(db, message.Id, authorId);
                var participantConnectionIds = ChatHub.ConnectionIdsForUsers(authorId, otherUserId);

                await hub.Clients.Clients(participantConnectionIds)
                    .SendAsync("ReceiveDirectMessage", saved);

                return Results.Ok(saved);
            })
            .RequireAuthorization();

        app.MapDelete("/api/channel-messages/{messageId}",
            async (AppDbContext db, ClaimsPrincipal user, int messageId) =>
            {
                var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);
                var message = await db.ChannelMessages.FirstOrDefaultAsync(m => m.Id == messageId);

                if (message is null || userId is null)
                {
                    return Results.NotFound();
                }

                if (message.AuthorId != userId)
                {
                    return Results.Forbid();
                }

                db.ChannelMessageReactions.RemoveRange(
                    db.ChannelMessageReactions.Where(r => r.ChannelMessageId == messageId));
                db.ChannelMessages.Remove(message);
                await db.SaveChangesAsync();

                return Results.NoContent();
            })
            .RequireAuthorization();

        app.MapDelete("/api/direct-messages/{messageId}",
            async (AppDbContext db, ClaimsPrincipal user, int messageId) =>
            {
                var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);
                var message = await db.DirectMessages.FirstOrDefaultAsync(m => m.Id == messageId);

                if (message is null || userId is null || !await UserCanAccessDirectMessage(db, messageId, userId))
                {
                    return Results.NotFound();
                }

                if (message.AuthorId != userId)
                {
                    return Results.Forbid();
                }

                db.DirectMessageReactions.RemoveRange(
                    db.DirectMessageReactions.Where(r => r.DirectMessageId == messageId));
                db.DirectMessages.Remove(message);
                await db.SaveChangesAsync();

                return Results.NoContent();
            })
            .RequireAuthorization();

        app.MapPost("/api/direct-messages/{messageId}/reactions/toggle",
            async (AppDbContext db, ClaimsPrincipal user, IHubContext<ChatHub> hub, int messageId, ToggleReactionRequest request) =>
            {
                var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);
                var messageExists = await UserCanAccessDirectMessage(db, messageId, userId);

                if (!messageExists || userId is null || string.IsNullOrWhiteSpace(request.Emoji))
                {
                    return Results.NotFound();
                }

                var existingReaction = await db.DirectMessageReactions.FirstOrDefaultAsync(reaction =>
                    reaction.DirectMessageId == messageId &&
                    reaction.Emoji == request.Emoji &&
                    reaction.UserId == userId);

                if (existingReaction is null)
                {
                    db.DirectMessageReactions.Add(new DirectMessageReaction
                    {
                        DirectMessageId = messageId,
                        Emoji = request.Emoji,
                        UserId = userId
                    });
                }
                else
                {
                    db.DirectMessageReactions.Remove(existingReaction);
                }

                await db.SaveChangesAsync();

                var updated = await DirectMessageById(db, messageId, userId);
                if (updated is not null)
                {
                    await hub.Clients.Group(ChatHub.ConversationGroup(updated.ConversationId))
                        .SendAsync("ReceiveDirectMessage", updated);
                }

                return Results.Ok(updated);
            })
            .RequireAuthorization();

        return app;
    }

    private static async Task<List<ChannelMessageResponse>> ChannelMessagesForChannel(
        AppDbContext db,
        string serverId,
        string channelName,
        int? beforeId,
        int? take)
    {
        var pageSize = NormalizePageSize(take);
        var query = db.ChannelMessages
            .Where(message => message.ServerId == serverId && message.ChannelName == channelName);

        if (beforeId is not null)
        {
            query = query.Where(message => message.Id < beforeId);
        }

        // Read newest first for speed, then reverse so the UI still renders top-to-bottom.
        var messages = await query
            .OrderByDescending(message => message.Id)
            .Take(pageSize)
            .ToListAsync();
        messages.Reverse();

        var reactionsByMessageId = await ChannelReactionsByMessageId(db, messages.Select(message => message.Id).ToArray());
        var authorIds = messages.Select(message => message.AuthorId).Distinct().ToArray();
        var avatarByAuthorId = await db.Users
            .Where(u => authorIds.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, u => u.AvatarDataUrl);

        return messages
            .Select(message => ToChannelMessageResponse(message, reactionsByMessageId, avatarByAuthorId))
            .ToList();
    }

    private static async Task<ChannelMessageResponse?> ChannelMessageById(AppDbContext db, int messageId)
    {
        var message = await db.ChannelMessages.FirstOrDefaultAsync(message => message.Id == messageId);

        if (message is null)
        {
            return null;
        }

        var reactionsByMessageId = await ChannelReactionsByMessageId(db, [messageId]);
        var avatarByAuthorId = await db.Users
            .Where(u => u.Id == message.AuthorId)
            .ToDictionaryAsync(u => u.Id, u => u.AvatarDataUrl);
        return ToChannelMessageResponse(message, reactionsByMessageId, avatarByAuthorId);
    }

    private static async Task<Dictionary<int, MessageReactionResponse[]>> ChannelReactionsByMessageId(
        AppDbContext db,
        int[] messageIds)
    {
        if (messageIds.Length == 0)
        {
            return [];
        }

        var reactions = await db.ChannelMessageReactions
            .Where(reaction => messageIds.Contains(reaction.ChannelMessageId))
            .OrderBy(reaction => reaction.Id)
            .ToListAsync();

        return reactions
            .GroupBy(reaction => reaction.ChannelMessageId)
            .ToDictionary(
                group => group.Key,
                group => group
                    .GroupBy(reaction => reaction.Emoji)
                    .Select(emojiGroup => new MessageReactionResponse(
                        emojiGroup.Key,
                        emojiGroup.Select(reaction => reaction.UserId).Distinct().ToArray()))
                    .ToArray());
    }

    private static ChannelMessageResponse ToChannelMessageResponse(
        ChannelMessage message,
        Dictionary<int, MessageReactionResponse[]> reactionsByMessageId,
        Dictionary<string, string?> avatarByAuthorId)
    {
        return new ChannelMessageResponse(
            message.Id,
            message.ServerId,
            message.ChannelName,
            message.AuthorId,
            message.Time,
            message.Text,
            reactionsByMessageId.GetValueOrDefault(message.Id, []),
            avatarByAuthorId.GetValueOrDefault(message.AuthorId));
    }

    private static async Task<List<DirectMessageResponse>> DirectMessagesForConversation(
        AppDbContext db,
        int conversationId,
        string currentUserId,
        int? beforeId,
        int? take)
    {
        var pageSize = NormalizePageSize(take);
        var query = db.DirectMessages
            .Where(message => message.ConversationId == conversationId);

        if (beforeId is not null)
        {
            query = query.Where(message => message.Id < beforeId);
        }

        // Read newest first for speed, then reverse so the UI still renders top-to-bottom.
        var messages = await query
            .OrderByDescending(message => message.Id)
            .Take(pageSize)
            .ToListAsync();
        messages.Reverse();

        var reactionsByMessageId = await DirectReactionsByMessageId(db, messages.Select(message => message.Id).ToArray());
        var authorIds = messages.Select(message => message.AuthorId).Distinct().ToArray();
        var avatarByAuthorId = await db.Users
            .Where(u => authorIds.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, u => u.AvatarDataUrl);

        return messages
            .Select(message => ToDirectMessageResponse(message, currentUserId, reactionsByMessageId, avatarByAuthorId))
            .ToList();
    }

    private static async Task<DirectMessageResponse?> DirectMessageById(
        AppDbContext db,
        int messageId,
        string currentUserId)
    {
        var message = await db.DirectMessages.FirstOrDefaultAsync(message => message.Id == messageId);

        if (message is null)
        {
            return null;
        }

        var reactionsByMessageId = await DirectReactionsByMessageId(db, [messageId]);
        var avatarByAuthorId = await db.Users
            .Where(u => u.Id == message.AuthorId)
            .ToDictionaryAsync(u => u.Id, u => u.AvatarDataUrl);
        return ToDirectMessageResponse(message, currentUserId, reactionsByMessageId, avatarByAuthorId);
    }

    private static async Task<Dictionary<int, MessageReactionResponse[]>> DirectReactionsByMessageId(
        AppDbContext db,
        int[] messageIds)
    {
        if (messageIds.Length == 0)
        {
            return [];
        }

        var reactions = await db.DirectMessageReactions
            .Where(reaction => messageIds.Contains(reaction.DirectMessageId))
            .OrderBy(reaction => reaction.Id)
            .ToListAsync();

        return reactions
            .GroupBy(reaction => reaction.DirectMessageId)
            .ToDictionary(
                group => group.Key,
                group => group
                    .GroupBy(reaction => reaction.Emoji)
                    .Select(emojiGroup => new MessageReactionResponse(
                        emojiGroup.Key,
                        emojiGroup.Select(reaction => reaction.UserId).Distinct().ToArray()))
                    .ToArray());
    }

    private static DirectMessageResponse ToDirectMessageResponse(
        DirectMessage message,
        string currentUserId,
        Dictionary<int, MessageReactionResponse[]> reactionsByMessageId,
        Dictionary<string, string?> avatarByAuthorId)
    {
        return new DirectMessageResponse(
            message.Id,
            message.ConversationId,
            message.AuthorId,
            message.Time,
            message.Text,
            message.AuthorId == currentUserId,
            reactionsByMessageId.GetValueOrDefault(message.Id, []),
            avatarByAuthorId.GetValueOrDefault(message.AuthorId));
    }

    private static async Task<DirectConversation> GetOrCreateDirectConversation(
        AppDbContext db,
        string currentUserId,
        string otherUserId)
    {
        var existingConversation = await FindDirectConversation(db, currentUserId, otherUserId);

        if (existingConversation is not null)
        {
            return existingConversation;
        }

        var conversation = new DirectConversation();
        db.DirectConversations.Add(conversation);
        await db.SaveChangesAsync();

        db.DirectConversationParticipants.AddRange(
            new DirectConversationParticipant
            {
                ConversationId = conversation.Id,
                UserId = currentUserId
            },
            new DirectConversationParticipant
            {
                ConversationId = conversation.Id,
                UserId = otherUserId
            });
        await db.SaveChangesAsync();

        return conversation;
    }

    private static async Task<DirectConversation?> FindDirectConversation(
        AppDbContext db,
        string currentUserId,
        string otherUserId)
    {
        return await db.DirectConversations
            .Where(conversation =>
                db.DirectConversationParticipants.Any(participant =>
                    participant.ConversationId == conversation.Id &&
                    participant.UserId == currentUserId) &&
                db.DirectConversationParticipants.Any(participant =>
                    participant.ConversationId == conversation.Id &&
                    participant.UserId == otherUserId))
            .OrderBy(conversation => conversation.Id)
            .FirstOrDefaultAsync();
    }

    private static async Task<bool> UserCanAccessDirectMessage(AppDbContext db, int messageId, string? userId)
    {
        if (userId is null)
        {
            return false;
        }

        return await db.DirectMessages.AnyAsync(message =>
            message.Id == messageId &&
            db.DirectConversationParticipants.Any(participant =>
                participant.ConversationId == message.ConversationId &&
                participant.UserId == userId));
    }

    private static int NormalizePageSize(int? requestedTake)
    {
        return Math.Clamp(requestedTake ?? 30, 1, 100);
    }

    private sealed record CreateMessageRequest(
        string Text
    );

    private sealed record CreateDirectMessageRequest(
        string Text
    );

    private sealed record ToggleReactionRequest(
        string Emoji
    );

    private sealed record MessageReactionResponse(
        string Emoji,
        string[] UserIds
    );

    private sealed record DirectConversationMessagesResponse(
        int ConversationId,
        DirectMessageResponse[] Messages
    );

    private sealed record ChannelMessageResponse(
        int Id,
        string ServerId,
        string ChannelName,
        string AuthorId,
        string Time,
        string Text,
        MessageReactionResponse[] Reactions,
        string? AuthorAvatarDataUrl
    );

    private sealed record DirectMessageResponse(
        int Id,
        int ConversationId,
        string AuthorId,
        string Time,
        string Text,
        bool Mine,
        MessageReactionResponse[] Reactions,
        string? AuthorAvatarDataUrl
    );
}
