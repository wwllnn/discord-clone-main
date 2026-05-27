namespace DiscordClone.Api.Models;

public class DirectConversation
{
    public int Id { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
