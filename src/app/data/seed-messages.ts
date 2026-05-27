import { ChatMessage, DirectMessage } from '../models/message.model';

// Seed channel messages make the server UI feel populated on first load.
export const seedChannelMessages: ChatMessage[] = [
  // gaming / general
  { id: 1, serverId: 'gaming', channelName: 'general', authorId: 'will-harper', time: '5/25/26 at 2:15 PM', text: 'anyone up for ranked tonight?' },
  { id: 2, serverId: 'gaming', channelName: 'general', authorId: 'sam-rivera', time: '5/25/26 at 2:22 PM', text: "i'm in, what time are you thinking?" },
  { id: 3, serverId: 'gaming', channelName: 'general', authorId: 'will-harper', time: '5/25/26 at 2:24 PM', text: 'around 8 works' },
  { id: 4, serverId: 'gaming', channelName: 'general', authorId: 'priya-shah', time: '5/25/26 at 8:07 PM', text: 'just got back, ready when you are' },
  { id: 5, serverId: 'gaming', channelName: 'general', authorId: 'maya-chen', time: '5/26/26 at 11:28 AM', text: 'that was a solid session last night' },
  { id: 6, serverId: 'gaming', channelName: 'general', authorId: 'will-harper', time: '5/26/26 at 11:31 AM', text: 'yeah that comeback in round 4 was wild' },
  { id: 7, serverId: 'gaming', channelName: 'general', authorId: 'sam-rivera', time: '5/26/26 at 11:34 AM', text: 'I almost threw my controller' },
  { id: 8, serverId: 'gaming', channelName: 'general', authorId: 'will-harper', time: '5/26/26 at 3:45 PM', text: 'Gaming is now the first seeded server.' },
  // gaming / clips-and-highlights
  { id: 9, serverId: 'gaming', channelName: 'clips-and-highlights', authorId: 'sam-rivera', time: '5/25/26 at 8:45 PM', text: 'clipped the last round, that 1v3 at the end is actually insane' },
  { id: 10, serverId: 'gaming', channelName: 'clips-and-highlights', authorId: 'priya-shah', time: '5/25/26 at 8:52 PM', text: 'that was so clean, link?' },
  { id: 11, serverId: 'gaming', channelName: 'clips-and-highlights', authorId: 'maya-chen', time: '5/26/26 at 3:47 PM', text: 'Drop wins, funny moments, and tiny highlight reels here.' },
  // friends / general
  { id: 12, serverId: 'friends', channelName: 'general', authorId: 'priya-shah', time: '5/25/26 at 10:05 AM', text: "what's everyone doing this weekend?" },
  { id: 13, serverId: 'friends', channelName: 'general', authorId: 'will-harper', time: '5/25/26 at 10:18 AM', text: 'thinking about hiking if the weather holds up' },
  { id: 14, serverId: 'friends', channelName: 'general', authorId: 'sam-rivera', time: '5/25/26 at 10:21 AM', text: "same, I've been inside all week" },
  { id: 15, serverId: 'friends', channelName: 'general', authorId: 'priya-shah', time: '5/26/26 at 3:50 PM', text: 'Friends is ready for casual messages, games, and music.' },
  // friends / games
  { id: 16, serverId: 'friends', channelName: 'games', authorId: 'maya-chen', time: '5/26/26 at 12:10 PM', text: 'movie night or game night Saturday?' },
  { id: 17, serverId: 'friends', channelName: 'games', authorId: 'priya-shah', time: '5/26/26 at 12:17 PM', text: "game night, we haven't done that in forever" },
  { id: 18, serverId: 'friends', channelName: 'games', authorId: 'will-harper', time: '5/26/26 at 12:19 PM', text: 'game night +1' },
  { id: 19, serverId: 'friends', channelName: 'games', authorId: 'sam-rivera', time: '5/26/26 at 12:22 PM', text: "agreed, what are we playing?" },
  { id: 20, serverId: 'friends', channelName: 'games', authorId: 'maya-chen', time: '5/26/26 at 12:25 PM', text: "I'll find something good" },
  // study-group / general
  { id: 21, serverId: 'study-group', channelName: 'general', authorId: 'will-harper', time: '5/25/26 at 9:00 AM', text: 'reminder that the Thursday session is at 7pm' },
  { id: 22, serverId: 'study-group', channelName: 'general', authorId: 'priya-shah', time: '5/25/26 at 9:14 AM', text: "confirmed, I'll be there" },
  { id: 23, serverId: 'study-group', channelName: 'general', authorId: 'sam-rivera', time: '5/25/26 at 9:17 AM', text: 'me too, should we pick a focus topic beforehand?' },
  { id: 24, serverId: 'study-group', channelName: 'general', authorId: 'will-harper', time: '5/25/26 at 9:20 AM', text: "let's do chapter 9, that's the one everyone is stuck on" },
  { id: 25, serverId: 'study-group', channelName: 'general', authorId: 'priya-shah', time: '5/26/26 at 10:32 AM', text: 'Study Group has focused channels for notes, homework help, and session planning.' },
  // study-group / homework-help
  { id: 26, serverId: 'study-group', channelName: 'homework-help', authorId: 'sam-rivera', time: '5/25/26 at 4:31 PM', text: 'anyone stuck on the chapter 8 problems?' },
  { id: 27, serverId: 'study-group', channelName: 'homework-help', authorId: 'priya-shah', time: '5/25/26 at 4:39 PM', text: 'problem 3 is tricky, try working backwards from the answer' },
  { id: 28, serverId: 'study-group', channelName: 'homework-help', authorId: 'sam-rivera', time: '5/25/26 at 4:46 PM', text: 'that actually helps a lot, thanks' },
  { id: 29, serverId: 'study-group', channelName: 'homework-help', authorId: 'will-harper', time: '5/26/26 at 3:55 PM', text: 'Post homework questions here and keep notes/resources in their own channel.' },
  { id: 30, serverId: 'study-group', channelName: 'homework-help', authorId: 'will-harper', time: '5/26/26 at 5:10 PM', text: "anyone have notes from Thursday's session?" },
  { id: 31, serverId: 'study-group', channelName: 'homework-help', authorId: 'maya-chen', time: '5/26/26 at 5:22 PM', text: 'just posted them in notes-resources' },
  // school-club / welcome-and-rules
  { id: 32, serverId: 'school-club', channelName: 'welcome-and-rules', authorId: 'maya-chen', time: '5/25/26 at 2:00 PM', text: "next meeting is Monday at 5pm, please confirm if you're coming" },
  { id: 33, serverId: 'school-club', channelName: 'welcome-and-rules', authorId: 'will-harper', time: '5/25/26 at 2:09 PM', text: "I'll be there" },
  { id: 34, serverId: 'school-club', channelName: 'welcome-and-rules', authorId: 'maya-chen', time: '5/26/26 at 9:30 AM', text: 'Welcome to School Club. Announcements, meetings, and off-topic chat are split out.' },
  // artists-creators / ideas-and-feedback
  { id: 35, serverId: 'artists-creators', channelName: 'ideas-and-feedback', authorId: 'will-harper', time: '5/25/26 at 3:15 PM', text: 'anyone working on something new this week?' },
  { id: 36, serverId: 'artists-creators', channelName: 'ideas-and-feedback', authorId: 'sam-rivera', time: '5/25/26 at 3:29 PM', text: 'started a new illustration series, will share when I have something to show' },
  { id: 37, serverId: 'artists-creators', channelName: 'ideas-and-feedback', authorId: 'maya-chen', time: '5/26/26 at 10:24 AM', text: 'Share rough ideas here before they turn into finished work.' },
  // local-community / resources
  { id: 38, serverId: 'local-community', channelName: 'resources', authorId: 'priya-shah', time: '5/25/26 at 1:00 PM', text: 'park cleanup is still on for Saturday morning' },
  { id: 39, serverId: 'local-community', channelName: 'resources', authorId: 'will-harper', time: '5/25/26 at 1:12 PM', text: 'what time does it start?' },
  { id: 40, serverId: 'local-community', channelName: 'resources', authorId: 'priya-shah', time: '5/25/26 at 1:15 PM', text: '9am, bring gloves and sunscreen' },
  { id: 41, serverId: 'local-community', channelName: 'resources', authorId: 'sam-rivera', time: '5/26/26 at 10:29 AM', text: 'Local resources, meeting notes, and useful links can live here.' },
  // local-community / general
  { id: 42, serverId: 'local-community', channelName: 'general', authorId: 'will-harper', time: '5/26/26 at 10:38 AM', text: 'Local Community is set up for announcements, resources, meetings, and general chat.' },
];

