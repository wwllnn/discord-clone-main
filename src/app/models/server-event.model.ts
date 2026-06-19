export type ServerEventType = 'Voice' | 'External' | 'Location';

export type ServerEventInterestedUser = {
  id: string;
  name: string;
  username: string;
  avatarDataUrl?: string | null;
};

export type ServerEventUser = ServerEventInterestedUser;

export type ServerEventItem = {
  id: number;
  serverId: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt?: string | null;
  eventType: ServerEventType;
  voiceChannelName?: string | null;
  externalUrl?: string | null;
  physicalLocation?: string | null;
  createdByUserId: string;
  rsvpCount: number;
  currentUserRsvped: boolean;
  interestedUsers: ServerEventInterestedUser[];
  createdBy?: ServerEventUser | null;
};

export type ServerEventRequest = {
  title: string;
  description: string;
  startsAt: string;
  endsAt?: string | null;
  eventType: ServerEventType;
  voiceChannelName?: string | null;
  externalUrl?: string | null;
  physicalLocation?: string | null;
};
