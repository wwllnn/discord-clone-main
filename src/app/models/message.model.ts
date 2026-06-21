export interface MessageReaction {
  emoji: string;
  userIds: string[];
}

// ChatMessage is used for server channel messages.
export interface ChatMessage {
  id: number;
  serverId: string;
  channelName: string;
  authorId: string;
  time: string;
  text: string;
  reactions?: MessageReaction[];
  authorAvatarDataUrl?: string | null;
}

// DirectMessage is used for one-on-one DM threads.
export interface DirectMessage {
  id: number;
  conversationId: number;
  authorId: string;
  authorName?: string;
  authorUsername?: string;
  time: string;
  text: string;
  mine: boolean;
  reactions?: MessageReaction[];
  authorAvatarDataUrl?: string | null;
}

export interface DirectConversationMessages {
  conversationId: number;
  messages: DirectMessage[];
}

export interface DirectConversationSummary {
  conversationId: number;
  otherUserId: string;
  otherName: string;
  otherUsername: string;
  otherAvatarDataUrl?: string | null;
  latestMessageId: number;
}
