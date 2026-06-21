import { computed, Injectable, inject } from '@angular/core';
import { ChannelCategoryKind } from '../models/channel-category.model';
import { Channel } from './channel';
import { ChannelCategory } from './channel-category';
import { ServerService } from './server';
import { VoiceState } from './voice-state';

@Injectable({
  providedIn: 'root',
})
export class ChannelViewState {
  private readonly channelService = inject(Channel);
  private readonly channelCategoryService = inject(ChannelCategory);
  private readonly serverService = inject(ServerService);
  private readonly voiceState = inject(VoiceState);

  readonly categories = computed(() => {
    return this.channelCategoryService.categoriesForServer(this.selectedServerId());
  });
  readonly channels = computed(() => {
    return this.channelService.channelsForServer(this.selectedServerId());
  });
  readonly selectedChannelName = computed(() => {
    return this.channelService.selectedChannelName(this.selectedServerId());
  });
  readonly selectedChannel = computed(() => {
    return this.channelService.selectedChannel(this.selectedServerId());
  });
  readonly mobileChannels = computed(() => [
    this.selectedChannel(),
    ...this.channels().filter((channel) => channel.name !== this.selectedChannelName()),
  ]);
  readonly informationChannels = computed(() => {
    const category = this.channelCategoryForKind('information');

    if (category) {
      return this.channels().filter((channel) => channel.categoryId === category.id);
    }

    if (this.channelCategoryService.categoriesLoadedForServer(this.selectedServerId())) {
      return [];
    }

    return this.channels().filter((channel) => ['welcome-and-rules', 'notes-resources'].includes(channel.name));
  });
  readonly textChannels = computed(() => {
    const textCategory = this.channelCategoryForKind('text');
    const informationCategory = this.channelCategoryForKind('information');

    if (textCategory) {
      return this.channels().filter((channel) => {
        return channel.categoryId === textCategory.id || (channel.categoryId == null && channel.serverId === this.selectedServerId());
      });
    }

    if (this.channelCategoryService.categoriesLoadedForServer(this.selectedServerId())) {
      return this.channels().filter((channel) => channel.categoryId !== informationCategory?.id);
    }

    const informationChannelNames = new Set(this.informationChannels().map((channel) => channel.name));
    return this.channels().filter((channel) => !informationChannelNames.has(channel.name));
  });
  readonly voiceChannels = computed(() => {
    return this.serverService.selectedServer().voiceChannels ?? ['Lounge'];
  });
  readonly connectedVoiceChannel = computed(() => {
    return this.voiceState.connectedChannelFor(this.selectedServerId());
  });
  readonly voiceConnected = this.voiceState.voiceConnected;
  readonly voiceConnectionLabel = computed(() => {
    return this.voiceState.connectionLabel(this.serverService.servers());
  });

  channelCategoryForKind(categoryKind: ChannelCategoryKind) {
    return this.channelCategoryService.categoryForKind(this.selectedServerId(), categoryKind);
  }

  private selectedServerId() {
    return this.serverService.selectedServerId();
  }
}
