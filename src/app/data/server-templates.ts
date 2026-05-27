// Template ids are exact strings used by the create-server modal.
export type ServerTemplateId =
  | 'create-my-own'
  | 'gaming'
  | 'school-club'
  | 'study-group'
  | 'friends'
  | 'artists-creators'
  | 'local-community';

export type ServerTemplate = {
  id: ServerTemplateId;
  label: string;
  textChannels: string[];
  voiceChannels: string[];
};

// These are the starter servers shown in the rail after a fresh reset.
export const starterServerTemplateIds: ServerTemplateId[] = [
  'gaming',
  'friends',
  'study-group',
  'school-club',
  'artists-creators',
  'local-community',
];

// Each template controls the default text and voice channels for a new server.
export const serverTemplates: Record<ServerTemplateId, ServerTemplate> = {
  'create-my-own': {
    id: 'create-my-own',
    label: 'Create My Own',
    textChannels: ['general'],
    voiceChannels: ['General'],
  },
  gaming: {
    id: 'gaming',
    label: 'Gaming',
    textChannels: ['general', 'clips-and-highlights'],
    voiceChannels: ['Lobby', 'Gaming'],
  },
  'school-club': {
    id: 'school-club',
    label: 'School Club',
    textChannels: ['welcome-and-rules', 'announcements', 'general', 'meeting-plans', 'off-topic'],
    voiceChannels: ['Lounge', 'Meeting Room 1', 'Meeting Room 2'],
  },
  'study-group': {
    id: 'study-group',
    label: 'Study Group',
    textChannels: ['welcome-and-rules', 'notes-resources', 'general', 'homework-help', 'session-planning', 'off-topic'],
    voiceChannels: ['Lounge', 'Study Room 1', 'Study Room 2'],
  },
  friends: {
    id: 'friends',
    label: 'Friends',
    textChannels: ['general', 'games', 'music'],
    voiceChannels: ['Lounge', 'Stream Room'],
  },
  'artists-creators': {
    id: 'artists-creators',
    label: 'Artists & Creators',
    textChannels: ['welcome-and-rules', 'announcements', 'general', 'events', 'ideas-and-feedback'],
    voiceChannels: ['Lounge', 'Community Hangout', 'Stream Room'],
  },
  'local-community': {
    id: 'local-community',
    label: 'Local Community',
    textChannels: ['welcome-and-rules', 'announcements', 'resources', 'general', 'meeting-plans', 'off-topic'],
    voiceChannels: ['Lounge', 'Meeting Room'],
  },
};
