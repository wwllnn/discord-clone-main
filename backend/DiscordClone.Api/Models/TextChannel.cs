namespace DiscordClone.Api.Models;

public class TextChannel
{
    public int Id { get; set; }
    public string ServerId { get; set; } = "";
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public int SortOrder { get; set; }
    public int? CategoryId { get; set; }
}
