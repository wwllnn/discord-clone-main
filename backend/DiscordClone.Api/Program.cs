using DiscordClone.Api.Data;
using DiscordClone.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularDev", policy =>
    {
        policy
            .WithOrigins("http://localhost:4200", "http://127.0.0.1:4200")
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
builder.Services.AddSignalR()
    .AddJsonProtocol(options =>
    {
        options.PayloadSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    });

builder.Services.ConfigureApplicationCookie(options =>
{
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

app.UseCors("AngularDev");
app.UseAuthentication();
app.UseAuthorization();
app.MapHub<ChatHub>("/hubs/chat");

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();

    // Apply migrations and insert starter rows when each table is empty/missing seed rows.
    db.Database.Migrate();

    var oldStarterServerIds = new[] { "discord-clone", "angular-guild", "design-lab", "typescript-hub", "data-room" };

    if (db.Servers.Any(server => oldStarterServerIds.Contains(server.Id)))
    {
        db.ChannelMessageReactions.RemoveRange(db.ChannelMessageReactions);
        db.ChannelMessages.RemoveRange(db.ChannelMessages);
        db.TextChannels.RemoveRange(db.TextChannels);
        db.VoiceChannels.RemoveRange(db.VoiceChannels);
        db.Servers.RemoveRange(db.Servers);
        db.SaveChanges();
    }

    foreach (var seedServer in SeedData.Servers)
    {
        if (!db.Servers.Any(server => server.Id == seedServer.Id))
        {
            db.Servers.Add(seedServer);
        }
    }

    foreach (var seedChannel in SeedData.TextChannels)
    {
        var alreadyExists = db.TextChannels.Any(channel =>
            channel.ServerId == seedChannel.ServerId &&
            channel.Name == seedChannel.Name);

        if (!alreadyExists)
        {
            db.TextChannels.Add(seedChannel);
        }
    }

    foreach (var seedVoiceChannel in SeedData.VoiceChannels)
    {
        var alreadyExists = db.VoiceChannels.Any(channel =>
            channel.ServerId == seedVoiceChannel.ServerId &&
            channel.Name == seedVoiceChannel.Name);

        if (!alreadyExists)
        {
            db.VoiceChannels.Add(seedVoiceChannel);
        }
    }

    if (!db.Members.Any())
    {
        db.Members.AddRange(SeedData.Members);
    }

    if (!db.ChannelMessages.Any())
    {
        db.ChannelMessages.AddRange(SeedData.ChannelMessages);
    }
    else
    {
        foreach (var seedMessage in SeedData.ChannelMessages)
        {
            var existing = db.ChannelMessages.FirstOrDefault(message =>
                message.ServerId == seedMessage.ServerId &&
                message.ChannelName == seedMessage.ChannelName &&
                message.AuthorId == seedMessage.AuthorId &&
                message.Text == seedMessage.Text);

            if (existing is null)
            {
                db.ChannelMessages.Add(seedMessage);
            }
            else if (existing.Time != seedMessage.Time)
            {
                existing.Time = seedMessage.Time;
            }
        }
    }

    if (db.ChangeTracker.HasChanges())
    {
        db.SaveChanges();
    }

    await EnsureSeedUser(
        userManager,
        db,
        id: "will-harper",
        email: "will@example.com",
        userName: "william1212",
        displayName: "will",
        password: "password");

    await EnsureSeedUser(
        userManager,
        db,
        id: "maya-chen",
        email: "maya@example.com",
        userName: "mayachen",
        displayName: "maya",
        password: "password");

    await EnsureSeedDirectMessages(db);
}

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

        await signInManager.SignInAsync(user, isPersistent: true);
        return Results.Ok(ToAuthUserResponse(user));
    });

app.MapPost("/api/auth/login",
    async (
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

        return Results.Ok(ToAuthUserResponse(user));
    });

