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

  loadMessages() {
    return loadFromLocalStorage<ChatMessage[]>(this.storageKey, seedChannelMessages);
  }

  saveMessages(messages: ChatMessage[]) {
    saveToLocalStorage(this.storageKey, messages);
  }
}
