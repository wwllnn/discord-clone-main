using DiscordClone.Api.Models;

// SeedData mirrors the starter data that used to live in Angular files/localStorage.
static class SeedData
{
    public static readonly Server[] Servers =
    [
        new() { Id = "gaming", Name = "Gaming", SortOrder = 1 },
        new() { Id = "friends", Name = "Friends", SortOrder = 2 },
        new() { Id = "study-group", Name = "Study Group", SortOrder = 3 },
        new() { Id = "school-club", Name = "School Club", SortOrder = 4 },
        new() { Id = "artists-creators", Name = "Artists & Creators", SortOrder = 5 },
        new() { Id = "local-community", Name = "Local Community", SortOrder = 6 }
    ];

    public static readonly ChannelCategory[] ChannelCategories =
        Servers
            .SelectMany(server => new[]
            {
                new ChannelCategory { ServerId = server.Id, Name = "Information", Kind = "information", SortOrder = 1 },
                new ChannelCategory { ServerId = server.Id, Name = "Text Channels", Kind = "text", SortOrder = 2 },
                new ChannelCategory { ServerId = server.Id, Name = "Voice Channels", Kind = "voice", SortOrder = 3 }
            })
            .ToArray();

    public static readonly TextChannel[] TextChannels =
    [
        new() { ServerId = "gaming", Name = "general", Description = "Main conversation for Gaming.", SortOrder = 1 },
        new() { ServerId = "gaming", Name = "clips-and-highlights", Description = "Share clips, highlights, and memorable moments from Gaming.", SortOrder = 2 },
        new() { ServerId = "friends", Name = "general", Description = "Main conversation for Friends.", SortOrder = 1 },
        new() { ServerId = "friends", Name = "games", Description = "Plan games and casual hangouts for Friends.", SortOrder = 2 },
        new() { ServerId = "friends", Name = "music", Description = "Share tracks, playlists, and listening sessions in Friends.", SortOrder = 3 },
        new() { ServerId = "study-group", Name = "welcome-and-rules", Description = "Start here for Study Group guidelines and notes.", SortOrder = 1 },
        new() { ServerId = "study-group", Name = "notes-resources", Description = "Notes, links, and useful resources for Study Group.", SortOrder = 2 },
        new() { ServerId = "study-group", Name = "general", Description = "Main conversation for Study Group.", SortOrder = 3 },
        new() { ServerId = "study-group", Name = "homework-help", Description = "Ask questions and help each other with homework in Study Group.", SortOrder = 4 },
        new() { ServerId = "study-group", Name = "session-planning", Description = "Plan study sessions and working blocks for Study Group.", SortOrder = 5 },
        new() { ServerId = "study-group", Name = "off-topic", Description = "Casual conversation for Study Group.", SortOrder = 6 },
        new() { ServerId = "school-club", Name = "welcome-and-rules", Description = "Start here for School Club guidelines and notes.", SortOrder = 1 },
        new() { ServerId = "school-club", Name = "announcements", Description = "Updates and important news for School Club.", SortOrder = 2 },
        new() { ServerId = "school-club", Name = "general", Description = "Main conversation for School Club.", SortOrder = 3 },
        new() { ServerId = "school-club", Name = "meeting-plans", Description = "Coordinate meetings, agendas, and follow-ups for School Club.", SortOrder = 4 },
        new() { ServerId = "school-club", Name = "off-topic", Description = "Casual conversation for School Club.", SortOrder = 5 },
        new() { ServerId = "artists-creators", Name = "welcome-and-rules", Description = "Start here for Artists & Creators guidelines and notes.", SortOrder = 1 },
        new() { ServerId = "artists-creators", Name = "announcements", Description = "Updates and important news for Artists & Creators.", SortOrder = 2 },
        new() { ServerId = "artists-creators", Name = "general", Description = "Main conversation for Artists & Creators.", SortOrder = 3 },
        new() { ServerId = "artists-creators", Name = "events", Description = "Upcoming events and activities for Artists & Creators.", SortOrder = 4 },
        new() { ServerId = "artists-creators", Name = "ideas-and-feedback", Description = "Share ideas and feedback for Artists & Creators.", SortOrder = 5 },
        new() { ServerId = "local-community", Name = "welcome-and-rules", Description = "Start here for Local Community guidelines and notes.", SortOrder = 1 },
        new() { ServerId = "local-community", Name = "announcements", Description = "Updates and important news for Local Community.", SortOrder = 2 },
        new() { ServerId = "local-community", Name = "resources", Description = "Local resources, links, and recommendations for Local Community.", SortOrder = 3 },
        new() { ServerId = "local-community", Name = "general", Description = "Main conversation for Local Community.", SortOrder = 4 },
        new() { ServerId = "local-community", Name = "meeting-plans", Description = "Coordinate meetings, agendas, and follow-ups for Local Community.", SortOrder = 5 },
        new() { ServerId = "local-community", Name = "off-topic", Description = "Casual conversation for Local Community.", SortOrder = 6 }
    ];

