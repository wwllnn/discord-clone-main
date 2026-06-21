using DiscordClone.Api.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace DiscordClone.Api.Data;

public class AppDbContext : IdentityDbContext<AppUser>
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<ChannelMessage> ChannelMessages => Set<ChannelMessage>();
    public DbSet<Server> Servers => Set<Server>();
    public DbSet<ChannelCategory> ChannelCategories => Set<ChannelCategory>();
    public DbSet<TextChannel> TextChannels => Set<TextChannel>();
    public DbSet<VoiceChannel> VoiceChannels => Set<VoiceChannel>();
    public DbSet<ServerMember> ServerMembers => Set<ServerMember>();
    public DbSet<ServerRole> ServerRoles => Set<ServerRole>();
    public DbSet<ServerMemberRole> ServerMemberRoles => Set<ServerMemberRole>();
    public DbSet<MemberProfile> Members => Set<MemberProfile>();
    public DbSet<DirectConversation> DirectConversations => Set<DirectConversation>();
    public DbSet<DirectConversationParticipant> DirectConversationParticipants => Set<DirectConversationParticipant>();
    public DbSet<DirectMessage> DirectMessages => Set<DirectMessage>();
    public DbSet<ChannelMessageReaction> ChannelMessageReactions => Set<ChannelMessageReaction>();
    public DbSet<DirectMessageReaction> DirectMessageReactions => Set<DirectMessageReaction>();
    public DbSet<FriendRequest> FriendRequests => Set<FriendRequest>();
    public DbSet<Friendship> Friendships => Set<Friendship>();
    public DbSet<ServerEvent> ServerEvents => Set<ServerEvent>();
    public DbSet<ServerEventRsvp> ServerEventRsvps => Set<ServerEventRsvp>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<ChannelMessageReaction>()
            .HasIndex(reaction => new { reaction.ChannelMessageId, reaction.Emoji, reaction.UserId })
            .IsUnique();

        modelBuilder.Entity<ChannelMessage>()
            .HasIndex(message => new { message.ServerId, message.ChannelName, message.Id });

        modelBuilder.Entity<DirectMessageReaction>()
            .HasIndex(reaction => new { reaction.DirectMessageId, reaction.Emoji, reaction.UserId })
            .IsUnique();

        modelBuilder.Entity<DirectConversationParticipant>()
            .HasIndex(participant => new { participant.ConversationId, participant.UserId })
            .IsUnique();

        modelBuilder.Entity<ServerMember>()
            .HasIndex(member => new { member.ServerId, member.UserId })
            .IsUnique();

        modelBuilder.Entity<ChannelCategory>()
            .HasIndex(category => new { category.ServerId, category.Kind })
            .IsUnique();

        modelBuilder.Entity<ServerRole>()
            .HasIndex(role => new { role.ServerId, role.Name })
            .IsUnique();

        modelBuilder.Entity<ServerMemberRole>()
            .HasIndex(role => new { role.ServerId, role.UserId, role.RoleId })
            .IsUnique();

        modelBuilder.Entity<FriendRequest>()
            .HasIndex(request => new { request.FromUserId, request.ToUserId })
            .IsUnique();

        modelBuilder.Entity<Friendship>()
            .HasIndex(friendship => new { friendship.UserAId, friendship.UserBId })
            .IsUnique();

        modelBuilder.Entity<ServerEvent>()
            .HasIndex(serverEvent => new { serverEvent.ServerId, serverEvent.StartsAt });

        modelBuilder.Entity<ServerEventRsvp>()
            .HasIndex(rsvp => new { rsvp.ServerEventId, rsvp.UserId })
            .IsUnique();
    }
}
