using Microsoft.AspNetCore.Identity;

namespace DiscordClone.Api.Models;

public class AppUser : IdentityUser
{
    public string DisplayName { get; set; } = "";
    public string? AvatarDataUrl { get; set; }
}
