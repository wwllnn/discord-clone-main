// The profile thought bubble picks one of these when no custom status is saved.
export const thoughtBubblePrompts = [
  'Hit a high score in...',
  'Favorite anime lately?',
  "What's your status?",
  "What's cooking?",
  'Thinking about food...',
  "What's on your mind?",
  'Catching some rays ☀️',
  'Feeling productive today!',
  'Taking a quick break...',
  "Brrr... it's cold ❄️",
  'Ready for the weekend!',
  'Listening to lo-fi beats',
  'In a meeting...',
  'Commuting...',
  'Just ranked up in...',
  'What video game item would you be?',
] as const;

export function randomThoughtBubblePrompt() {
  return thoughtBubblePrompts[Math.floor(Math.random() * thoughtBubblePrompts.length)];
}
