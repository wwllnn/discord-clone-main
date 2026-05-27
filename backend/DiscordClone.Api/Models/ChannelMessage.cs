namespace DiscordClone.Api.Models;

public class ChannelMessage
{
    public int Id { get; set; }
    public string ServerId { get; set; } = "";
    public string ChannelName { get; set; } = "";
    public string AuthorId { get; set; } = "";
    public string Time { get; set; } = "";
    public string Text { get; set; } = "";
}