app.MapGet("/api/auth/me",
    async (ClaimsPrincipal principal, UserManager<AppUser> userManager) =>
    {
        var user = await userManager.GetUserAsync(principal);
        return user is null ? Results.Unauthorized() : Results.Ok(ToAuthUserResponse(user));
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

app.MapGet("/api/servers",
    async (AppDbContext db) =>
    {
        return await db.Servers
            .OrderBy(server => server.SortOrder)
            .ToListAsync();
    });

app.MapPost("/api/servers",
    async (AppDbContext db, CreateServerRequest request) =>
    {
        var server = new Server
        {
            Id = request.Id,
            Name = request.Name,
            IconDataUrl = request.IconDataUrl,
            SortOrder = await db.Servers.CountAsync() + 1
        };

        db.Servers.Add(server);
        await db.SaveChangesAsync();

        return Results.Ok(server);
    });

app.MapGet("/api/servers/{serverId}/channels",
    async (AppDbContext db, string serverId) =>
    {
        return await db.TextChannels
            .Where(channel => channel.ServerId == serverId)
            .OrderBy(channel => channel.SortOrder)
            .ToListAsync();
    });

app.MapPut("/api/servers/sort-order",
    async (AppDbContext db, UpdateServerSortOrderRequest request) =>
    {
        var sortOrderById = request.ServerIds
            .Select((serverId, index) => new { serverId, sortOrder = index + 1 })
            .ToDictionary(item => item.serverId, item => item.sortOrder);

        var servers = await db.Servers
            .Where(server => sortOrderById.Keys.Contains(server.Id))
            .ToListAsync();

        foreach (var server in servers)
        {
            server.SortOrder = sortOrderById[server.Id];
        }

        await db.SaveChangesAsync();

        return await db.Servers
            .OrderBy(server => server.SortOrder)
            .ToListAsync();
    });

app.MapPost("/api/servers/{serverId}/channels",
    async (AppDbContext db, string serverId, CreateTextChannelRequest request) =>
    {
        var channel = new TextChannel
        {
            ServerId = serverId,
            Name = request.Name,
            Description = request.Description,
            SortOrder = await db.TextChannels.CountAsync(channel => channel.ServerId == serverId) + 1
        };

        db.TextChannels.Add(channel);
        await db.SaveChangesAsync();

        return Results.Ok(channel);
    });

app.MapGet("/api/servers/{serverId}/voice-channels",
    async (AppDbContext db, string serverId) =>
    {
        return await db.VoiceChannels
            .Where(channel => channel.ServerId == serverId)
            .OrderBy(channel => channel.SortOrder)
            .ToListAsync();
    });

app.MapGet("/api/members",
    async (AppDbContext db) =>
    {
        return await db.Members
            .OrderBy(member => member.SortOrder)
            .ToListAsync();
    });

app.MapGet("/api/servers/{serverId}/channels/{channelName}/messages",
    async (AppDbContext db, string serverId, string channelName, int? beforeId, int? take) =>
    {
        return await ChannelMessagesForChannel(db, serverId, channelName, beforeId, take);
    });


app.MapPost("/api/servers/{serverId}/channels/{channelName}/messages",
    async (AppDbContext db, ClaimsPrincipal user, IHubContext<ChatHub> hub, string serverId, string channelName, CreateMessageRequest request) =>
    {
        var authorId = user.FindFirstValue(ClaimTypes.NameIdentifier);

        if (authorId is null || string.IsNullOrWhiteSpace(request.Text))
        {
            return Results.Unauthorized();
        }

        var message = new ChannelMessage
        {
            ServerId = serverId,
            ChannelName = channelName,
            AuthorId = authorId,
            Time = DateTime.Now.ToShortTimeString(),
            Text = request.Text
        };

        db.ChannelMessages.Add(message);
        await db.SaveChangesAsync();

        var saved = await ChannelMessageById(db, message.Id);
        await hub.Clients.Group(ChatHub.ChannelGroup(serverId, channelName))
            .SendAsync("ReceiveChannelMessage", saved);

        return Results.Ok(saved);
    })
    .RequireAuthorization();

app.MapPost("/api/channel-messages/{messageId}/reactions/toggle",
    async (AppDbContext db, ClaimsPrincipal user, int messageId, ToggleReactionRequest request) =>
    {
        var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);
        var messageExists = await db.ChannelMessages.AnyAsync(message => message.Id == messageId);

        if (!messageExists || userId is null || string.IsNullOrWhiteSpace(request.Emoji))
        {
            return Results.NotFound();
        }

        var existingReaction = await db.ChannelMessageReactions.FirstOrDefaultAsync(reaction =>
            reaction.ChannelMessageId == messageId &&
            reaction.Emoji == request.Emoji &&
            reaction.UserId == userId);

        if (existingReaction is null)
        {
            db.ChannelMessageReactions.Add(new ChannelMessageReaction
            {
                ChannelMessageId = messageId,
                Emoji = request.Emoji,
                UserId = userId
            });
        }
        else
        {
            db.ChannelMessageReactions.Remove(existingReaction);
        }

        await db.SaveChangesAsync();

        return Results.Ok(await ChannelMessageById(db, messageId));
    })
    .RequireAuthorization();

app.MapGet("/api/direct-conversations/with/{otherUserId}/messages",
    async (AppDbContext db, ClaimsPrincipal user, string otherUserId, int? beforeId, int? take) =>
    {
        var currentUserId = user.FindFirstValue(ClaimTypes.NameIdentifier);

        if (currentUserId is null)
        {
            return Results.Unauthorized();
        }

        var conversation = await GetOrCreateDirectConversation(db, currentUserId, otherUserId);
        var messages = await DirectMessagesForConversation(db, conversation.Id, currentUserId, beforeId, take);
        return Results.Ok(new DirectConversationMessagesResponse(conversation.Id, messages.ToArray()));
    })
    .RequireAuthorization();

app.MapPost("/api/direct-conversations/with/{otherUserId}/messages",
    async (AppDbContext db, ClaimsPrincipal user, IHubContext<ChatHub> hub, string otherUserId, CreateDirectMessageRequest request) =>
    {
        var authorId = user.FindFirstValue(ClaimTypes.NameIdentifier);

        if (authorId is null || string.IsNullOrWhiteSpace(request.Text))
        {
            return Results.Unauthorized();
        }

        var conversation = await GetOrCreateDirectConversation(db, authorId, otherUserId);
        var message = new DirectMessage
        {
            ConversationId = conversation.Id,
            AuthorId = authorId,
            Time = DateTime.Now.ToShortTimeString(),
            Text = request.Text
        };

        db.DirectMessages.Add(message);
        await db.SaveChangesAsync();

        var saved = await DirectMessageById(db, message.Id, authorId);
        // Broadcast the raw message; each client sets mine = (authorId == their own user id).
        await hub.Clients.Group(ChatHub.ConversationGroup(conversation.Id))
            .SendAsync("ReceiveDirectMessage", saved);

        return Results.Ok(saved);
    })
    .RequireAuthorization();

app.MapDelete("/api/channel-messages/{messageId}",
    async (AppDbContext db, ClaimsPrincipal user, int messageId) =>
    {
        var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);
        var message = await db.ChannelMessages.FirstOrDefaultAsync(m => m.Id == messageId);

        if (message is null || userId is null)
        {
            return Results.NotFound();
        }

        if (message.AuthorId != userId)
        {
            return Results.Forbid();
        }

        db.ChannelMessageReactions.RemoveRange(
            db.ChannelMessageReactions.Where(r => r.ChannelMessageId == messageId));
        db.ChannelMessages.Remove(message);
        await db.SaveChangesAsync();

        return Results.NoContent();
    })
    .RequireAuthorization();