export const seedDirectMessages: DirectMessage[] = [
  // maya-chen conversation (conversationId: 2)
  { id: 1, conversationId: 2, authorId: 'maya-chen', time: '5/25/26 at 4:12 PM', text: 'hey are you around?', mine: false },
  { id: 2, conversationId: 2, authorId: 'will-harper', time: '5/25/26 at 4:15 PM', text: "yeah what's up", mine: true },
  { id: 3, conversationId: 2, authorId: 'maya-chen', time: '5/25/26 at 4:16 PM', text: 'wanted to show you the new layout, sending a screenshot', mine: false },
  { id: 4, conversationId: 2, authorId: 'will-harper', time: '5/25/26 at 4:19 PM', text: 'looks good! the spacing feels much better', mine: true },
  { id: 5, conversationId: 2, authorId: 'maya-chen', time: '5/26/26 at 5:39 PM', text: ':wumpus-wave:', mine: false },
  { id: 6, conversationId: 2, authorId: 'maya-chen', time: '5/26/26 at 5:41 PM', text: 'hey', mine: false },
  { id: 7, conversationId: 2, authorId: 'will-harper', time: '5/26/26 at 5:44 PM', text: 'hey! nice sticker', mine: true },
  { id: 8, conversationId: 2, authorId: 'maya-chen', time: '5/26/26 at 7:29 PM', text: 'will\nabcdefghijklmnopqrstuvwxyz', mine: false },
  { id: 9, conversationId: 2, authorId: 'will-harper', time: '5/26/26 at 7:31 PM', text: 'lol what is that', mine: true },
  { id: 10, conversationId: 2, authorId: 'maya-chen', time: '5/26/26 at 7:32 PM', text: 'testing the line break rendering', mine: false },
  // sam-rivera conversation (conversationId: 4)
  { id: 11, conversationId: 4, authorId: 'sam-rivera', time: '5/25/26 at 2:30 PM', text: 'quick question on the sidebar width', mine: false },
  { id: 12, conversationId: 4, authorId: 'will-harper', time: '5/25/26 at 2:33 PM', text: "sure, what's up?", mine: true },
  { id: 13, conversationId: 4, authorId: 'sam-rivera', time: '5/25/26 at 2:35 PM', text: 'it feels too wide on smaller screens, could tighten the channel list up', mine: false },
  { id: 14, conversationId: 4, authorId: 'will-harper', time: '5/25/26 at 2:38 PM', text: "agreed, I'll reduce the min-width and test it", mine: true },
  { id: 15, conversationId: 4, authorId: 'sam-rivera', time: '5/26/26 at 10:07 AM', text: 'The narrow-width layout looks much better after the channel strip update.', mine: false },
  // alex-kim conversation (conversationId: 1)
  { id: 16, conversationId: 1, authorId: 'alex-kim', time: '5/25/26 at 11:00 AM', text: 'the API endpoints are looking solid', mine: false },
  { id: 17, conversationId: 1, authorId: 'will-harper', time: '5/25/26 at 11:04 AM', text: 'thanks, the auth flow took a while to get right', mine: true },
  { id: 18, conversationId: 1, authorId: 'alex-kim', time: '5/25/26 at 11:07 AM', text: 'cookie-based auth was the right call for the Angular client', mine: false },
  { id: 19, conversationId: 1, authorId: 'will-harper', time: '5/25/26 at 11:09 AM', text: 'yeah, much cleaner than managing tokens manually', mine: true },
  { id: 20, conversationId: 1, authorId: 'alex-kim', time: '5/26/26 at 10:12 AM', text: 'When persistence is ready, I can help sketch the data model.', mine: false },
  { id: 21, conversationId: 1, authorId: 'will-harper', time: '5/26/26 at 10:14 AM', text: "that would be great, I'll ping you when we get there", mine: true },
  // priya-shah conversation (conversationId: 3)
  { id: 22, conversationId: 3, authorId: 'priya-shah', time: '5/25/26 at 3:00 PM', text: 'found an issue with the scroll position on channel switch', mine: false },
  { id: 23, conversationId: 3, authorId: 'will-harper', time: '5/25/26 at 3:03 PM', text: "what's happening with it?", mine: true },
  { id: 24, conversationId: 3, authorId: 'priya-shah', time: '5/25/26 at 3:05 PM', text: "it doesn't always jump to the bottom when you first switch channels", mine: false },
  { id: 25, conversationId: 3, authorId: 'will-harper', time: '5/25/26 at 3:08 PM', text: "good catch, I'll look at the scroll logic", mine: true },
  { id: 26, conversationId: 3, authorId: 'priya-shah', time: '5/26/26 at 10:19 AM', text: 'Direct messages should have their own message state separate from channels.', mine: false },
  { id: 27, conversationId: 3, authorId: 'will-harper', time: '5/26/26 at 10:22 AM', text: 'That is exactly what we are adding next.', mine: true },
  { id: 28, conversationId: 3, authorId: 'priya-shah', time: '5/26/26 at 10:25 AM', text: 'date dividers are going to make a big difference for readability', mine: false },
  { id: 29, conversationId: 3, authorId: 'will-harper', time: '5/26/26 at 10:27 AM', text: 'totally, adding those next', mine: true },
];
