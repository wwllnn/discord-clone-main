export type DiscoveryView = 'servers' | 'apps';

export type DiscoveryCard = {
  name: string;
  description: string;
  metricOne: string;
  metricTwo: string;
  badgeClass: string;
  imageClass: string;
};

export type DiscoveryContent = {
  title: string;
  heroTitle: string;
  heroSubtitle: string;
  sectionTitle: string;
  searchLabel: string;
  searchPlaceholder: string;
  categories: string[];
  cards: DiscoveryCard[];
};

const serverCategories = ['Home', 'Gaming', 'Music', 'Entertainment', 'Science & Tech', 'Education', 'Student Hubs'];
const appCategories = ['Home', 'Moderation', 'Utilities', 'Games', 'Social', 'Productivity'];

const serverCards: DiscoveryCard[] = [
  {
    name: 'Marvel Rivals',
    description: 'The official server for Marvel Rivals. Find the latest news and discuss the game!',
    metricOne: '844,232 Online',
    metricTwo: '4,326,444 Members',
    badgeClass: 'bg-yellow-400 text-zinc-950',
    imageClass: 'from-yellow-300 via-orange-500 to-rose-600',
  },
  {
    name: 'Midjourney',
    description: 'The official server for Midjourney, a text-to-image community where your imagination is the only limit.',
    metricOne: '709,406 Online',
    metricTwo: '19,001,611 Members',
    badgeClass: 'bg-white text-zinc-950',
    imageClass: 'from-fuchsia-500 via-cyan-400 to-amber-300',
  },
  {
    name: 'Genshin Impact Official',
    description: 'Welcome to Teyvat, Traveler! Discuss with other fans about your favorite game.',
    metricOne: '526,648 Online',
    metricTwo: '2,491,888 Members',
    badgeClass: 'bg-sky-100 text-indigo-900',
    imageClass: 'from-cyan-300 via-emerald-300 to-indigo-700',
  },
  {
    name: 'MINECRAFT',
    description: 'The official Minecraft Discord!',
    metricOne: '509,311 Online',
    metricTwo: '4,296,396 Members',
    badgeClass: 'bg-lime-500 text-zinc-950',
    imageClass: 'from-lime-300 via-yellow-300 to-emerald-600',
  },
  {
    name: 'Honkai: Star Rail Official',
    description: 'Honkai: Star Rail is a space fantasy RPG by HoYoverse. Hop aboard the Astral Express.',
    metricOne: '468,542 Online',
    metricTwo: '1,756,018 Members',
    badgeClass: 'bg-pink-100 text-rose-900',
    imageClass: 'from-indigo-950 via-rose-500 to-slate-200',
  },
  {
    name: 'VALORANT',
    description: 'The official VALORANT server, in collaboration with Riot Games. Find the latest news and talk.',
    metricOne: '319,450 Online',
    metricTwo: '2,403,636 Members',
    badgeClass: 'bg-zinc-900 text-yellow-300',
    imageClass: 'from-zinc-950 via-emerald-500 to-zinc-900',
  },
  {
    name: 'Official Fortnite',
    description: 'Join to follow news, updates, LFG, and chat about all things Fortnite.',
    metricOne: '288,438 Online',
    metricTwo: '1,659,430 Members',
    badgeClass: 'bg-orange-100 text-orange-700',
    imageClass: 'from-sky-300 via-orange-300 to-violet-600',
  },
  {
    name: 'Wuthering Waves Official',
    description: 'The official Discord server for Wuthering Waves, a story-rich open-world game.',
    metricOne: '287,522 Online',
    metricTwo: '1,157,066 Members',
    badgeClass: 'bg-slate-100 text-zinc-950',
    imageClass: 'from-cyan-300 via-lime-300 to-zinc-900',
  },
];

const appCards: DiscoveryCard[] = [
  {
    name: 'MEE6',
    description: 'Automate welcome messages, moderation, levels, and server engagement tools.',
    metricOne: '21.4M Servers',
    metricTwo: 'Moderation',
    badgeClass: 'bg-blue-500 text-white',
    imageClass: 'from-blue-400 via-sky-500 to-indigo-800',
  },
  {
    name: 'Dyno',
    description: 'Keep communities organized with automod, role tools, logs, and custom commands.',
    metricOne: '8.2M Servers',
    metricTwo: 'Utilities',
    badgeClass: 'bg-violet-500 text-white',
    imageClass: 'from-violet-500 via-purple-700 to-zinc-950',
  },
  {
    name: 'Carl-bot',
    description: 'Reaction roles, moderation, logging, and helpful automation for busy servers.',
    metricOne: '7.9M Servers',
    metricTwo: 'Roles',
    badgeClass: 'bg-emerald-400 text-zinc-950',
    imageClass: 'from-emerald-300 via-teal-600 to-zinc-900',
  },
  {
    name: 'Ticket Tool',
    description: 'Create support tickets, private help channels, and organized staff workflows.',
    metricOne: '4.8M Servers',
    metricTwo: 'Support',
    badgeClass: 'bg-amber-300 text-zinc-950',
    imageClass: 'from-amber-200 via-orange-500 to-red-700',
  },
  {
    name: 'Sesh',
    description: 'Schedule events, reminders, and RSVP flows for communities across time zones.',
    metricOne: '1.9M Servers',
    metricTwo: 'Events',
    badgeClass: 'bg-cyan-200 text-cyan-950',
    imageClass: 'from-cyan-200 via-blue-500 to-indigo-900',
  },
  {
    name: 'Statbot',
    description: 'Track message activity, voice time, member growth, and community health.',
    metricOne: '1.2M Servers',
    metricTwo: 'Analytics',
    badgeClass: 'bg-zinc-100 text-zinc-950',
    imageClass: 'from-zinc-200 via-slate-500 to-zinc-950',
  },
  {
    name: 'Apollo',
    description: 'Plan events, manage signups, and keep your members on schedule.',
    metricOne: '980K Servers',
    metricTwo: 'Planning',
    badgeClass: 'bg-fuchsia-300 text-fuchsia-950',
    imageClass: 'from-fuchsia-300 via-pink-500 to-purple-950',
  },
  {
    name: 'PollBot',
    description: 'Run polls, collect feedback, and make group decisions easier.',
    metricOne: '760K Servers',
    metricTwo: 'Social',
    badgeClass: 'bg-lime-300 text-lime-950',
    imageClass: 'from-lime-300 via-green-500 to-emerald-950',
  },
];

export function discoveryContent(view: DiscoveryView): DiscoveryContent {
  if (view === 'apps') {
    return {
      title: 'Discover Apps',
      heroTitle: 'Find Apps For Your Server',
      heroSubtitle: 'Customize, moderate, and grow your community with useful apps.',
      sectionTitle: 'Featured Apps',
      searchLabel: 'Search discoverable apps',
      searchPlaceholder: 'Search apps',
      categories: appCategories,
      cards: appCards,
    };
  }

  return {
    title: 'Discover Servers',
    heroTitle: 'Find Your Community On Discord',
    heroSubtitle: "From gaming, to music, to learning, there's a place for you.",
    sectionTitle: 'Featured Servers',
    searchLabel: 'Search discoverable servers',
    searchPlaceholder: 'Search servers',
    categories: serverCategories,
    cards: serverCards,
  };
}