app.MapDelete("/api/direct-messages/{messageId}",
    async (AppDbContext db, ClaimsPrincipal user, int messageId) =>
    {
        var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);
        var message = await db.DirectMessages.FirstOrDefaultAsync(m => m.Id == messageId);

        if (message is null || userId is null || !await UserCanAccessDirectMessage(db, messageId, userId))
        {
            return Results.NotFound();
        }

        if (message.AuthorId != userId)
        {
            return Results.Forbid();
        }

        db.DirectMessageReactions.RemoveRange(
            db.DirectMessageReactions.Where(r => r.DirectMessageId == messageId));
        db.DirectMessages.Remove(message);
        await db.SaveChangesAsync();

        return Results.NoContent();
    })
    .RequireAuthorization();

app.MapPost("/api/direct-messages/{messageId}/reactions/toggle",
    async (AppDbContext db, ClaimsPrincipal user, int messageId, ToggleReactionRequest request) =>
    {
        var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);
        var messageExists = await UserCanAccessDirectMessage(db, messageId, userId);

        if (!messageExists || userId is null || string.IsNullOrWhiteSpace(request.Emoji))
        {
            return Results.NotFound();
        }

        var existingReaction = await db.DirectMessageReactions.FirstOrDefaultAsync(reaction =>
            reaction.DirectMessageId == messageId &&
            reaction.Emoji == request.Emoji &&
            reaction.UserId == userId);

        if (existingReaction is null)
        {
            db.DirectMessageReactions.Add(new DirectMessageReaction
            {
                DirectMessageId = messageId,
                Emoji = request.Emoji,
                UserId = userId
            });
        }
        else
        {
            db.DirectMessageReactions.Remove(existingReaction);
        }

        await db.SaveChangesAsync();

        return Results.Ok(await DirectMessageById(db, messageId, userId));
    })
    .RequireAuthorization();

