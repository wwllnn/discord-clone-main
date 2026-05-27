import { Injectable } from '@angular/core';
import { seedServers } from '../data/seed-servers';
import { Server } from '../models/server.model';
import { loadFromLocalStorage, saveToLocalStorage } from './local-storage';

type LegacyServer = Partial<Server> & {
  label?: string;
  initials?: string;
};

@Injectable({
  providedIn: 'root',
})
export class ServerRepository {
  // Servers use their own key so they can be saved independently.
  private readonly storageKey = 'discord-clone.servers.v2';

  loadServers() {
    const servers = loadFromLocalStorage<LegacyServer[]>(this.storageKey, seedServers);

    return servers
      .map((server, index) => this.normalizeServer(server, index))
      .sort((first, second) => first.sortOrder - second.sortOrder);
  }

  saveServers(servers: Server[]) {
    saveToLocalStorage(this.storageKey, servers);
  }

  private normalizeServer(server: LegacyServer, index: number): Server {
    return {
      id: server.id ?? `server-${index + 1}`,
      name: server.name ?? server.label ?? 'server',
      iconDataUrl: server.iconDataUrl,
      voiceChannels: server.voiceChannels,
      sortOrder: server.sortOrder ?? index + 1,
    };
  }
}
