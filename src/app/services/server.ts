import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Server } from '../models/server.model';
import { ServerRepository } from '../repositories/server.repository';
import { apiBaseUrl } from './api-url';

@Injectable({
  providedIn: 'root',
})
export class ServerService {
  // This service owns the server list and selected server.
  private readonly repository = inject(ServerRepository);
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = apiBaseUrl();
  private readonly serverState = signal<Server[]>(this.repository.loadServers());

  readonly servers = this.serverState.asReadonly();
  readonly selectedServerId = signal('gaming');
  readonly selectedServer = computed(() => {
    // computed keeps selectedServer in sync with selectedServerId.
    return this.servers().find((server) => server.id === this.selectedServerId()) ?? this.servers()[0];
  });

  selectServer(serverId: string) {
    if (this.servers().some((server) => server.id === serverId)) {
      this.selectedServerId.set(serverId);
    }
  }

  addServer(name: string, iconDataUrl?: string, voiceChannels?: string[]) {
    // Clean input and create a server object that matches our model.
    const trimmedName = name.trim() || 'new server';
    const server: Server = {
      id: this.uniqueServerId(trimmedName),
      name: trimmedName,
      iconDataUrl,
      voiceChannels,
      sortOrder: this.servers().length + 1,
    };

    this.serverState.update((servers) => {
      // Save the new server list so it stays after refresh.
      const nextServers = [...servers, server];
      this.repository.saveServers(nextServers);
      return nextServers;
    });

    this.selectedServerId.set(server.id);
    return server;
  }

  reorderServers(draggedServerId: string, targetServerId: string) {
    if (draggedServerId === targetServerId) {
      return;
    }

    this.serverState.update((servers) => {
      const draggedServer = servers.find((server) => server.id === draggedServerId);

      if (!draggedServer) {
        return servers;
      }

      const nextServers = servers.filter((server) => server.id !== draggedServerId);
      const targetIndex = nextServers.findIndex((server) => server.id === targetServerId);

      if (targetIndex === -1) {
        return servers;
      }

      nextServers.splice(targetIndex + 1, 0, draggedServer);
      const orderedServers = nextServers.map((server, index) => ({
        ...server,
        sortOrder: index + 1,
      }));

      this.repository.saveServers(orderedServers);
      this.saveSortOrderToApi(orderedServers);
      return orderedServers;
    });
  }

  private saveSortOrderToApi(servers: Server[]) {
    const serverIds = servers.map((server) => server.id);

    this.http
      .put(`${this.apiBaseUrl}/api/servers/sort-order`, { serverIds })
      .subscribe({
        error: () => undefined,
      });
  }

  private uniqueServerId(name: string) {
    // Build URL-friendly ids and add a number if the id already exists.
    const baseId = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'server';
    const usedIds = new Set(this.servers().map((server) => server.id));

    if (!usedIds.has(baseId)) {
      return baseId;
    }

    let suffix = 2;
    let candidate = `${baseId}-${suffix}`;

    while (usedIds.has(candidate)) {
      suffix += 1;
      candidate = `${baseId}-${suffix}`;
    }

    return candidate;
  }
}