app.Run();

static async Task EnsureSeedUser(
    UserManager<AppUser> userManager,
    AppDbContext db,
    string id,
    string email,
    string userName,
    string displayName,
    string password)
{
    var user = await userManager.FindByIdAsync(id);

    if (user is not null)
    {
        return;
    }

    var result = await userManager.CreateAsync(new AppUser
    {
        Id = id,
        Email = email,
        UserName = userName,
        DisplayName = displayName
    }, password);

    if (!result.Succeeded)
    {
        throw new InvalidOperationException(string.Join(" ", result.Errors.Select(error => error.Description)));
    }

    var member = await db.Members.FirstOrDefaultAsync(member => member.Id == id);

    if (member is not null)
    {
        member.Name = displayName;
        member.Username = userName;
        await db.SaveChangesAsync();
    }
}

static async Task EnsureSeedDirectMessages(AppDbContext db)
{
    const string seedUserId = "will-harper";

    foreach (var seedMessage in SeedData.DirectMessages)
    {
        var conversation = await GetOrCreateDirectConversation(db, seedUserId, seedMessage.OtherUserId);
        var existing = await db.DirectMessages.FirstOrDefaultAsync(message =>
            message.ConversationId == conversation.Id &&
            message.AuthorId == seedMessage.AuthorId &&
            message.Text == seedMessage.Text);

        if (existing is null)
        {
            db.DirectMessages.Add(new DirectMessage
            {
                ConversationId = conversation.Id,
                AuthorId = seedMessage.AuthorId,
                Time = seedMessage.Time,
                Text = seedMessage.Text
            });
        }
        else if (existing.Time != seedMessage.Time)
        {
            existing.Time = seedMessage.Time;
        }
    }

    if (db.ChangeTracker.HasChanges())
    {
        await db.SaveChangesAsync();
    }
}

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

static async Task<List<ChannelMessageResponse>> ChannelMessagesForChannel(
    AppDbContext db,
    string serverId,
    string channelName,
    int? beforeId,
    int? take)
{
    var pageSize = NormalizePageSize(take);
    var query = db.ChannelMessages
        .Where(message => message.ServerId == serverId && message.ChannelName == channelName);

    if (beforeId is not null)
    {
        query = query.Where(message => message.Id < beforeId);
    }

    // Read newest first for speed, then reverse so the UI still renders top-to-bottom.
    var messages = await query
        .OrderByDescending(message => message.Id)
        .Take(pageSize)
        .ToListAsync();
    messages.Reverse();

    var reactionsByMessageId = await ChannelReactionsByMessageId(db, messages.Select(message => message.Id).ToArray());
    var authorIds = messages.Select(message => message.AuthorId).Distinct().ToArray();
    var avatarByAuthorId = await db.Users
        .Where(u => authorIds.Contains(u.Id))
        .ToDictionaryAsync(u => u.Id, u => u.AvatarDataUrl);

    return messages
        .Select(message => ToChannelMessageResponse(message, reactionsByMessageId, avatarByAuthorId))
        .ToList();
}

