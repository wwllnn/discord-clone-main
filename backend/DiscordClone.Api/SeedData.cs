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
    new ServerMember[]
    {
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
    }.Concat(SchoolClubDemoServerMembers()).ToArray();

    public static readonly MemberProfile[] Members =
    new MemberProfile[]
    {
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
    }.Concat(SchoolClubDemoMembers()).ToArray();

    public static readonly ChannelMessage[] ChannelMessages =
    new ChannelMessage[]
    {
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
    }.Concat(SchoolClubOffTopicMessages()).ToArray();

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

    private static (string Id, string Name, string Username, string Role, string Status)[] SchoolClubDemoMemberSpecs() =>
    [
        ("nora-bennett", "Nora Bennett", "norab", "Student Council", "online"),
        ("eli-martin", "Eli Martin", "elimartin", "Member", "idle"),
        ("zoe-carter", "Zoe Carter", "zoecarter", "Member", "online"),
        ("leo-wright", "Leo Wright", "leowright", "Treasurer", "offline"),
        ("mia-cooper", "Mia Cooper", "miacooper", "Member", "online"),
        ("owen-price", "Owen Price", "owenprice", "Member", "idle"),
        ("ava-reed", "Ava Reed", "avareed", "Events", "online"),
        ("noah-bell", "Noah Bell", "noahbell", "Member", "offline"),
        ("lily-hughes", "Lily Hughes", "lilyh", "Member", "online"),
        ("ethan-gray", "Ethan Gray", "ethangray", "Member", "idle"),
        ("sophia-green", "Sophia Green", "sophiag", "Volunteer", "online"),
        ("mason-hill", "Mason Hill", "masonhill", "Member", "offline"),
        ("isla-brooks", "Isla Brooks", "islab", "Member", "online"),
        ("logan-foster", "Logan Foster", "loganf", "Member", "idle"),
        ("emma-ward", "Emma Ward", "emmaward", "Secretary", "online"),
        ("lucas-ross", "Lucas Ross", "lucasr", "Member", "offline"),
        ("grace-peterson", "Grace Peterson", "gracep", "Member", "online"),
        ("henry-bailey", "Henry Bailey", "henryb", "Member", "idle"),
        ("chloe-rivera", "Chloe Rivera", "chloer", "Member", "online"),
        ("jack-morris", "Jack Morris", "jackm", "Member", "offline"),
        ("ella-murphy", "Ella Murphy", "ellam", "Member", "online"),
        ("ben-watson", "Ben Watson", "benw", "Member", "idle"),
        ("ruby-sanders", "Ruby Sanders", "rubys", "Member", "online"),
        ("caleb-cole", "Caleb Cole", "calebc", "Member", "offline"),
        ("hannah-powell", "Hannah Powell", "hannahp", "Member", "online"),
        ("wyatt-long", "Wyatt Long", "wyattl", "Member", "idle"),
        ("victoria-jenkins", "Victoria Jenkins", "vjenkins", "Member", "online"),
        ("aaron-perry", "Aaron Perry", "aaronp", "Member", "offline"),
        ("claire-bryant", "Claire Bryant", "claireb", "Member", "online"),
        ("isaac-evans", "Isaac Evans", "isaace", "Member", "idle")
    ];

    private static MemberProfile[] SchoolClubDemoMembers() =>
        SchoolClubDemoMemberSpecs()
            .Select((member, index) => new MemberProfile
            {
                Id = member.Id,
                Name = member.Name,
                Username = member.Username,
                Role = member.Role,
                Status = member.Status,
                About = "School Club demo member for testing search and member suggestions.",
                MemberSince = "May 2026",
                MutualServers = 1,
                MutualFriends = 0,
                SortOrder = 100 + index
            })
            .ToArray();

    private static ServerMember[] SchoolClubDemoServerMembers() =>
        SchoolClubDemoMemberSpecs()
            .Select((member, index) => new ServerMember
            {
                ServerId = "school-club",
                UserId = member.Id,
                SortOrder = 6 + index
            })
            .ToArray();

    private static ChannelMessage[] SchoolClubOffTopicMessages() =>
    [
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "nora-bennett", Time = "5/27/26 at 8:10 AM", Text = "who is bringing poster markers for the club fair table?" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "eli-martin", Time = "5/27/26 at 8:12 AM", Text = "I can bring markers and tape after lunch" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "zoe-carter", Time = "5/27/26 at 8:18 AM", Text = "the concert committee needs two volunteers for setup" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "leo-wright", Time = "5/27/26 at 8:31 AM", Text = "budget spreadsheet is updated for the snack table" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "mia-cooper", Time = "5/27/26 at 9:04 AM", Text = "can someone confirm the meeting room before announcements go out?" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "owen-price", Time = "5/27/26 at 9:15 AM", Text = "I saw room 214 on the schedule this morning" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "ava-reed", Time = "5/27/26 at 9:42 AM", Text = "contest signups look good, we have 18 people already" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "noah-bell", Time = "5/27/26 at 10:08 AM", Text = "does anyone have the playlist from last year's concert?" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "lily-hughes", Time = "5/27/26 at 10:22 AM", Text = "I can make a new playlist if people send song ideas" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "ethan-gray", Time = "5/27/26 at 10:40 AM", Text = "project board photos are in the shared folder now" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "sophia-green", Time = "5/27/26 at 11:03 AM", Text = "volunteer badges are printed and ready" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "mason-hill", Time = "5/27/26 at 11:27 AM", Text = "anyone staying after school to help fold flyers?" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "isla-brooks", Time = "5/27/26 at 11:45 AM", Text = "I'll stay for flyers if someone saves me a seat" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "logan-foster", Time = "5/27/26 at 12:02 PM", Text = "meeting snacks have been acquired" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "emma-ward", Time = "5/27/26 at 12:18 PM", Text = "minutes from yesterday's meeting are posted" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "lucas-ross", Time = "5/27/26 at 12:33 PM", Text = "the poster contest theme should probably be community" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "grace-peterson", Time = "5/27/26 at 12:49 PM", Text = "community works, but maybe add school spirit too" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "henry-bailey", Time = "5/27/26 at 1:07 PM", Text = "I can help judge the contest if needed" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "chloe-rivera", Time = "5/27/26 at 1:25 PM", Text = "reminder to bring permission slips for the museum trip" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "jack-morris", Time = "5/27/26 at 1:41 PM", Text = "permission slip turned in, finally" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "ella-murphy", Time = "5/27/26 at 2:06 PM", Text = "we need a quick icebreaker for the new member meeting" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "ben-watson", Time = "5/27/26 at 2:21 PM", Text = "two truths and a lie never fails" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "ruby-sanders", Time = "5/27/26 at 2:44 PM", Text = "I made a draft flyer for the fundraiser project" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "caleb-cole", Time = "5/27/26 at 3:02 PM", Text = "fundraiser project title needs to be shorter" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "hannah-powell", Time = "5/27/26 at 3:24 PM", Text = "how about Books and Bites for the fundraiser?" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "wyatt-long", Time = "5/27/26 at 3:40 PM", Text = "Books and Bites is actually solid" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "victoria-jenkins", Time = "5/27/26 at 4:05 PM", Text = "club fair booth layout is uploaded in the drive" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "aaron-perry", Time = "5/27/26 at 4:18 PM", Text = "the left side of the booth should have the project board" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "claire-bryant", Time = "5/27/26 at 4:36 PM", Text = "do we want a sign-up QR code or paper sheet?" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "isaac-evans", Time = "5/27/26 at 4:52 PM", Text = "paper sheet as backup, QR code as primary" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "nora-bennett", Time = "5/28/26 at 8:03 AM", Text = "morning, the meeting agenda has three items today" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "eli-martin", Time = "5/28/26 at 8:19 AM", Text = "agenda item one should be the concert schedule" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "zoe-carter", Time = "5/28/26 at 8:37 AM", Text = "concert schedule is almost final, waiting on one teacher reply" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "leo-wright", Time = "5/28/26 at 9:01 AM", Text = "if the concert runs long we may need extra cleanup volunteers" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "mia-cooper", Time = "5/28/26 at 9:26 AM", Text = "I can make the cleanup volunteer sheet" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "owen-price", Time = "5/28/26 at 9:44 AM", Text = "can the contest deadline move to Friday?" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "ava-reed", Time = "5/28/26 at 10:12 AM", Text = "Friday deadline is better for the contest judges" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "noah-bell", Time = "5/28/26 at 10:29 AM", Text = "does the project board need printed photos or captions?" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "lily-hughes", Time = "5/28/26 at 10:47 AM", Text = "printed photos first, captions if there is space" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "ethan-gray", Time = "5/28/26 at 11:05 AM", Text = "we should test the microphone before the concert" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "sophia-green", Time = "5/28/26 at 11:23 AM", Text = "I'll ask the office about microphone access" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "mason-hill", Time = "5/28/26 at 11:41 AM", Text = "who is making the welcome slide for the meeting?" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "isla-brooks", Time = "5/28/26 at 12:08 PM", Text = "I can make the welcome slide during lunch" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "logan-foster", Time = "5/28/26 at 12:31 PM", Text = "the off topic channel is somehow more organized than general" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "emma-ward", Time = "5/28/26 at 12:54 PM", Text = "posting meeting notes after the bell" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "lucas-ross", Time = "5/28/26 at 1:14 PM", Text = "contest entries should include name and grade on the back" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "grace-peterson", Time = "5/28/26 at 1:37 PM", Text = "good call, anonymous judging can use entry numbers" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "henry-bailey", Time = "5/28/26 at 2:03 PM", Text = "I found a box for collecting contest entries" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "chloe-rivera", Time = "5/28/26 at 2:26 PM", Text = "museum trip reminder is going in announcements" },
        new() { ServerId = "school-club", ChannelName = "off-topic", AuthorId = "jack-morris", Time = "5/28/26 at 2:50 PM", Text = "someone please remind me to bring the project board tomorrow" }
    ];
}

public record DirectMessageSeed(
    string OtherUserId,
    string AuthorId,
    string Time,
    string Text
);
