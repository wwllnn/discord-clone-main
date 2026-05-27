import { Injectable, inject, signal } from '@angular/core';
import { ChannelItem } from '../models/channel.model';
import { ChannelRepository } from '../repositories/channel.repository';

@Injectable({
  providedIn: 'root',
})
export class Channel {
  // This service owns channel lists and selected channel state.
  private readonly repository = inject(ChannelRepository);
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

    return (channels.find((channel) => channel.name === selectedName) ?? channels[0] ?? this.channels()[0]) as ChannelItem;
  }

  selectChannel(serverId: string, channelName: string) {
    // Only select channels that really exist for that server.
    if (this.channels().some((channel) => channel.serverId === serverId && channel.name === channelName)) {
      this.selectedChannelByServer.update((selectedChannels) => ({
        ...selectedChannels,
        [serverId]: channelName,
      }));
    }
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
}
