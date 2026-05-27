namespace DiscordClone.Api.Models;

public class Server
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string? IconDataUrl { get; set; }
    public int SortOrder { get; set; }
}