static async Task<ChannelMessageResponse?> ChannelMessageById(AppDbContext db, int messageId)
{
    var message = await db.ChannelMessages.FirstOrDefaultAsync(message => message.Id == messageId);

    if (message is null)
    {
        return null;
    }

    var reactionsByMessageId = await ChannelReactionsByMessageId(db, [messageId]);
    var avatarByAuthorId = await db.Users
        .Where(u => u.Id == message.AuthorId)
        .ToDictionaryAsync(u => u.Id, u => u.AvatarDataUrl);
    return ToChannelMessageResponse(message, reactionsByMessageId, avatarByAuthorId);
}

static async Task<Dictionary<int, MessageReactionResponse[]>> ChannelReactionsByMessageId(AppDbContext db, int[] messageIds)
{
    if (messageIds.Length == 0)
    {
        return [];
    }

    var reactions = await db.ChannelMessageReactions
        .Where(reaction => messageIds.Contains(reaction.ChannelMessageId))
        .OrderBy(reaction => reaction.Id)
        .ToListAsync();

    return reactions
        .GroupBy(reaction => reaction.ChannelMessageId)
        .ToDictionary(
            group => group.Key,
            group => group
                .GroupBy(reaction => reaction.Emoji)
                .Select(emojiGroup => new MessageReactionResponse(
                    emojiGroup.Key,
                    emojiGroup.Select(reaction => reaction.UserId).Distinct().ToArray()))
                .ToArray());
}

static ChannelMessageResponse ToChannelMessageResponse(
    ChannelMessage message,
    Dictionary<int, MessageReactionResponse[]> reactionsByMessageId,
    Dictionary<string, string?> avatarByAuthorId)
{
    return new ChannelMessageResponse(
        message.Id,
        message.ServerId,
        message.ChannelName,
        message.AuthorId,
        message.Time,
        message.Text,
        reactionsByMessageId.GetValueOrDefault(message.Id, []),
        avatarByAuthorId.GetValueOrDefault(message.AuthorId));
}

static async Task<List<DirectMessageResponse>> DirectMessagesForConversation(
    AppDbContext db,
    int conversationId,
    string currentUserId,
    int? beforeId,
    int? take)
{
    var pageSize = NormalizePageSize(take);
    var query = db.DirectMessages
        .Where(message => message.ConversationId == conversationId);

    if (beforeId is not null)
    {
        query = query.Where(message => message.Id < beforeId);
    }

    // Read newest first for speed, then reverse so the UI still renders top-to-bottom.
    var messages = await query
        .OrderByDescending(message => message.Id)
        .Take(pageSize)
        .ToListAsync();
    messages.Reverse();

    var reactionsByMessageId = await DirectReactionsByMessageId(db, messages.Select(message => message.Id).ToArray());
    var authorIds = messages.Select(message => message.AuthorId).Distinct().ToArray();
    var avatarByAuthorId = await db.Users
        .Where(u => authorIds.Contains(u.Id))
        .ToDictionaryAsync(u => u.Id, u => u.AvatarDataUrl);

    return messages
        .Select(message => ToDirectMessageResponse(message, currentUserId, reactionsByMessageId, avatarByAuthorId))
        .ToList();
}

static async Task<DirectMessageResponse?> DirectMessageById(AppDbContext db, int messageId, string currentUserId)
{
    var message = await db.DirectMessages.FirstOrDefaultAsync(message => message.Id == messageId);

    if (message is null)
    {
        return null;
    }

    var reactionsByMessageId = await DirectReactionsByMessageId(db, [messageId]);
    var avatarByAuthorId = await db.Users
        .Where(u => u.Id == message.AuthorId)
        .ToDictionaryAsync(u => u.Id, u => u.AvatarDataUrl);
    return ToDirectMessageResponse(message, currentUserId, reactionsByMessageId, avatarByAuthorId);
}

