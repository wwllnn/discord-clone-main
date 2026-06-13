import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { seedServers } from '../data/seed-servers';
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
  private lastReconciledServerKey: string | null = null;

  readonly servers = this.serverState.asReadonly();
  readonly selectedServerId = signal(this.serverState()[0]?.id ?? 'gaming');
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

  reorderServers(draggedServerId: string, targetServerId: string, position: 'before' | 'after') {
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

      nextServers.splice(position === 'before' ? targetIndex : targetIndex + 1, 0, draggedServer);
      const orderedServers = nextServers.map((server, index) => ({
        ...server,
        sortOrder: index + 1,
      }));

      this.repository.saveServers(orderedServers);
      this.saveSortOrderToApi(orderedServers);
      return orderedServers;
    });
  }

  leaveServer(serverId: string) {
    const currentServers = this.servers();

    if (currentServers.length <= 1) {
      return this.selectedServer();
    }

    const leavingIndex = currentServers.findIndex((server) => server.id === serverId);

    if (leavingIndex === -1) {
      return this.selectedServer();
    }

    const remainingServers = currentServers
      .filter((server) => server.id !== serverId)
      .map((server, index) => ({
        ...server,
        sortOrder: index + 1,
      }));
    const nextSelectedServer = remainingServers[Math.min(leavingIndex, remainingServers.length - 1)];

    this.serverState.set(remainingServers);
    this.repository.saveServers(remainingServers);
    this.leaveServerInApi(serverId);
    this.saveSortOrderToApi(remainingServers);

    if (this.selectedServerId() === serverId) {
      this.selectedServerId.set(nextSelectedServer.id);
    }

    return nextSelectedServer;
  }

  joinServer(serverId: string, fallbackName: string, afterJoin?: (server: Server) => void) {
    const existingServer = this.servers().find((server) => server.id === serverId);

    if (existingServer) {
      this.selectedServerId.set(existingServer.id);
      afterJoin?.(existingServer);
      return;
    }

    this.http
      .post<Server>(`${this.apiBaseUrl}/api/servers/${serverId}/members/me`, {}, { withCredentials: true })
      .subscribe({
        next: (server) => {
          const nextServer: Server = {
            id: server.id,
            name: server.name || fallbackName,
            iconDataUrl: server.iconDataUrl,
            voiceChannels: server.voiceChannels,
            sortOrder: this.servers().length + 1,
          };

          this.serverState.update((servers) => {
            const joinedServers = [...servers, nextServer];
            this.repository.saveServers(joinedServers);
            return joinedServers;
          });
          this.selectedServerId.set(nextServer.id);
          this.saveSortOrderToApi(this.servers());
          afterJoin?.(nextServer);
        },
        error: () => undefined,
      });
  }

  reconcileLeftSeedServersWithApi() {
    const currentServerIds = new Set(this.servers().map((server) => server.id));
    const currentServerKey = [...currentServerIds].sort().join('|');

    if (this.lastReconciledServerKey === currentServerKey) {
      return;
    }

    this.lastReconciledServerKey = currentServerKey;

    for (const seedServer of seedServers) {
      if (!currentServerIds.has(seedServer.id)) {
        this.leaveServerInApi(seedServer.id);
      }
    }
  }

  private saveSortOrderToApi(servers: Server[]) {
    const serverIds = servers.map((server) => server.id);

    this.http
      .put(`${this.apiBaseUrl}/api/servers/sort-order`, { serverIds })
      .subscribe({
        error: () => undefined,
      });
  }

  private leaveServerInApi(serverId: string) {
    this.http
      .delete(`${this.apiBaseUrl}/api/servers/${serverId}/members/me`, { withCredentials: true })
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