    public static readonly VoiceChannel[] VoiceChannels =
    [
        new() { ServerId = "gaming", Name = "Lobby", SortOrder = 1 },
        new() { ServerId = "gaming", Name = "Gaming", SortOrder = 2 },
        new() { ServerId = "friends", Name = "Lounge", SortOrder = 1 },
        new() { ServerId = "friends", Name = "Stream Room", SortOrder = 2 },
        new() { ServerId = "study-group", Name = "Lounge", SortOrder = 1 },
        new() { ServerId = "study-group", Name = "Study Room 1", SortOrder = 2 },
        new() { ServerId = "study-group", Name = "Study Room 2", SortOrder = 3 },
        new() { ServerId = "school-club", Name = "Lounge", SortOrder = 1 },
        new() { ServerId = "school-club", Name = "Meeting Room 1", SortOrder = 2 },
        new() { ServerId = "school-club", Name = "Meeting Room 2", SortOrder = 3 },
        new() { ServerId = "artists-creators", Name = "Lounge", SortOrder = 1 },
        new() { ServerId = "artists-creators", Name = "Community Hangout", SortOrder = 2 },
        new() { ServerId = "artists-creators", Name = "Stream Room", SortOrder = 3 },
        new() { ServerId = "local-community", Name = "Lounge", SortOrder = 1 },
        new() { ServerId = "local-community", Name = "Meeting Room", SortOrder = 2 }
    ];

    public static readonly ServerMember[] ServerMembers =
    [
        new() { ServerId = "gaming", UserId = "will-harper", SortOrder = 1 },
        new() { ServerId = "gaming", UserId = "maya-chen", SortOrder = 2 },
        new() { ServerId = "gaming", UserId = "casey-brooks", SortOrder = 3 },
        new() { ServerId = "gaming", UserId = "riley-johnson", SortOrder = 4 },
        new() { ServerId = "gaming", UserId = "jordan-lee", SortOrder = 5 },
        new() { ServerId = "gaming", UserId = "priya-shah", SortOrder = 6 },
        new() { ServerId = "gaming", UserId = "sam-rivera", SortOrder = 7 },
        new() { ServerId = "friends", UserId = "will-harper", SortOrder = 1 },
        new() { ServerId = "friends", UserId = "maya-chen", SortOrder = 2 },
        new() { ServerId = "friends", UserId = "sam-rivera", SortOrder = 3 },
        new() { ServerId = "friends", UserId = "alex-kim", SortOrder = 4 },
        new() { ServerId = "friends", UserId = "taylor-nguyen", SortOrder = 5 },
        new() { ServerId = "friends", UserId = "morgan-patel", SortOrder = 6 },
        new() { ServerId = "study-group", UserId = "will-harper", SortOrder = 1 },
        new() { ServerId = "study-group", UserId = "maya-chen", SortOrder = 2 },
        new() { ServerId = "study-group", UserId = "alex-kim", SortOrder = 3 },
        new() { ServerId = "study-group", UserId = "drew-walker", SortOrder = 4 },
        new() { ServerId = "study-group", UserId = "morgan-patel", SortOrder = 5 },
        new() { ServerId = "study-group", UserId = "priya-shah", SortOrder = 6 },
        new() { ServerId = "school-club", UserId = "will-harper", SortOrder = 1 },
        new() { ServerId = "school-club", UserId = "maya-chen", SortOrder = 2 },
        new() { ServerId = "school-club", UserId = "avery-thompson", SortOrder = 3 },
        new() { ServerId = "school-club", UserId = "taylor-nguyen", SortOrder = 4 },
        new() { ServerId = "school-club", UserId = "jordan-lee", SortOrder = 5 },
        new() { ServerId = "artists-creators", UserId = "will-harper", SortOrder = 1 },
        new() { ServerId = "artists-creators", UserId = "maya-chen", SortOrder = 2 },
        new() { ServerId = "artists-creators", UserId = "sam-rivera", SortOrder = 3 },
        new() { ServerId = "artists-creators", UserId = "taylor-nguyen", SortOrder = 4 },
        new() { ServerId = "artists-creators", UserId = "blake-santos", SortOrder = 5 },
        new() { ServerId = "artists-creators", UserId = "riley-johnson", SortOrder = 6 },
        new() { ServerId = "local-community", UserId = "will-harper", SortOrder = 1 },
        new() { ServerId = "local-community", UserId = "maya-chen", SortOrder = 2 },
        new() { ServerId = "local-community", UserId = "jordan-lee", SortOrder = 3 },
        new() { ServerId = "local-community", UserId = "avery-thompson", SortOrder = 4 },
        new() { ServerId = "local-community", UserId = "drew-walker", SortOrder = 5 },
        new() { ServerId = "local-community", UserId = "blake-santos", SortOrder = 6 }
    ];

