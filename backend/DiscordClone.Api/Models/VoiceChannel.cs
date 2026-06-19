namespace DiscordClone.Api.Models;

public class VoiceChannel
{
    public int Id { get; set; }
    public string ServerId { get; set; } = "";
    public string Name { get; set; } = "";
    public int SortOrder { get; set; }
    public int? CategoryId { get; set; }
}
