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

  loadMessages() {
    return loadFromLocalStorage<DirectMessage[]>(this.storageKey, seedDirectMessages);
  }

  saveMessages(messages: DirectMessage[]) {
    saveToLocalStorage(this.storageKey, messages);
  }
}