    public static readonly MemberProfile[] Members =
    [
        new() { Id = "maya-chen", Name = "maya", Username = "mayachen", Role = "Offline", Status = "offline", About = "A seeded friend used to test the Friends and Direct Messages screens.", MemberSince = "Mar 2025", MutualServers = 3, MutualFriends = 4, SortOrder = 1 },
        new() { Id = "will-harper", Name = "will", Username = "william1212", Role = "Frontend", Status = "online", About = "Building the Angular Discord clone and learning as he goes.", MemberSince = "May 2026", MutualServers = 5, MutualFriends = 4, SortOrder = 2 },
        new() { Id = "sam-rivera", Name = "Sam Rivera", Username = "samrivera", Role = "Design", Status = "idle", About = "Keeps layout, hierarchy, and interaction details honest.", MemberSince = "Aug 2024", MutualServers = 2, MutualFriends = 3, SortOrder = 3 },
        new() { Id = "alex-kim", Name = "Alex Kim", Username = "alexbackend", Role = "Backend", Status = "offline", About = "Data models, APIs, auth, and deployment pipelines.", MemberSince = "Jan 2025", MutualServers = 2, MutualFriends = 2, SortOrder = 4 },
        new() { Id = "priya-shah", Name = "Priya Shah", Username = "priyashah", Role = "QA", Status = "online", About = "Finds edge cases before users do.", MemberSince = "Nov 2024", MutualServers = 4, MutualFriends = 3, SortOrder = 5 },
        new() { Id = "jordan-lee", Name = "Jordan Lee", Username = "jordanlee", Role = "Moderator", Status = "online", About = "Keeping communities safe and conversations healthy.", MemberSince = "Feb 2024", MutualServers = 3, MutualFriends = 5, SortOrder = 6 },
        new() { Id = "casey-brooks", Name = "Casey Brooks", Username = "caseyb", Role = "Gaming", Status = "idle", About = "Speedrunner, content creator, and certified controller thrower.", MemberSince = "Jun 2024", MutualServers = 2, MutualFriends = 3, SortOrder = 7 },
        new() { Id = "taylor-nguyen", Name = "Taylor Nguyen", Username = "taylorng", Role = "Design", Status = "online", About = "Illustrator and motion designer. Coffee is just warm art juice.", MemberSince = "Sep 2024", MutualServers = 3, MutualFriends = 4, SortOrder = 8 },
        new() { Id = "morgan-patel", Name = "Morgan Patel", Username = "morganp", Role = "Marketing", Status = "offline", About = "Turning ideas into campaigns and campaigns into memes.", MemberSince = "Apr 2025", MutualServers = 2, MutualFriends = 2, SortOrder = 9 },
        new() { Id = "riley-johnson", Name = "Riley Johnson", Username = "rileyj", Role = "Gaming", Status = "online", About = "Top 500 support main. Yes I will heal you.", MemberSince = "Jul 2024", MutualServers = 2, MutualFriends = 3, SortOrder = 10 },
        new() { Id = "avery-thompson", Name = "Avery Thompson", Username = "averyt", Role = "Community", Status = "idle", About = "Event organiser and occasional chaos gremlin.", MemberSince = "Oct 2024", MutualServers = 4, MutualFriends = 6, SortOrder = 11 },
        new() { Id = "blake-santos", Name = "Blake Santos", Username = "blakesnt", Role = "Backend", Status = "online", About = "Infrastructure nerd. If it can be automated, it will be.", MemberSince = "Dec 2023", MutualServers = 3, MutualFriends = 4, SortOrder = 12 },
        new() { Id = "drew-walker", Name = "Drew Walker", Username = "dreww", Role = "QA", Status = "offline", About = "Professional bug whisperer. Nothing escapes testing.", MemberSince = "Mar 2024", MutualServers = 2, MutualFriends = 2, SortOrder = 13 }
    ];

