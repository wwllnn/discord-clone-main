using DiscordClone.Api.Data;
using DiscordClone.Api.Endpoints;
using DiscordClone.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);

var localAngularOrigins = new[] { "http://localhost:4200", "http://127.0.0.1:4200" };
var configuredCorsOrigins = (builder.Configuration["CORS_ALLOWED_ORIGINS"] ?? string.Empty)
    .Split([',', ';', ' '], StringSplitOptions.RemoveEmptyEntries)
    .Select(origin => origin.Trim().TrimEnd('/'));
var allowedCorsOrigins = localAngularOrigins
    .Concat(configuredCorsOrigins)
    .Distinct(StringComparer.OrdinalIgnoreCase)
    .ToArray();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularDev", policy =>
    {
        policy
            .WithOrigins(allowedCorsOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Missing DefaultConnection connection string.");

builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseNpgsql(connectionString);
});

builder.Services
    .AddAuthentication(IdentityConstants.ApplicationScheme)
    .AddIdentityCookies();

builder.Services.AddAuthorization();
builder.Services.AddHttpClient();
builder.Services.AddSignalR()
    .AddJsonProtocol(options =>
    {
        options.PayloadSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    });

builder.Services.ConfigureApplicationCookie(options =>
{
    if (!builder.Environment.IsDevelopment())
    {
        options.Cookie.SameSite = SameSiteMode.None;
        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    }

    options.Events.OnRedirectToLogin = context =>
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return Task.CompletedTask;
    };

    options.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
});

builder.Services
    .AddIdentityCore<AppUser>(options =>
    {
        options.User.RequireUniqueEmail = true;
        options.Password.RequiredLength = 6;
        options.Password.RequireDigit = false;
        options.Password.RequireLowercase = false;
        options.Password.RequireUppercase = false;
        options.Password.RequireNonAlphanumeric = false;
    })
    .AddEntityFrameworkStores<AppDbContext>()
    .AddSignInManager()
    .AddDefaultTokenProviders();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseDefaultFiles();
    app.UseStaticFiles();
}

app.UseCors("AngularDev");
app.UseAuthentication();
app.UseAuthorization();
app.MapGet("/health", () => Results.Ok(new { status = "ok" }));
app.MapGet("/healthz", () => Results.Ok(new { status = "ok" }));
app.MapHub<ChatHub>("/hubs/chat");
await DatabaseSeeder.SeedAsync(app.Services);

app.MapPost("/api/auth/register",
    async (
        AppDbContext db,
        UserManager<AppUser> userManager,
        SignInManager<AppUser> signInManager,
        RegisterRequest request) =>
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var userName = SlugFromUserName(request.UserName);
        var displayName = request.DisplayName.Trim();

        if (string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(userName) ||
            string.IsNullOrWhiteSpace(displayName) ||
            string.IsNullOrWhiteSpace(request.Password))
        {
            return Results.BadRequest(new AuthErrorResponse(["Email, username, display name, and password are required."]));
        }

        var user = new AppUser
        {
            Id = userName,
            Email = email,
            UserName = userName,
            DisplayName = displayName
        };

        var result = await userManager.CreateAsync(user, request.Password);

        if (!result.Succeeded)
        {
            return Results.BadRequest(new AuthErrorResponse(result.Errors.Select(error => error.Description).ToArray()));
        }

        if (!await db.Members.AnyAsync(member => member.Id == user.Id))
        {
            db.Members.Add(new MemberProfile
            {
                Id = user.Id,
                Name = displayName,
                Username = userName,
                Role = "Member",
                Status = "online",
                About = "New to the server.",
                MemberSince = DateTime.Now.ToString("MMM yyyy"),
                MutualServers = 1,
                MutualFriends = 0,
                SortOrder = await db.Members.CountAsync() + 1
            });

            await db.SaveChangesAsync();
        }

        await AddStarterServerMembershipsAsync(db, user.Id);
        await signInManager.SignInAsync(user, isPersistent: true);
        return Results.Ok(ToAuthUserResponse(user));
    });

app.MapPost("/api/auth/login",
    async (
        AppDbContext db,
        UserManager<AppUser> userManager,
        SignInManager<AppUser> signInManager,
        LoginRequest request) =>
    {
        var login = request.EmailOrUsername.Trim();

        if (string.IsNullOrWhiteSpace(login) || string.IsNullOrWhiteSpace(request.Password))
        {
            return Results.BadRequest(new AuthErrorResponse(["Email/username and password are required."]));
        }

        var user = login.Contains('@', StringComparison.Ordinal)
            ? await userManager.FindByEmailAsync(login.ToLowerInvariant())
            : await userManager.FindByNameAsync(SlugFromUserName(login));

        if (user is null)
        {
            return Results.Unauthorized();
        }

        var result = await signInManager.PasswordSignInAsync(user, request.Password, isPersistent: true, lockoutOnFailure: false);

        if (!result.Succeeded)
        {
            return Results.Unauthorized();
        }

        await AddStarterServerMembershipsAsync(db, user.Id);
        return Results.Ok(ToAuthUserResponse(user));
    });

