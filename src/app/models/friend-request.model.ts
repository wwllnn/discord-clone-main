export interface FriendRequestItem {
  id: number;
  fromUserId: string;
  fromName: string;
  fromUsername: string;
  fromAvatarDataUrl?: string | null;
  toUserId: string;
  toName?: string | null;
  toUsername?: string | null;
  toAvatarDataUrl?: string | null;
  createdAtUtc: string;
}

export interface FriendItem {
  id: string;
  name: string;
  username: string;
  avatarDataUrl?: string | null;
}
