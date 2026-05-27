import { Injectable } from '@angular/core';
import { seedChannels } from '../data/seed-channels';
import { ChannelItem } from '../models/channel.model';
import { loadFromLocalStorage, saveToLocalStorage } from './local-storage';

@Injectable({
  providedIn: 'root',
})
export class ChannelRepository {
  // Channels are persisted so template-created servers survive refresh.
  private readonly storageKey = 'discord-clone.channels.v2';

  loadChannels() {
    return loadFromLocalStorage<ChannelItem[]>(this.storageKey, seedChannels);
  }

  saveChannels(channels: ChannelItem[]) {
    saveToLocalStorage(this.storageKey, channels);
  }
}
