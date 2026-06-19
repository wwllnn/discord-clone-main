import { Injectable } from '@angular/core';
import { seedDirectMessages } from '../data/seed-messages';
import { DirectMessage } from '../models/message.model';
import { loadFromLocalStorage, saveToLocalStorage } from './local-storage';

@Injectable({
  providedIn: 'root',
})
export class DirectMessageRepository {
  // Versioned key lets us reset seed data later without breaking old data.
  private readonly storageKey = 'discord-clone.direct-messages.v5';
  private readonly maxCachedConversations = 20;
  private readonly maxCachedMessagesPerConversation = 15;

  loadMessages() {
    return loadFromLocalStorage<DirectMessage[]>(this.storageKey, seedDirectMessages);
  }

  saveMessages(messages: DirectMessage[]) {
    saveToLocalStorage(this.storageKey, this.compactMessagesForCache(messages));
  }

  private compactMessagesForCache(messages: DirectMessage[]) {
    const messagesByConversation = new Map<number, DirectMessage[]>();

    for (const message of messages) {
      messagesByConversation.set(message.conversationId, [
        ...(messagesByConversation.get(message.conversationId) ?? []),
        message,
      ]);
    }

    return [...messagesByConversation.values()]
      .slice(-this.maxCachedConversations)
      .flatMap((conversationMessages) => conversationMessages.slice(-this.maxCachedMessagesPerConversation))
      .map(({ authorAvatarDataUrl: _authorAvatarDataUrl, ...message }) => message);
  }
}
