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
    public DbSet<MemberProfile> Members => Set<MemberProfile>();
    public DbSet<DirectConversation> DirectConversations => Set<DirectConversation>();
    public DbSet<DirectConversationParticipant> DirectConversationParticipants => Set<DirectConversationParticipant>();
    public DbSet<DirectMessage> DirectMessages => Set<DirectMessage>();
    public DbSet<ChannelMessageReaction> ChannelMessageReactions => Set<ChannelMessageReaction>();
    public DbSet<DirectMessageReaction> DirectMessageReactions => Set<DirectMessageReaction>();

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
    }
}
