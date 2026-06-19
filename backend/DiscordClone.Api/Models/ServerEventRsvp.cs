namespace DiscordClone.Api.Models;

public class ServerEventRsvp
{
    public int Id { get; set; }
    public int ServerEventId { get; set; }
    public string UserId { get; set; } = "";
}
