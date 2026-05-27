namespace DiscordClone.Api.Models;

public class DirectMessage
{
    public int Id { get; set; }
    public int ConversationId { get; set; }
    public string AuthorId { get; set; } = "";
    public string Time { get; set; } = "";
    public string Text { get; set; } = "";
}
