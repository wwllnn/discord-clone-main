namespace DiscordClone.Api.Models;

public class ServerRole
{
    public int Id { get; set; }
    public string ServerId { get; set; } = "";
    public string Name { get; set; } = "";
    public string Color { get; set; } = "";
    public int SortOrder { get; set; }
    public bool CanManageServer { get; set; }
    public bool CanManageChannels { get; set; }
    public bool CanInviteMembers { get; set; }
    public bool CanKickMembers { get; set; }
    public bool CanDeleteMessages { get; set; }
    public bool CanSendMessages { get; set; } = true;
    public bool CanViewChannels { get; set; } = true;
}