app.MapGet("/api/auth/me",
    async (ClaimsPrincipal principal, UserManager<AppUser> userManager, AppDbContext db) =>
    {
        var user = await userManager.GetUserAsync(principal);
        if (user is null)
        {
            return Results.Unauthorized();
        }

        await AddStarterServerMembershipsAsync(db, user.Id);
        return Results.Ok(ToAuthUserResponse(user));
    })
    .RequireAuthorization();

app.MapPost("/api/auth/logout",
    async (SignInManager<AppUser> signInManager) =>
    {
        await signInManager.SignOutAsync();
        return Results.Ok();
    });

app.MapPatch("/api/auth/avatar",
    async (ClaimsPrincipal principal, UserManager<AppUser> userManager, AvatarUpdateRequest request) =>
    {
        var user = await userManager.GetUserAsync(principal);
        if (user is null) return Results.Unauthorized();

        // ~350 KB base64 limit ≈ 256 KB original image
        if (request.AvatarDataUrl is not null && request.AvatarDataUrl.Length > 360_000)
            return Results.BadRequest(new AuthErrorResponse(["Image is too large. Please upload a smaller photo."]));

        user.AvatarDataUrl = request.AvatarDataUrl;
        await userManager.UpdateAsync(user);
        return Results.Ok(ToAuthUserResponse(user));
    })
    .RequireAuthorization();

app.MapFriendEndpoints();
app.MapServerEndpoints();
app.MapMessageEndpoints();
app.MapGifEndpoints();
app.MapServerEventEndpoints();

if (!app.Environment.IsDevelopment())
{
    app.MapFallbackToFile("index.html");
}

app.Run();

static AuthUserResponse ToAuthUserResponse(AppUser user)
{
    return new AuthUserResponse(
        user.Id,
        user.Email ?? "",
        user.DisplayName,
        user.AvatarDataUrl);
}

static string SlugFromUserName(string value)
{
    var safeCharacters = value
        .Trim()
        .ToLowerInvariant()
        .Select(character => char.IsLetterOrDigit(character) ? character : '-')
        .ToArray();
    var slug = string.Join("-", new string(safeCharacters).Split('-', StringSplitOptions.RemoveEmptyEntries));
    return slug;
}

static async Task AddStarterServerMembershipsAsync(AppDbContext db, string userId)
{
    var defaultRoleName = userId == "will-harper" ? "Owner" : "Member";

    foreach (var server in SeedData.Servers)
    {
        var isMember = await db.ServerMembers.AnyAsync(member =>
            member.ServerId == server.Id &&
            member.UserId == userId);

        if (!isMember)
        {
            var nextSortOrder = await db.ServerMembers
                .Where(member => member.ServerId == server.Id)
                .Select(member => (int?)member.SortOrder)
                .MaxAsync() ?? 0;

            db.ServerMembers.Add(new ServerMember
            {
                ServerId = server.Id,
                UserId = userId,
                SortOrder = nextSortOrder + 1
            });
        }

        var memberRole = await db.ServerRoles.FirstOrDefaultAsync(role =>
            role.ServerId == server.Id &&
            role.Name == defaultRoleName);

        if (memberRole is not null)
        {
            var hasRole = await db.ServerMemberRoles.AnyAsync(role =>
                role.ServerId == server.Id &&
                role.UserId == userId &&
                role.RoleId == memberRole.Id);

            if (!hasRole)
            {
                db.ServerMemberRoles.Add(new ServerMemberRole
                {
                    ServerId = server.Id,
                    UserId = userId,
                    RoleId = memberRole.Id
                });
            }

            if (userId == "will-harper")
            {
                var lowerRoleAssignments = await db.ServerMemberRoles
                    .Where(role =>
                        role.ServerId == server.Id &&
                        role.UserId == userId &&
                        role.RoleId != memberRole.Id)
                    .ToListAsync();

                if (lowerRoleAssignments.Count > 0)
                {
                    db.ServerMemberRoles.RemoveRange(lowerRoleAssignments);
                }
            }
        }
    }

    if (db.ChangeTracker.HasChanges())
    {
        await db.SaveChangesAsync();
    }
}

record RegisterRequest(
    string Email,
    string Password,
    string DisplayName,
    string UserName
);

record LoginRequest(
    string EmailOrUsername,
    string Password
);

record AuthUserResponse(
    string Id,
    string Email,
    string Name,
    string? AvatarDataUrl
);

record AvatarUpdateRequest(
    string? AvatarDataUrl
);

record AuthErrorResponse(
    string[] Errors
);
