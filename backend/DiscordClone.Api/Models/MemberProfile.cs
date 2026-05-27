namespace DiscordClone.Api.Models;

public class MemberProfile
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Username { get; set; } = "";
    public string Role { get; set; } = "";
    public string Status { get; set; } = "";
    public string About { get; set; } = "";
    public string MemberSince { get; set; } = "";
    public int MutualServers { get; set; }
    public int MutualFriends { get; set; }
    public int SortOrder { get; set; }
}
