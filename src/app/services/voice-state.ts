import { computed, Injectable, signal } from '@angular/core';
import { AuthUser } from '../models/auth.model';
import { Server } from '../models/server.model';
import { ChatHubService, VoiceParticipant } from './chat-hub';

type VoiceConnection = {
  serverId: string;
  channelName: string;
};

type VoiceOccupants = Record<string, VoiceParticipant[]>;

@Injectable({ providedIn: 'root' })
export class VoiceState {
  readonly connectedVoice = signal<VoiceConnection | null>(null);
  readonly voiceOccupants = signal<VoiceOccupants>({});
  readonly voiceConnected = computed(() => this.connectedVoice() !== null);

  constructor(private readonly chatHub: ChatHubService) {
    this.chatHub.voiceOccupants$.subscribe(({ serverId, channelName, participants }) => {
      this.setVoiceOccupants(serverId, channelName, participants);
    });
  }

  connectedChannelFor(serverId: string) {
    const voice = this.connectedVoice();
    return voice?.serverId === serverId ? voice.channelName : null;
  }

  connectionLabel(servers: Server[]) {
    const voice = this.connectedVoice();

    if (!voice) {
      return '';
    }

    const server = servers.find((item) => item.id === voice.serverId);
    return `${voice.channelName} / ${server?.name ?? 'voice'}`;
  }

  participantsFor(serverId: string, channelName: string) {
    return this.voiceOccupants()[this.voiceOccupantKey(serverId, channelName)] ?? [];
  }

  hasParticipants(serverId: string, channelName: string) {
    return this.participantsFor(serverId, channelName).length > 0;
  }

  join(serverId: string, channelName: string, currentUser: AuthUser | null) {
    this.connectedVoice.set({ serverId, channelName });
    this.addCurrentUserToVoiceChannel(serverId, channelName, currentUser);
    this.chatHub.joinVoiceChannel(serverId, channelName);
  }

  leave(currentUser: AuthUser | null) {
    const voice = this.connectedVoice();

    if (voice) {
      this.removeCurrentUserFromVoiceChannel(voice.serverId, voice.channelName, currentUser);
      this.chatHub.leaveVoiceChannel(voice.serverId, voice.channelName);
    }

    this.connectedVoice.set(null);
  }

  disconnect() {
    const voice = this.connectedVoice();

    if (voice) {
      this.chatHub.leaveVoiceChannel(voice.serverId, voice.channelName);
    }

    this.connectedVoice.set(null);
    this.voiceOccupants.set({});
  }

  private voiceOccupantKey(serverId: string, channelName: string) {
    return `${serverId}::${channelName}`;
  }

  private addCurrentUserToVoiceChannel(serverId: string, channelName: string, currentUser: AuthUser | null) {
    if (!currentUser) {
      return;
    }

    const selectedKey = this.voiceOccupantKey(serverId, channelName);

    this.voiceOccupants.update((occupants) => {
      const nextOccupants: VoiceOccupants = {};

      for (const [key, ids] of Object.entries(occupants)) {
        const remainingIds = ids.filter((participant) => participant.id !== currentUser.id);

        if (remainingIds.length > 0) {
          nextOccupants[key] = remainingIds;
        }
      }

      nextOccupants[selectedKey] = [
        ...(nextOccupants[selectedKey] ?? []),
        {
          id: currentUser.id,
          name: currentUser.name,
          avatarDataUrl: currentUser.avatarDataUrl,
        },
      ];
      return nextOccupants;
    });
  }

  private setVoiceOccupants(serverId: string, channelName: string, participants: VoiceParticipant[]) {
    const key = this.voiceOccupantKey(serverId, channelName);

    this.voiceOccupants.update((occupants) => {
      const { [key]: _removedChannel, ...nextOccupants } = occupants;

      if (participants.length > 0) {
        nextOccupants[key] = participants;
      }

      return nextOccupants;
    });
  }

  private removeCurrentUserFromVoiceChannel(serverId: string, channelName: string, currentUser: AuthUser | null) {
    if (!currentUser) {
      return;
    }

    const key = this.voiceOccupantKey(serverId, channelName);

    this.voiceOccupants.update((occupants) => {
      const remainingIds = (occupants[key] ?? []).filter((participant) => participant.id !== currentUser.id);
      const { [key]: _removedChannel, ...nextOccupants } = occupants;

      if (remainingIds.length > 0) {
        nextOccupants[key] = remainingIds;
      }

      return nextOccupants;
    });
  }
}
