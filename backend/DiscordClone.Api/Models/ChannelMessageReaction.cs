namespace DiscordClone.Api.Models;

public class ChannelMessageReaction
{
    public int Id { get; set; }
    public int ChannelMessageId { get; set; }
    public string Emoji { get; set; } = "";
    public string UserId { get; set; } = "";
}
