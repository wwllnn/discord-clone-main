using DiscordClone.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace DiscordClone.Api.Data;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();

        // Apply migrations and insert starter rows when each table is empty/missing seed rows.
        db.Database.Migrate();

        var oldStarterServerIds = new[] { "discord-clone", "angular-guild", "design-lab", "typescript-hub", "data-room" };

        if (db.Servers.Any(server => oldStarterServerIds.Contains(server.Id)))
        {
            db.ChannelMessageReactions.RemoveRange(db.ChannelMessageReactions);
            db.ChannelMessages.RemoveRange(db.ChannelMessages);
            db.TextChannels.RemoveRange(db.TextChannels);
            db.VoiceChannels.RemoveRange(db.VoiceChannels);
            db.Servers.RemoveRange(db.Servers);
            db.SaveChanges();
        }

        foreach (var seedServer in SeedData.Servers)
        {
            if (!db.Servers.Any(server => server.Id == seedServer.Id))
            {
                db.Servers.Add(seedServer);
            }
        }

        foreach (var seedChannel in SeedData.TextChannels)
        {
            var alreadyExists = db.TextChannels.Any(channel =>
                channel.ServerId == seedChannel.ServerId &&
                channel.Name == seedChannel.Name);

            if (!alreadyExists)
            {
                db.TextChannels.Add(seedChannel);
            }
        }

        foreach (var seedVoiceChannel in SeedData.VoiceChannels)
        {
            var alreadyExists = db.VoiceChannels.Any(channel =>
                channel.ServerId == seedVoiceChannel.ServerId &&
                channel.Name == seedVoiceChannel.Name);

            if (!alreadyExists)
            {
                db.VoiceChannels.Add(seedVoiceChannel);
            }
        }

        if (!db.Members.Any())
        {
            db.Members.AddRange(SeedData.Members);
        }

        if (!db.ServerMembers.Any())
        {
            db.ServerMembers.AddRange(SeedData.ServerMembers);
        }

        if (!db.ChannelMessages.Any())
        {
            db.ChannelMessages.AddRange(SeedData.ChannelMessages);
        }
        else
        {
            foreach (var seedMessage in SeedData.ChannelMessages)
            {
                var existing = db.ChannelMessages.FirstOrDefault(message =>
                    message.ServerId == seedMessage.ServerId &&
                    message.ChannelName == seedMessage.ChannelName &&
                    message.AuthorId == seedMessage.AuthorId &&
                    message.Text == seedMessage.Text);

                if (existing is null)
                {
                    db.ChannelMessages.Add(seedMessage);
                }
                else if (existing.Time != seedMessage.Time)
                {
                    existing.Time = seedMessage.Time;
                }
            }
        }

        if (db.ChangeTracker.HasChanges())
        {
            db.SaveChanges();
        }

        foreach (var seedMember in SeedData.Members)
        {
            await EnsureSeedUser(
                userManager,
                db,
                id: seedMember.Id,
                email: SeedEmailForMember(seedMember),
                userName: seedMember.Username,
                displayName: seedMember.Name,
                password: "password");
        }

        await EnsureSeedDirectMessages(db);
    }

    private static async Task EnsureSeedUser(
        UserManager<AppUser> userManager,
        AppDbContext db,
        string id,
        string email,
        string userName,
        string displayName,
        string password)
    {
        var user = await userManager.FindByIdAsync(id);

        if (user is not null)
        {
            return;
        }

        var result = await userManager.CreateAsync(new AppUser
        {
            Id = id,
            Email = email,
            UserName = userName,
            DisplayName = displayName
        }, password);

        if (!result.Succeeded)
        {
            throw new InvalidOperationException(string.Join(" ", result.Errors.Select(error => error.Description)));
        }

        var member = await db.Members.FirstOrDefaultAsync(member => member.Id == id);

        if (member is not null)
        {
            member.Name = displayName;
            member.Username = userName;
            await db.SaveChangesAsync();
        }
    }

    private static string SeedEmailForMember(MemberProfile member)
    {
        return member.Id switch
        {
            "will-harper" => "will@example.com",
            "maya-chen" => "maya@example.com",
            _ => $"{member.Username}@example.com"
        };
    }

    private static async Task EnsureSeedDirectMessages(AppDbContext db)
    {
        const string seedUserId = "will-harper";

        foreach (var seedMessage in SeedData.DirectMessages)
        {
            var conversation = await GetOrCreateDirectConversation(db, seedUserId, seedMessage.OtherUserId);
            var existing = await db.DirectMessages.FirstOrDefaultAsync(message =>
                message.ConversationId == conversation.Id &&
                message.AuthorId == seedMessage.AuthorId &&
                message.Text == seedMessage.Text);

            if (existing is null)
            {
                db.DirectMessages.Add(new DirectMessage
                {
                    ConversationId = conversation.Id,
                    AuthorId = seedMessage.AuthorId,
                    Time = seedMessage.Time,
                    Text = seedMessage.Text
                });
            }
            else if (existing.Time != seedMessage.Time)
            {
                existing.Time = seedMessage.Time;
            }
        }

        if (db.ChangeTracker.HasChanges())
        {
            await db.SaveChangesAsync();
        }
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
}
