// UserPresence is the live status choice for the current user.
export type UserPresence = 'online' | 'idle' | 'dnd' | 'invisible';

// Other members can also be offline in seed data.
export type DisplayPresence = UserPresence | 'offline';

export type PresenceOption = {
  value: UserPresence;
  label: string;
  description?: string;
};

export const presenceOptions: PresenceOption[] = [
  { value: 'online', label: 'Online' },
  { value: 'idle', label: 'Idle' },
  { value: 'dnd', label: 'Do Not Disturb', description: 'You will not receive desktop notifications' },
  { value: 'invisible', label: 'Invisible', description: 'You will appear offline' },
];

export function presenceLabel(status: DisplayPresence) {
  if (status === 'dnd') {
    return 'Do Not Disturb';
  }

  return status === 'offline' ? 'Offline' : status[0].toUpperCase() + status.slice(1);
}

export function presenceDotClass(status: DisplayPresence) {
  return {
    'bg-emerald-400': status === 'online',
    'bg-amber-400': status === 'idle',
    'bg-rose-500': status === 'dnd',
    'bg-zinc-500': status === 'invisible' || status === 'offline',
  };
}

export function presenceIcon(status: DisplayPresence) {
  if (status === 'idle') {
    return '◔';
  }

  if (status === 'dnd') {
    return '−';
  }

  if (status === 'invisible' || status === 'offline') {
    return '○';
  }

  return '';
}