    public static readonly ChannelMessage[] ChannelMessages =
    [
        // gaming / general
        new() { ServerId = "gaming", ChannelName = "general", AuthorId = "will-harper", Time = "5/25/26 at 2:15 PM", Text = "anyone up for ranked tonight?" },
        new() { ServerId = "gaming", ChannelName = "general", AuthorId = "sam-rivera", Time = "5/25/26 at 2:22 PM", Text = "i'm in, what time are you thinking?" },
        new() { ServerId = "gaming", ChannelName = "general", AuthorId = "will-harper", Time = "5/25/26 at 2:24 PM", Text = "around 8 works" },
        new() { ServerId = "gaming", ChannelName = "general", AuthorId = "priya-shah", Time = "5/25/26 at 8:07 PM", Text = "just got back, ready when you are" },
        new() { ServerId = "gaming", ChannelName = "general", AuthorId = "maya-chen", Time = "5/26/26 at 11:28 AM", Text = "that was a solid session last night" },
        new() { ServerId = "gaming", ChannelName = "general", AuthorId = "will-harper", Time = "5/26/26 at 11:31 AM", Text = "yeah that comeback in round 4 was wild" },
        new() { ServerId = "gaming", ChannelName = "general", AuthorId = "sam-rivera", Time = "5/26/26 at 11:34 AM", Text = "I almost threw my controller" },
        new() { ServerId = "gaming", ChannelName = "general", AuthorId = "will-harper", Time = "5/26/26 at 3:45 PM", Text = "Gaming is now the first seeded server." },
        // gaming / clips-and-highlights
        new() { ServerId = "gaming", ChannelName = "clips-and-highlights", AuthorId = "sam-rivera", Time = "5/25/26 at 8:45 PM", Text = "clipped the last round, that 1v3 at the end is actually insane" },
        new() { ServerId = "gaming", ChannelName = "clips-and-highlights", AuthorId = "priya-shah", Time = "5/25/26 at 8:52 PM", Text = "that was so clean, link?" },
        new() { ServerId = "gaming", ChannelName = "clips-and-highlights", AuthorId = "maya-chen", Time = "5/26/26 at 3:47 PM", Text = "Clips and highlights have their own channel." },
        // friends / general
        new() { ServerId = "friends", ChannelName = "general", AuthorId = "priya-shah", Time = "5/25/26 at 10:05 AM", Text = "what's everyone doing this weekend?" },
        new() { ServerId = "friends", ChannelName = "general", AuthorId = "will-harper", Time = "5/25/26 at 10:18 AM", Text = "thinking about hiking if the weather holds up" },
        new() { ServerId = "friends", ChannelName = "general", AuthorId = "sam-rivera", Time = "5/25/26 at 10:21 AM", Text = "same, I've been inside all week" },
        new() { ServerId = "friends", ChannelName = "general", AuthorId = "priya-shah", Time = "5/26/26 at 3:50 PM", Text = "Friends has games and music channels too." },
        // friends / games
        new() { ServerId = "friends", ChannelName = "games", AuthorId = "maya-chen", Time = "5/26/26 at 12:10 PM", Text = "movie night or game night Saturday?" },
        new() { ServerId = "friends", ChannelName = "games", AuthorId = "priya-shah", Time = "5/26/26 at 12:17 PM", Text = "game night, we haven't done that in forever" },
        new() { ServerId = "friends", ChannelName = "games", AuthorId = "will-harper", Time = "5/26/26 at 12:19 PM", Text = "game night +1" },
        new() { ServerId = "friends", ChannelName = "games", AuthorId = "sam-rivera", Time = "5/26/26 at 12:22 PM", Text = "agreed, what are we playing?" },
        new() { ServerId = "friends", ChannelName = "games", AuthorId = "maya-chen", Time = "5/26/26 at 12:25 PM", Text = "I'll find something good" },
        // study-group / general
        new() { ServerId = "study-group", ChannelName = "general", AuthorId = "will-harper", Time = "5/25/26 at 9:00 AM", Text = "reminder that the Thursday session is at 7pm" },
        new() { ServerId = "study-group", ChannelName = "general", AuthorId = "priya-shah", Time = "5/25/26 at 9:14 AM", Text = "confirmed, I'll be there" },
        new() { ServerId = "study-group", ChannelName = "general", AuthorId = "sam-rivera", Time = "5/25/26 at 9:17 AM", Text = "me too, should we pick a focus topic beforehand?" },
        new() { ServerId = "study-group", ChannelName = "general", AuthorId = "will-harper", Time = "5/25/26 at 9:20 AM", Text = "let's do chapter 9, that's the one everyone is stuck on" },
        new() { ServerId = "study-group", ChannelName = "general", AuthorId = "priya-shah", Time = "5/26/26 at 10:32 AM", Text = "Study Group has focused channels for notes, homework help, and session planning." },
        // study-group / homework-help
        new() { ServerId = "study-group", ChannelName = "homework-help", AuthorId = "sam-rivera", Time = "5/25/26 at 4:31 PM", Text = "anyone stuck on the chapter 8 problems?" },
        new() { ServerId = "study-group", ChannelName = "homework-help", AuthorId = "priya-shah", Time = "5/25/26 at 4:39 PM", Text = "problem 3 is tricky, try working backwards from the answer" },
        new() { ServerId = "study-group", ChannelName = "homework-help", AuthorId = "sam-rivera", Time = "5/25/26 at 4:46 PM", Text = "that actually helps a lot, thanks" },
        new() { ServerId = "study-group", ChannelName = "homework-help", AuthorId = "will-harper", Time = "5/26/26 at 3:55 PM", Text = "Post homework questions here and keep notes/resources in their own channel." },
        new() { ServerId = "study-group", ChannelName = "homework-help", AuthorId = "will-harper", Time = "5/26/26 at 5:10 PM", Text = "anyone have notes from Thursday's session?" },
        new() { ServerId = "study-group", ChannelName = "homework-help", AuthorId = "maya-chen", Time = "5/26/26 at 5:22 PM", Text = "just posted them in notes-resources" },
        // school-club / welcome-and-rules
        new() { ServerId = "school-club", ChannelName = "welcome-and-rules", AuthorId = "maya-chen", Time = "5/25/26 at 2:00 PM", Text = "next meeting is Monday at 5pm, please confirm if you're coming" },
        new() { ServerId = "school-club", ChannelName = "welcome-and-rules", AuthorId = "will-harper", Time = "5/25/26 at 2:09 PM", Text = "I'll be there" },
        new() { ServerId = "school-club", ChannelName = "welcome-and-rules", AuthorId = "maya-chen", Time = "5/26/26 at 9:30 AM", Text = "Welcome to School Club. Announcements, meetings, and off-topic chat are split out." },
        // artists-creators / ideas-and-feedback
        new() { ServerId = "artists-creators", ChannelName = "ideas-and-feedback", AuthorId = "will-harper", Time = "5/25/26 at 3:15 PM", Text = "anyone working on something new this week?" },
        new() { ServerId = "artists-creators", ChannelName = "ideas-and-feedback", AuthorId = "sam-rivera", Time = "5/25/26 at 3:29 PM", Text = "started a new illustration series, will share when I have something to show" },
        new() { ServerId = "artists-creators", ChannelName = "ideas-and-feedback", AuthorId = "maya-chen", Time = "5/26/26 at 10:24 AM", Text = "Share rough ideas here before they turn into finished work." },
        // local-community / resources
        new() { ServerId = "local-community", ChannelName = "resources", AuthorId = "priya-shah", Time = "5/25/26 at 1:00 PM", Text = "park cleanup is still on for Saturday morning" },
        new() { ServerId = "local-community", ChannelName = "resources", AuthorId = "will-harper", Time = "5/25/26 at 1:12 PM", Text = "what time does it start?" },
        new() { ServerId = "local-community", ChannelName = "resources", AuthorId = "priya-shah", Time = "5/25/26 at 1:15 PM", Text = "9am, bring gloves and sunscreen" },
        new() { ServerId = "local-community", ChannelName = "resources", AuthorId = "sam-rivera", Time = "5/26/26 at 10:29 AM", Text = "Local resources, meeting notes, and useful links can live here." },
        // local-community / general
        new() { ServerId = "local-community", ChannelName = "general", AuthorId = "will-harper", Time = "5/26/26 at 10:38 AM", Text = "Local Community is set up for announcements, resources, meetings, and general chat." },
    ];

