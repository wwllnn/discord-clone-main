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
  categories: string[];
  enabledCategories: string[];
  cards: DiscoveryCard[];
};

const serverCategories = ['Home', 'Gaming', 'Music', 'Entertainment', 'Science & Tech', 'Education', 'Student Hubs'];
const appCategories = ['Featured', 'Games', 'Entertainment', 'Moderation and Tools', 'Social', 'Utilities'];

const featuredServerCards: DiscoveryCard[] = [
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
  {
    name: 'Roblox Unofficial',
    description: 'A community-run Roblox hub for news, chat, LFG, events, and creators.',
    metricOne: '235,164 Online',
    metricTwo: '1,671,454 Members',
    badgeClass: 'bg-blue-500 text-white',
    imageClass: 'from-sky-200 via-lime-200 to-emerald-500',
  },
  {
    name: 'Anime Vanguards',
    description: 'Talk tower defense, anime updates, trades, builds, and community events.',
    metricOne: '268,214 Online',
    metricTwo: '1,230,400 Members',
    badgeClass: 'bg-cyan-200 text-cyan-950',
    imageClass: 'from-blue-200 via-cyan-500 to-indigo-950',
  },
  {
    name: 'HELLDIVERS 2 Official',
    description: 'Join Super Earth recruits for news, squads, and co-op strategy.',
    metricOne: '370,598 Online',
    metricTwo: '1,289,726 Members',
    badgeClass: 'bg-yellow-300 text-zinc-950',
    imageClass: 'from-red-950 via-orange-700 to-zinc-950',
  },
  {
    name: 'ARC Raiders',
    description: 'The official community for ARC Raiders, a multiplayer extraction adventure.',
    metricOne: '321,700 Online',
    metricTwo: '1,188,052 Members',
    badgeClass: 'bg-rose-500 text-white',
    imageClass: 'from-zinc-950 via-red-700 to-yellow-400',
  },
];

const gamingServerCards: DiscoveryCard[] = [
  ...featuredServerCards.filter((card) =>
    ['Marvel Rivals', 'MINECRAFT', 'Genshin Impact Official', 'Honkai: Star Rail Official', 'VALORANT', 'Official Fortnite', 'Wuthering Waves Official'].includes(card.name),
  ),
  {
    name: 'HELLDIVERS 2 Official',
    description: 'Join Super Earth recruits for news, squads, and co-op strategy.',
    metricOne: '370,598 Online',
    metricTwo: '1,289,726 Members',
    badgeClass: 'bg-yellow-300 text-zinc-950',
    imageClass: 'from-red-950 via-orange-700 to-zinc-950',
  },
  {
    name: 'ARC Raiders',
    description: 'The official community for ARC Raiders, a multiplayer extraction adventure.',
    metricOne: '321,700 Online',
    metricTwo: '1,188,052 Members',
    badgeClass: 'bg-rose-500 text-white',
    imageClass: 'from-zinc-950 via-red-700 to-yellow-400',
  },
  {
    name: 'Roblox Unofficial',
    description: 'A community-run Roblox hub for news, chat, LFG, events, and creators.',
    metricOne: '235,164 Online',
    metricTwo: '1,671,454 Members',
    badgeClass: 'bg-blue-500 text-white',
    imageClass: 'from-sky-200 via-lime-200 to-emerald-500',
  },
  {
    name: 'Zenless Zone Zero Official',
    description: "The official Discord server for HoYoverse's urban fantasy action RPG.",
    metricOne: '228,644 Online',
    metricTwo: '926,783 Members',
    badgeClass: 'bg-orange-200 text-orange-950',
    imageClass: 'from-indigo-200 via-sky-300 to-zinc-900',
  },
  {
    name: 'Anime Vanguards',
    description: 'Talk tower defense, anime updates, trades, builds, and community events.',
    metricOne: '268,214 Online',
    metricTwo: '1,230,400 Members',
    badgeClass: 'bg-cyan-200 text-cyan-950',
    imageClass: 'from-blue-200 via-cyan-500 to-indigo-950',
  },
];

