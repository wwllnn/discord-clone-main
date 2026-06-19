import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChannelItem } from '../models/channel.model';
import { ChannelRepository } from '../repositories/channel.repository';
import { apiBaseUrl } from './api-url';
import { ChatHubService } from './chat-hub';

type ApiTextChannel = {
  serverId: string;
  name: string;
  description: string;
  categoryId?: number | null;
};

@Injectable({
  providedIn: 'root',
})
export class Channel {
  // This service owns channel lists and selected channel state.
  private readonly repository = inject(ChannelRepository);
  private readonly http = inject(HttpClient);
  private readonly chatHub = inject(ChatHubService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly apiBaseUrl = apiBaseUrl();
  private readonly channelState = signal<ChannelItem[]>(this.repository.loadChannels());

  // asReadonly lets other code read channels without directly changing them.
  readonly channels = this.channelState.asReadonly();
  readonly selectedChannelByServer = signal<Record<string, string>>({
    gaming: 'general',
    friends: 'general',
    'study-group': 'general',
    'school-club': 'general',
    'artists-creators': 'general',
    'local-community': 'general',
  });

  constructor() {
    this.chatHub.serverChannelsChanged$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((serverId) => {
        this.loadChannelsForServer(serverId);
      });
  }

  channelsForServer(serverId: string) {
    return this.channels().filter((channel) => channel.serverId === serverId);
  }

  selectedChannelName(serverId: string) {
    // Fall back to the first channel if this server has no saved selection yet.
    return this.selectedChannelByServer()[serverId] ?? this.channelsForServer(serverId)[0]?.name ?? '';
  }

  selectedChannel(serverId: string) {
    const channels = this.channelsForServer(serverId);
    const selectedName = this.selectedChannelName(serverId);

    return channels.find((channel) => channel.name === selectedName) ??
      channels[0] ??
      {
        serverId,
        name: selectedName || 'general',
        description: 'Messages will appear here when this channel finishes loading.',
        categoryId: null,
      };
  }

  selectChannel(serverId: string, channelName: string) {
    this.selectedChannelByServer.update((selectedChannels) => ({
      ...selectedChannels,
      [serverId]: channelName,
    }));
  }

  addDefaultChannelsForServer(serverId: string, serverLabel: string, channelNames = ['general']) {
    // Avoid creating duplicate channels when local storage already has this server.
    if (this.channels().some((channel) => channel.serverId === serverId)) {
      this.selectChannel(serverId, 'general');
      return;
    }

    const newChannels: ChannelItem[] = channelNames.map((name) => ({
      serverId,
      name,
      description: this.channelDescription(serverLabel, name),
    }));

    this.channelState.update((channels) => {
      // Updating the signal also updates any computed/template that reads it.
      const nextChannels = [...channels, ...newChannels];
      this.repository.saveChannels(nextChannels);
      return nextChannels;
    });

    this.selectedChannelByServer.update((selectedChannels) => ({
      ...selectedChannels,
      [serverId]: channelNames.includes('general') ? 'general' : channelNames[0] ?? '',
    }));
  }

  addTextChannel(serverId: string, serverLabel: string, channelName: string, afterCreate?: () => void) {
    const name = this.normalizeChannelName(channelName);

    if (!name || this.channels().some((channel) => channel.serverId === serverId && channel.name === name)) {
      return;
    }

    const description = this.channelDescription(serverLabel, name);

    this.http
      .post<ApiTextChannel>(
        `${this.apiBaseUrl}/api/servers/${serverId}/channels`,
        { name, description, categoryId: undefined },
        { withCredentials: true },
      )
      .subscribe({
        next: (channel) => {
          this.upsertChannels(serverId, [channel]);
          this.selectChannel(serverId, channel.name);
          afterCreate?.();
        },
        error: () => undefined,
      });
  }

  addTextChannelToCategory(
    serverId: string,
    serverLabel: string,
    channelName: string,
    categoryId: number | null | undefined,
    afterCreate?: () => void,
  ) {
    const name = this.normalizeChannelName(channelName);

    if (!name || this.channels().some((channel) => channel.serverId === serverId && channel.name === name)) {
      return;
    }

    const description = this.channelDescription(serverLabel, name);

    this.http
      .post<ApiTextChannel>(
        `${this.apiBaseUrl}/api/servers/${serverId}/channels`,
        { name, description, categoryId: categoryId ?? null },
        { withCredentials: true },
      )
      .subscribe({
        next: (channel) => {
          this.upsertChannels(serverId, [channel]);
          this.selectChannel(serverId, channel.name);
          afterCreate?.();
        },
        error: () => undefined,
      });
  }

  renameTextChannel(serverId: string, oldName: string, newName: string, serverLabel: string, afterRename?: () => void) {
    const nextName = this.normalizeChannelName(newName);
    const previousName = this.normalizeChannelName(oldName);

    if (!nextName || !previousName) {
      return;
    }

    if (
      nextName !== previousName &&
      this.channels().some((channel) => channel.serverId === serverId && channel.name === nextName)
    ) {
      return;
    }

    const description = this.channelDescription(serverLabel, nextName);

    this.http
      .put<ApiTextChannel>(
        `${this.apiBaseUrl}/api/servers/${serverId}/channels/${encodeURIComponent(previousName)}`,
        { name: nextName, description },
        { withCredentials: true },
      )
      .subscribe({
        next: (channel) => {
          this.channelState.update((channels) => {
            const nextChannels = channels.map((currentChannel) =>
              currentChannel.serverId === serverId && currentChannel.name === previousName
                ? {
                    serverId: channel.serverId,
                    name: channel.name,
                    description: channel.description,
                    categoryId: channel.categoryId ?? null,
                  }
                : currentChannel,
            );
            this.repository.saveChannels(nextChannels);
            return nextChannels;
          });

          if (this.selectedChannelName(serverId) === previousName) {
            this.selectChannel(serverId, channel.name);
          }

          afterRename?.();
        },
        error: () => undefined,
      });
  }

  loadChannelsForServer(serverId: string) {
    this.http
      .get<ApiTextChannel[]>(`${this.apiBaseUrl}/api/servers/${serverId}/channels`, { withCredentials: true })
      .subscribe({
        next: (channels) => {
          if (channels.length === 0) {
            return;
          }

          this.upsertChannels(serverId, channels);
        },
        error: () => undefined,
      });
  }

  private upsertChannels(serverId: string, channels: ApiTextChannel[]) {
    this.channelState.update((currentChannels) => {
      const otherChannels = currentChannels.filter((channel) => channel.serverId !== serverId);
      const nextChannels = [
        ...otherChannels,
        ...channels.map((channel) => ({
          serverId: channel.serverId,
          name: channel.name,
          description: channel.description,
          categoryId: channel.categoryId ?? null,
        })),
      ];
      this.repository.saveChannels(nextChannels);
      return nextChannels;
    });
  }

  private channelDescription(serverLabel: string, channelName: string) {
    // Friendly channel descriptions make newly-created template servers feel real.
    const descriptions: Record<string, string> = {
      general: `Main conversation for ${serverLabel}.`,
      'welcome-and-rules': `Start here for ${serverLabel} guidelines and notes.`,
      announcements: `Updates and important news for ${serverLabel}.`,
      'clips-and-highlights': `Share clips, highlights, and memorable moments from ${serverLabel}.`,
      games: `Plan games and casual hangouts for ${serverLabel}.`,
      music: `Share tracks, playlists, and listening sessions in ${serverLabel}.`,
      'meeting-plans': `Coordinate meetings, agendas, and follow-ups for ${serverLabel}.`,
      'off-topic': `Casual conversation for ${serverLabel}.`,
      'notes-resources': `Notes, links, and useful resources for ${serverLabel}.`,
      'homework-help': `Ask questions and help each other with homework in ${serverLabel}.`,
      'session-planning': `Plan study sessions and working blocks for ${serverLabel}.`,
      events: `Upcoming events and activities for ${serverLabel}.`,
      'ideas-and-feedback': `Share ideas and feedback for ${serverLabel}.`,
      resources: `Local resources, links, and recommendations for ${serverLabel}.`,
    };

    return descriptions[channelName] ?? `${this.titleFromChannelName(channelName)} conversation for ${serverLabel}.`;
  }

  private titleFromChannelName(channelName: string) {
    return channelName
      .split('-')
      .filter(Boolean)
      .map((word) => word[0]?.toUpperCase() + word.slice(1))
      .join(' ');
  }

  private normalizeChannelName(name: string) {
    return name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
}
