export interface FriendRequestItem {
  id: number;
  fromUserId: string;
  fromName: string;
  fromUsername: string;
  fromAvatarDataUrl?: string | null;
  toUserId: string;
  createdAtUtc: string;
}

export interface FriendItem {
  id: string;
  name: string;
  username: string;
  avatarDataUrl?: string | null;
}
