namespace DiscordClone.Api.Models;

public class ServerEvent
{
    public int Id { get; set; }
    public string ServerId { get; set; } = "";
    public string Title { get; set; } = "";
    public string Description { get; set; } = "";
    public DateTime StartsAt { get; set; }
    public DateTime? EndsAt { get; set; }
    public string EventType { get; set; } = "Voice";
    public string? VoiceChannelName { get; set; }
    public string? ExternalUrl { get; set; }
    public string? PhysicalLocation { get; set; }
    public string CreatedByUserId { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
