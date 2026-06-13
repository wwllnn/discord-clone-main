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
    public DbSet<TextChannel> TextChannels => Set<TextChannel>();
    public DbSet<VoiceChannel> VoiceChannels => Set<VoiceChannel>();
    public DbSet<ServerMember> ServerMembers => Set<ServerMember>();
    public DbSet<MemberProfile> Members => Set<MemberProfile>();
    public DbSet<DirectConversation> DirectConversations => Set<DirectConversation>();
    public DbSet<DirectConversationParticipant> DirectConversationParticipants => Set<DirectConversationParticipant>();
    public DbSet<DirectMessage> DirectMessages => Set<DirectMessage>();
    public DbSet<ChannelMessageReaction> ChannelMessageReactions => Set<ChannelMessageReaction>();
    public DbSet<DirectMessageReaction> DirectMessageReactions => Set<DirectMessageReaction>();
    public DbSet<FriendRequest> FriendRequests => Set<FriendRequest>();
    public DbSet<Friendship> Friendships => Set<Friendship>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<ChannelMessageReaction>()
            .HasIndex(reaction => new { reaction.ChannelMessageId, reaction.Emoji, reaction.UserId })
            .IsUnique();

        modelBuilder.Entity<DirectMessageReaction>()
            .HasIndex(reaction => new { reaction.DirectMessageId, reaction.Emoji, reaction.UserId })
            .IsUnique();

        modelBuilder.Entity<DirectConversationParticipant>()
            .HasIndex(participant => new { participant.ConversationId, participant.UserId })
            .IsUnique();

        modelBuilder.Entity<ServerMember>()
            .HasIndex(member => new { member.ServerId, member.UserId })
            .IsUnique();

        modelBuilder.Entity<FriendRequest>()
            .HasIndex(request => new { request.FromUserId, request.ToUserId })
            .IsUnique();

        modelBuilder.Entity<Friendship>()
            .HasIndex(friendship => new { friendship.UserAId, friendship.UserBId })
            .IsUnique();
    }
}
