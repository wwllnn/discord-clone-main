namespace DiscordClone.Api.Models;

public class DirectMessageReaction
{
    public int Id { get; set; }
    public int DirectMessageId { get; set; }
    public string Emoji { get; set; } = "";
    public string UserId { get; set; } = "";
}