    public static readonly DirectMessageSeed[] DirectMessages =
    [
        // maya-chen
        new("maya-chen", "maya-chen", "5/25/26 at 4:12 PM", "hey are you around?"),
        new("maya-chen", "will-harper", "5/25/26 at 4:15 PM", "yeah what's up"),
        new("maya-chen", "maya-chen", "5/25/26 at 4:16 PM", "wanted to show you the new layout, sending a screenshot"),
        new("maya-chen", "will-harper", "5/25/26 at 4:19 PM", "looks good! the spacing feels much better"),
        new("maya-chen", "maya-chen", "5/26/26 at 5:39 PM", ":wumpus-wave:"),
        new("maya-chen", "maya-chen", "5/26/26 at 5:41 PM", "hey"),
        new("maya-chen", "will-harper", "5/26/26 at 5:44 PM", "hey! nice sticker"),
        new("maya-chen", "maya-chen", "5/26/26 at 7:29 PM", "will\nabcdefghijklmnopqrstuvwxyz"),
        new("maya-chen", "will-harper", "5/26/26 at 7:31 PM", "lol what is that"),
        new("maya-chen", "maya-chen", "5/26/26 at 7:32 PM", "testing the line break rendering"),
        // sam-rivera
        new("sam-rivera", "sam-rivera", "5/25/26 at 2:30 PM", "quick question on the sidebar width"),
        new("sam-rivera", "will-harper", "5/25/26 at 2:33 PM", "sure, what's up?"),
        new("sam-rivera", "sam-rivera", "5/25/26 at 2:35 PM", "it feels too wide on smaller screens, could tighten the channel list up"),
        new("sam-rivera", "will-harper", "5/25/26 at 2:38 PM", "agreed, I'll reduce the min-width and test it"),
        new("sam-rivera", "sam-rivera", "5/26/26 at 10:07 AM", "The narrow-width layout looks much better after the channel strip update."),
        // alex-kim
        new("alex-kim", "alex-kim", "5/25/26 at 11:00 AM", "the API endpoints are looking solid"),
        new("alex-kim", "will-harper", "5/25/26 at 11:04 AM", "thanks, the auth flow took a while to get right"),
        new("alex-kim", "alex-kim", "5/25/26 at 11:07 AM", "cookie-based auth was the right call for the Angular client"),
        new("alex-kim", "will-harper", "5/25/26 at 11:09 AM", "yeah, much cleaner than managing tokens manually"),
        new("alex-kim", "alex-kim", "5/26/26 at 10:12 AM", "When persistence is ready, I can help sketch the data model."),
        new("alex-kim", "will-harper", "5/26/26 at 10:14 AM", "that would be great, I'll ping you when we get there"),
        // priya-shah
        new("priya-shah", "priya-shah", "5/25/26 at 3:00 PM", "found an issue with the scroll position on channel switch"),
        new("priya-shah", "will-harper", "5/25/26 at 3:03 PM", "what's happening with it?"),
        new("priya-shah", "priya-shah", "5/25/26 at 3:05 PM", "it doesn't always jump to the bottom when you first switch channels"),
        new("priya-shah", "will-harper", "5/25/26 at 3:08 PM", "good catch, I'll look at the scroll logic"),
        new("priya-shah", "priya-shah", "5/26/26 at 10:19 AM", "Direct messages should have their own message state separate from channels."),
        new("priya-shah", "will-harper", "5/26/26 at 10:22 AM", "That is exactly what we are adding next."),
        new("priya-shah", "priya-shah", "5/26/26 at 10:25 AM", "date dividers are going to make a big difference for readability"),
        new("priya-shah", "will-harper", "5/26/26 at 10:27 AM", "totally, adding those next"),
    ];
}

public record DirectMessageSeed(
    string OtherUserId,
    string AuthorId,
    string Time,
    string Text
);
