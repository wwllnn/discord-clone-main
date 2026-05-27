namespace DiscordClone.Api.Models;

public class DirectConversationParticipant
{
    public int Id { get; set; }
    public int ConversationId { get; set; }
    public string UserId { get; set; } = "";
}