static async Task<Dictionary<int, MessageReactionResponse[]>> DirectReactionsByMessageId(AppDbContext db, int[] messageIds)
{
    if (messageIds.Length == 0)
    {
        return [];
    }

    var reactions = await db.DirectMessageReactions
        .Where(reaction => messageIds.Contains(reaction.DirectMessageId))
        .OrderBy(reaction => reaction.Id)
        .ToListAsync();

    return reactions
        .GroupBy(reaction => reaction.DirectMessageId)
        .ToDictionary(
            group => group.Key,
            group => group
                .GroupBy(reaction => reaction.Emoji)
                .Select(emojiGroup => new MessageReactionResponse(
                    emojiGroup.Key,
                    emojiGroup.Select(reaction => reaction.UserId).Distinct().ToArray()))
                .ToArray());
}

static DirectMessageResponse ToDirectMessageResponse(
    DirectMessage message,
    string currentUserId,
    Dictionary<int, MessageReactionResponse[]> reactionsByMessageId,
    Dictionary<string, string?> avatarByAuthorId)
{
    return new DirectMessageResponse(
        message.Id,
        message.ConversationId,
        message.AuthorId,
        message.Time,
        message.Text,
        message.AuthorId == currentUserId,
        reactionsByMessageId.GetValueOrDefault(message.Id, []),
        avatarByAuthorId.GetValueOrDefault(message.AuthorId));
}

static async Task<DirectConversation> GetOrCreateDirectConversation(AppDbContext db, string currentUserId, string otherUserId)
{
    var existingConversation = await FindDirectConversation(db, currentUserId, otherUserId);

    if (existingConversation is not null)
    {
        return existingConversation;
    }

    var conversation = new DirectConversation();
    db.DirectConversations.Add(conversation);
    await db.SaveChangesAsync();

    db.DirectConversationParticipants.AddRange(
        new DirectConversationParticipant
        {
            ConversationId = conversation.Id,
            UserId = currentUserId
        },
        new DirectConversationParticipant
        {
            ConversationId = conversation.Id,
            UserId = otherUserId
        });
    await db.SaveChangesAsync();

    return conversation;
}

static async Task<DirectConversation?> FindDirectConversation(AppDbContext db, string currentUserId, string otherUserId)
{
    return await db.DirectConversations
        .Where(conversation =>
            db.DirectConversationParticipants.Any(participant =>
                participant.ConversationId == conversation.Id &&
                participant.UserId == currentUserId) &&
            db.DirectConversationParticipants.Any(participant =>
                participant.ConversationId == conversation.Id &&
                participant.UserId == otherUserId))
        .OrderBy(conversation => conversation.Id)
        .FirstOrDefaultAsync();
}

static async Task<bool> UserCanAccessDirectMessage(AppDbContext db, int messageId, string? userId)
{
    if (userId is null)
    {
        return false;
    }

    return await db.DirectMessages.AnyAsync(message =>
        message.Id == messageId &&
        db.DirectConversationParticipants.Any(participant =>
            participant.ConversationId == message.ConversationId &&
            participant.UserId == userId));
}

static int NormalizePageSize(int? requestedTake)
{
    return Math.Clamp(requestedTake ?? 30, 1, 100);
}

record CreateServerRequest(
    string Id,
    string Name,
    string? IconDataUrl
);

record UpdateServerSortOrderRequest(
    string[] ServerIds
);

record CreateTextChannelRequest(
    string Name,
    string Description
);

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

record CreateMessageRequest(
    string Text
);

record CreateDirectMessageRequest(
    string Text
);

record ToggleReactionRequest(
    string Emoji
);

record MessageReactionResponse(
    string Emoji,
    string[] UserIds
);

record DirectConversationMessagesResponse(
    int ConversationId,
    DirectMessageResponse[] Messages
);

record ChannelMessageResponse(
    int Id,
    string ServerId,
    string ChannelName,
    string AuthorId,
    string Time,
    string Text,
    MessageReactionResponse[] Reactions,
    string? AuthorAvatarDataUrl
);

record DirectMessageResponse(
    int Id,
    int ConversationId,
    string AuthorId,
    string Time,
    string Text,
    bool Mine,
    MessageReactionResponse[] Reactions,
    string? AuthorAvatarDataUrl
);
