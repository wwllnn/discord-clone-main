namespace DiscordClone.Api.Models;

public class Friendship
{
    public int Id { get; set; }
    public string UserAId { get; set; } = "";
    public string UserBId { get; set; } = "";
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