const featuredAppCards: DiscoveryCard[] = [
  {
    name: "VALORANT - Sage's Quarters",
    description: "Discover VALORANT'S new map, through the eyes of Sage.",
    metricOne: 'Promoted',
    metricTwo: 'Games',
    badgeClass: 'bg-indigo-950 text-white',
    imageClass: 'from-indigo-950 via-violet-600 to-cyan-400',
  },
  {
    name: 'Farm Merge Valley',
    description: 'Farm, merge, grow and expand your land with friends.',
    metricOne: 'Games',
    metricTwo: 'Popular',
    badgeClass: 'bg-emerald-300 text-emerald-950',
    imageClass: 'from-lime-200 via-emerald-400 to-sky-300',
  },
  {
    name: 'Wordle',
    description: 'Enjoy Wordle from New York Times Games with your server.',
    metricOne: 'Social',
    metricTwo: 'Puzzle',
    badgeClass: 'bg-zinc-100 text-zinc-950',
    imageClass: 'from-zinc-100 via-zinc-200 to-zinc-400',
  },
  {
    name: 'Magic Garden',
    description: 'Grow a magical garden, collect rare pets, and play together.',
    metricOne: 'Games',
    metricTwo: 'Cozy',
    badgeClass: 'bg-rose-400 text-white',
    imageClass: 'from-lime-300 via-yellow-300 to-rose-400',
  },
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
    name: 'Sesh',
    description: 'Schedule events, reminders, and RSVP flows for communities across time zones.',
    metricOne: '1.9M Servers',
    metricTwo: 'Events',
    badgeClass: 'bg-cyan-200 text-cyan-950',
    imageClass: 'from-cyan-200 via-blue-500 to-indigo-900',
  },
  {
    name: 'PollBot',
    description: 'Run polls, collect feedback, and make group decisions easier.',
    metricOne: '760K Servers',
    metricTwo: 'Social',
    badgeClass: 'bg-lime-300 text-lime-950',
    imageClass: 'from-lime-300 via-green-500 to-emerald-950',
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
    name: 'Apollo',
    description: 'Plan events, manage signups, and keep your members on schedule.',
    metricOne: '980K Servers',
    metricTwo: 'Planning',
    badgeClass: 'bg-fuchsia-300 text-fuchsia-950',
    imageClass: 'from-fuchsia-300 via-pink-500 to-purple-950',
  },
  {
    name: 'Statbot',
    description: 'Track message activity, voice time, member growth, and community health.',
    metricOne: '1.2M Servers',
    metricTwo: 'Analytics',
    badgeClass: 'bg-zinc-100 text-zinc-950',
    imageClass: 'from-zinc-200 via-slate-500 to-zinc-950',
  },
];

