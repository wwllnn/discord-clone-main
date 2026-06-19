import { Injectable } from '@angular/core';
import { seedChannelMessages } from '../data/seed-messages';
import { ChatMessage } from '../models/message.model';
import { loadFromLocalStorage, saveToLocalStorage } from './local-storage';

@Injectable({
  providedIn: 'root',
})
export class ChannelMessageRepository {
  // Repositories are the only files that know the localStorage key.
  private readonly storageKey = 'discord-clone.channel-messages.v3';
  private readonly maxCachedThreads = 20;
  private readonly maxCachedMessagesPerThread = 15;

  loadMessages() {
    return loadFromLocalStorage<ChatMessage[]>(this.storageKey, seedChannelMessages);
  }

  saveMessages(messages: ChatMessage[]) {
    saveToLocalStorage(this.storageKey, this.compactMessagesForCache(messages));
  }

  private compactMessagesForCache(messages: ChatMessage[]) {
    const messagesByThread = new Map<string, ChatMessage[]>();

    for (const message of messages) {
      const threadKey = `${message.serverId}:${message.channelName}`;
      messagesByThread.set(threadKey, [...(messagesByThread.get(threadKey) ?? []), message]);
    }

    return [...messagesByThread.values()]
      .slice(-this.maxCachedThreads)
      .flatMap((threadMessages) => threadMessages.slice(-this.maxCachedMessagesPerThread))
      .map(({ authorAvatarDataUrl: _authorAvatarDataUrl, ...message }) => message);
  }
}
