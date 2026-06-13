namespace DiscordClone.Api.Models;

public class ServerMember
{
    public int Id { get; set; }
    public string ServerId { get; set; } = "";
    public string UserId { get; set; } = "";
    public int SortOrder { get; set; }
}