const gameAppCards: DiscoveryCard[] = [
  {
    name: 'Wordle',
    description: 'Enjoy Wordle from New York Times Games! Guess the five-letter word with friends.',
    metricOne: 'Puzzle',
    metricTwo: 'Social',
    badgeClass: 'bg-zinc-100 text-zinc-950',
    imageClass: 'from-zinc-100 via-zinc-200 to-zinc-400',
  },
  {
    name: 'Arcane',
    description: 'A leveling and XP bot game with quests, rewards, and progression.',
    metricOne: 'RPG',
    metricTwo: 'Progression',
    badgeClass: 'bg-teal-300 text-teal-950',
    imageClass: 'from-teal-300 via-cyan-700 to-zinc-900',
  },
  {
    name: 'Bloxlink',
    description: 'Connect Roblox to Discord with account verification and game tools.',
    metricOne: 'Games',
    metricTwo: 'Roblox',
    badgeClass: 'bg-red-400 text-white',
    imageClass: 'from-zinc-950 via-black to-zinc-800',
  },
  {
    name: 'Chess In The Park',
    description: 'Play multiple games of chess at once against anyone on your server.',
    metricOne: 'Board Game',
    metricTwo: 'Social',
    badgeClass: 'bg-lime-300 text-lime-950',
    imageClass: 'from-lime-300 via-green-400 to-zinc-800',
  },
  {
    name: 'Farm Merge Valley',
    description: 'Farm, merge, grow and expand your land with every discovery.',
    metricOne: 'Cozy',
    metricTwo: 'Games',
    badgeClass: 'bg-emerald-300 text-emerald-950',
    imageClass: 'from-lime-200 via-emerald-400 to-sky-300',
  },
  {
    name: 'Poker Night',
    description: "A Texas hold 'em style card game to prove your poker prowess.",
    metricOne: 'Cards',
    metricTwo: 'Social',
    badgeClass: 'bg-violet-200 text-violet-950',
    imageClass: 'from-violet-700 via-indigo-600 to-zinc-950',
  },
  {
    name: 'Blackjack',
    description: 'Play blackjack with friends, bet chips, and try not to pass 21.',
    metricOne: 'Cards',
    metricTwo: '2-8 Players',
    badgeClass: 'bg-sky-200 text-sky-950',
    imageClass: 'from-sky-300 via-blue-500 to-cyan-700',
  },
  {
    name: 'BlockBuster',
    description: 'Master the puzzles and conquer the adventure together.',
    metricOne: 'Puzzle',
    metricTwo: 'Arcade',
    badgeClass: 'bg-orange-400 text-white',
    imageClass: 'from-purple-700 via-fuchsia-600 to-amber-300',
  },
  {
    name: '8 Ball Pool',
    description: 'Battle friends in multiplayer, climb ranked boards, and practice solo.',
    metricOne: 'Sports',
    metricTwo: 'Multiplayer',
    badgeClass: 'bg-sky-500 text-white',
    imageClass: 'from-blue-800 via-sky-500 to-indigo-950',
  },
  {
    name: 'Putt Party',
    description: 'Perfect your putts in a mini golf game with power-ups.',
    metricOne: 'Party',
    metricTwo: 'Mini Golf',
    badgeClass: 'bg-violet-400 text-white',
    imageClass: 'from-lime-200 via-green-300 to-sky-500',
  },
  {
    name: 'Blazing 8s',
    description: 'Be the first to zero cards in this Crazy Eights inspired card game.',
    metricOne: 'Cards',
    metricTwo: 'Party',
    badgeClass: 'bg-emerald-200 text-emerald-950',
    imageClass: 'from-rose-200 via-orange-300 to-red-500',
  },
  {
    name: 'Dank Memer',
    description: 'Meet the largest in-app indie game on Discord with fishing, pets, and collecting.',
    metricOne: 'Social',
    metricTwo: 'Economy',
    badgeClass: 'bg-emerald-900 text-emerald-100',
    imageClass: 'from-lime-900 via-green-800 to-zinc-900',
  },
];

export function defaultDiscoveryCategory(view: DiscoveryView) {
  return view === 'apps' ? 'Featured' : 'Home';
}

export function discoveryContent(view: DiscoveryView, category = defaultDiscoveryCategory(view)): DiscoveryContent {
  if (view === 'apps') {
    const isGames = category === 'Games';

    return {
      title: 'Discover Apps',
      heroTitle: isGames ? 'Games' : 'Find Apps For Your Server',
      heroSubtitle: isGames
        ? 'Jump into solo puzzles, party games, competitive showdowns, and more.'
        : 'Customize, moderate, and grow your community with useful apps.',
      sectionTitle: isGames ? 'Popular Games' : 'Featured Apps',
      categories: appCategories,
      enabledCategories: ['Featured', 'Games'],
      cards: isGames ? gameAppCards : featuredAppCards,
    };
  }

  const isGaming = category === 'Gaming';

  return {
    title: 'Discover Servers',
    heroTitle: isGaming ? 'Gaming' : 'Find Your Community On Discord',
    heroSubtitle: isGaming
      ? 'Get updates, connect with developers, and chat with other players.'
      : "From gaming, to music, to learning, there's a place for you.",
    sectionTitle: isGaming ? 'Popular Gaming Servers' : 'Featured Servers',
    categories: serverCategories,
    enabledCategories: ['Home', 'Gaming'],
    cards: isGaming ? gamingServerCards : featuredServerCards,
  };
}
