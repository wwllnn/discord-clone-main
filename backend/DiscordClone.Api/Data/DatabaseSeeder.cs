using DiscordClone.Api.Models;
using Microsoft.AspNetCore.Hosting;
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
        var environment = scope.ServiceProvider.GetRequiredService<IWebHostEnvironment>();

        // Apply migrations and insert starter rows when each table is empty/missing seed rows.
        db.Database.Migrate();

        var oldStarterServerIds = new[] { "discord-clone", "angular-guild", "design-lab", "typescript-hub", "data-room" };

        if (db.Servers.Any(server => oldStarterServerIds.Contains(server.Id)))
        {
            db.ChannelMessageReactions.RemoveRange(db.ChannelMessageReactions);
            db.ChannelMessages.RemoveRange(db.ChannelMessages);
            db.TextChannels.RemoveRange(db.TextChannels);
            db.VoiceChannels.RemoveRange(db.VoiceChannels);
            db.ChannelCategories.RemoveRange(db.ChannelCategories);
            db.Servers.RemoveRange(db.Servers);
            db.SaveChanges();
        }

        foreach (var seedServer in SeedData.Servers)
        {
            var iconDataUrl = SeedImageDataUrlForId(environment.ContentRootPath, seedServer.Id);
            var existingServer = db.Servers.FirstOrDefault(server => server.Id == seedServer.Id);

            if (existingServer is null)
            {
                seedServer.IconDataUrl = iconDataUrl ?? seedServer.IconDataUrl;
                db.Servers.Add(seedServer);
            }
            else if (!string.IsNullOrWhiteSpace(iconDataUrl))
            {
                existingServer.IconDataUrl = iconDataUrl;
            }
        }

        db.SaveChanges();

        foreach (var seedCategory in SeedData.ChannelCategories)
        {
            var category = db.ChannelCategories.FirstOrDefault(category =>
                category.ServerId == seedCategory.ServerId &&
                category.Kind == seedCategory.Kind);

            if (category is null)
            {
                db.ChannelCategories.Add(seedCategory);
            }
            else if (category.Name != seedCategory.Name && string.IsNullOrWhiteSpace(category.Name))
            {
                category.Name = seedCategory.Name;
                category.SortOrder = seedCategory.SortOrder;
                category.IsDeleted = false;
            }
        }

        db.SaveChanges();

        foreach (var seedChannel in SeedData.TextChannels)
        {
            var alreadyExists = db.TextChannels.Any(channel =>
                channel.ServerId == seedChannel.ServerId &&
                channel.Name == seedChannel.Name);

            if (!alreadyExists)
            {
                seedChannel.CategoryId = CategoryIdForTextChannel(db, seedChannel.ServerId, seedChannel.Name);
                db.TextChannels.Add(seedChannel);
            }
        }

        foreach (var channel in db.TextChannels.Where(channel => channel.CategoryId == null).ToList())
        {
            channel.CategoryId = CategoryIdForTextChannel(db, channel.ServerId, channel.Name);
        }

        foreach (var seedVoiceChannel in SeedData.VoiceChannels)
        {
            var alreadyExists = db.VoiceChannels.Any(channel =>
                channel.ServerId == seedVoiceChannel.ServerId &&
                channel.Name == seedVoiceChannel.Name);

            if (!alreadyExists)
            {
                seedVoiceChannel.CategoryId = CategoryIdForKind(db, seedVoiceChannel.ServerId, "voice");
                db.VoiceChannels.Add(seedVoiceChannel);
            }
        }

        foreach (var channel in db.VoiceChannels.Where(channel => channel.CategoryId == null).ToList())
        {
            channel.CategoryId = CategoryIdForKind(db, channel.ServerId, "voice");
        }

        foreach (var seedMember in SeedData.Members)
        {
            if (!db.Members.Any(member => member.Id == seedMember.Id))
            {
                db.Members.Add(seedMember);
            }
        }

        foreach (var seedServerMember in SeedData.ServerMembers)
        {
            var alreadyExists = db.ServerMembers.Any(member =>
                member.ServerId == seedServerMember.ServerId &&
                member.UserId == seedServerMember.UserId);

            if (!alreadyExists)
            {
                db.ServerMembers.Add(seedServerMember);
            }
        }

        await EnsureSeedServerRoles(db);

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
                avatarDataUrl: SeedAvatarDataUrlForMember(environment.ContentRootPath, seedMember),
                password: "password");
        }

        await RemoveAccidentalFriendships(db, "will-harper", ["willyn", "william"]);
        await RemoveAccidentalFriendshipsByUsernames(db, "william1212", ["willyn", "william"]);
        await EnsureSeedDirectMessages(db);
    }

    private static async Task RemoveAccidentalFriendships(AppDbContext db, string seedUserId, string[] otherUserIds)
    {
        var friendships = await db.Friendships
            .Where(friendship =>
                (friendship.UserAId == seedUserId && otherUserIds.Contains(friendship.UserBId)) ||
                (otherUserIds.Contains(friendship.UserAId) && friendship.UserBId == seedUserId))
            .ToListAsync();

        if (friendships.Count == 0)
        {
            return;
        }

        db.Friendships.RemoveRange(friendships);
        await db.SaveChangesAsync();
    }

    private static async Task RemoveAccidentalFriendshipsByUsernames(AppDbContext db, string seedUsername, string[] otherUsernames)
    {
        var seedUserIds = await db.Users
            .Where(user => user.UserName == seedUsername || user.DisplayName == seedUsername || user.DisplayName == "will")
            .Select(user => user.Id)
            .ToArrayAsync();
        var otherUserIds = await db.Users
            .Where(user =>
                (user.UserName != null && otherUsernames.Contains(user.UserName)) ||
                otherUsernames.Contains(user.DisplayName))
            .Select(user => user.Id)
            .ToArrayAsync();

        if (seedUserIds.Length == 0 || otherUserIds.Length == 0)
        {
            return;
        }

        var friendships = await db.Friendships
            .Where(friendship =>
                (seedUserIds.Contains(friendship.UserAId) && otherUserIds.Contains(friendship.UserBId)) ||
                (otherUserIds.Contains(friendship.UserAId) && seedUserIds.Contains(friendship.UserBId)))
            .ToListAsync();

        if (friendships.Count == 0)
        {
            return;
        }

        db.Friendships.RemoveRange(friendships);
        await db.SaveChangesAsync();
    }

    private static int? CategoryIdForTextChannel(AppDbContext db, string serverId, string channelName)
    {
        var kind = channelName is "welcome-and-rules" or "notes-resources"
            ? "information"
            : "text";

        return CategoryIdForKind(db, serverId, kind);
    }

    private static int? CategoryIdForKind(AppDbContext db, string serverId, string kind)
        => db.ChannelCategories
            .Where(category => category.ServerId == serverId && category.Kind == kind)
            .Select(category => (int?)category.Id)
            .FirstOrDefault();

    private static async Task EnsureSeedServerRoles(AppDbContext db)
    {
        foreach (var server in SeedData.Servers)
        {
            var ownerRole = await EnsureServerRole(db, server.Id, "Owner", "#facc15", 1, allPermissions: true);
            var adminRole = await EnsureServerRole(db, server.Id, "Admin", "#a78bfa", 2, allPermissions: false);
            var memberRole = await EnsureServerRole(db, server.Id, "Member", "#9ca3af", 3, allPermissions: false);

            adminRole.CanManageChannels = true;
            adminRole.CanInviteMembers = true;
            adminRole.CanKickMembers = true;
            adminRole.CanDeleteMessages = true;
            adminRole.CanSendMessages = true;
            adminRole.CanViewChannels = true;

            memberRole.CanSendMessages = true;
            memberRole.CanViewChannels = true;

            foreach (var membership in db.ServerMembers.Where(member => member.ServerId == server.Id).ToList())
            {
                var role = membership.UserId switch
                {
                    "will-harper" => ownerRole,
                    "maya-chen" => adminRole,
                    _ => memberRole
                };

                var alreadyAssigned = await db.ServerMemberRoles.AnyAsync(memberRole =>
                    memberRole.ServerId == server.Id &&
                    memberRole.UserId == membership.UserId &&
                    memberRole.RoleId == role.Id);

                if (!alreadyAssigned)
                {
                    db.ServerMemberRoles.Add(new ServerMemberRole
                    {
                        ServerId = server.Id,
                        UserId = membership.UserId,
                        RoleId = role.Id
                    });
                }
            }

            var willLowerRoleAssignments = db.ServerMemberRoles
                .Where(memberRole =>
                    memberRole.ServerId == server.Id &&
                    memberRole.UserId == "will-harper" &&
                    memberRole.RoleId != ownerRole.Id)
                .ToList();

            if (willLowerRoleAssignments.Count > 0)
            {
                db.ServerMemberRoles.RemoveRange(willLowerRoleAssignments);
            }
        }

        if (db.ChangeTracker.HasChanges())
        {
            await db.SaveChangesAsync();
        }
    }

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

        return role;
    }

    private static async Task EnsureSeedUser(
        UserManager<AppUser> userManager,
        AppDbContext db,
        string id,
        string email,
        string userName,
        string displayName,
        string? avatarDataUrl,
        string password)
    {
        var user = await userManager.FindByIdAsync(id);

        if (user is not null)
        {
            user.Email = email;
            user.UserName = userName;
            user.DisplayName = displayName;
            if (!string.IsNullOrWhiteSpace(avatarDataUrl))
            {
                user.AvatarDataUrl = avatarDataUrl;
            }
            await userManager.UpdateAsync(user);

            var existingMember = await db.Members.FirstOrDefaultAsync(member => member.Id == id);

            if (existingMember is not null)
            {
                existingMember.Name = displayName;
                existingMember.Username = userName;
                await db.SaveChangesAsync();
            }

            return;
        }

        var result = await userManager.CreateAsync(new AppUser
        {
            Id = id,
            Email = email,
            UserName = userName,
            DisplayName = displayName,
            AvatarDataUrl = avatarDataUrl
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
            "sam-rivera" => "sam@example.com",
            _ => $"{member.Username}@example.com"
        };
    }

    private static string? SeedAvatarDataUrlForMember(string contentRootPath, MemberProfile member)
        => SeedImageDataUrlForId(contentRootPath, member.Id);

    private static string? SeedImageDataUrlForId(string contentRootPath, string id)
    {
        var imageId = id switch
        {
            "artists-creators" => "art",
            "school-club" => "school",
            "will-harper" => "will",
            _ => id
        };
        var seedImageDirectory = Path.Combine(contentRootPath, "Data", "SeedAvatars");
        var supportedImages = new[]
        {
            (Extension: ".jpg", ContentType: "image/jpeg"),
            (Extension: ".jpeg", ContentType: "image/jpeg"),
            (Extension: ".png", ContentType: "image/png"),
            (Extension: ".webp", ContentType: "image/webp"),
            (Extension: ".avif", ContentType: "image/avif")
        };
        var image = supportedImages
            .Select(candidate => new
            {
                Path = Path.Combine(seedImageDirectory, $"{imageId}{candidate.Extension}"),
                candidate.ContentType
            })
            .FirstOrDefault(candidate => File.Exists(candidate.Path));

        if (image is null)
        {
            return null;
        }

        var bytes = File.ReadAllBytes(image.Path);
        return $"data:{image.ContentType};base64,{Convert.ToBase64String(bytes)}";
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
