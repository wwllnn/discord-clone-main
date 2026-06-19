// Union types limit values to this exact list of strings.
export type MemberStatus = 'online' | 'idle' | 'offline';

// MemberItem is the data needed to render profiles, friends, and members.
export interface MemberItem {
  id: string;
  name: string;
  username: string;
  role: string;
  status: MemberStatus;
  about: string;
  memberSince: string;
  mutualServers: number;
  mutualFriends: number;
  isOwner?: boolean;
  avatarDataUrl?: string | null;
}
