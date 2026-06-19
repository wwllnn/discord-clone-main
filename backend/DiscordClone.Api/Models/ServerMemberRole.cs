namespace DiscordClone.Api.Models;

public class ServerMemberRole
{
    public int Id { get; set; }
    public string ServerId { get; set; } = "";
    public string UserId { get; set; } = "";
    public int RoleId { get; set; }
}
