namespace DiscordClone.Api.Models;

public class ChannelCategory
{
    public int Id { get; set; }
    public string ServerId { get; set; } = "";
    public string Name { get; set; } = "";
    public string Kind { get; set; } = "";
    public int SortOrder { get; set; }
    public bool IsDeleted { get; set; }
}
