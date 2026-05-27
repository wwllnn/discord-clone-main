import { ChannelItem } from '../models/channel.model';
import { serverTemplates, starterServerTemplateIds } from './server-templates';

// Seed data is the starting data before anything is saved in localStorage.
export const seedChannels: ChannelItem[] = starterServerTemplateIds.flatMap((templateId) => {
  const template = serverTemplates[templateId];

  return template.textChannels.map((name) => ({
    serverId: template.id,
    name,
    description: channelDescription(template.label, name),
  }));
});

function channelDescription(serverName: string, channelName: string) {
  const descriptions: Record<string, string> = {
    general: `Main conversation for ${serverName}.`,
    'welcome-and-rules': `Start here for ${serverName} guidelines and notes.`,
    announcements: `Updates and important news for ${serverName}.`,
    'clips-and-highlights': `Share clips, highlights, and memorable moments from ${serverName}.`,
    games: `Plan games and casual hangouts for ${serverName}.`,
    music: `Share tracks, playlists, and listening sessions in ${serverName}.`,
    'meeting-plans': `Coordinate meetings, agendas, and follow-ups for ${serverName}.`,
    'off-topic': `Casual conversation for ${serverName}.`,
    'notes-resources': `Notes, links, and useful resources for ${serverName}.`,
    'homework-help': `Ask questions and help each other with homework in ${serverName}.`,
    'session-planning': `Plan study sessions and working blocks for ${serverName}.`,
    events: `Upcoming events and activities for ${serverName}.`,
    'ideas-and-feedback': `Share ideas and feedback for ${serverName}.`,
    resources: `Local resources, links, and recommendations for ${serverName}.`,
  };

  return descriptions[channelName] ?? `${channelName} conversation for ${serverName}.`;
}
