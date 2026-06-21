import { Injectable, inject } from '@angular/core';
import { serverTemplates, ServerTemplateId } from '../data/server-templates';
import { Channel } from './channel';
import { AppNavigation } from './app-navigation';
import { Auth } from './auth';
import { DirectMessageSelection } from './direct-message-selection';
import { Member } from './member';
import { ServerService } from './server';
import { VoiceState } from './voice-state';

export type ServerCreateRequest = {
  name: string;
  iconDataUrl: string | null;
  templateId: ServerTemplateId;
};

export type ServerUpdateRequest = {
  name: string;
  iconDataUrl: string | null;
};

export type ServerInviteJoinRequest = {
  serverId: string;
  serverName: string;
};

@Injectable({
  providedIn: 'root',
})
export class ServerActions {
  private readonly appNavigation = inject(AppNavigation);
  private readonly authService = inject(Auth);
  private readonly channelService = inject(Channel);
  private readonly directMessageSelection = inject(DirectMessageSelection);
  private readonly memberService = inject(Member);
  private readonly serverService = inject(ServerService);
  private readonly voiceState = inject(VoiceState);

  selectServer(serverId: string) {
    this.serverService.selectServer(serverId);
    this.appNavigation.openServer(serverId, this.channelService.selectedChannelName(serverId));
  }

  reorderServers(draggedServerId: string, targetServerId: string, position: 'before' | 'after') {
    this.serverService.reorderServers(draggedServerId, targetServerId, position);
  }

  leaveSelectedServer() {
    const leavingServerId = this.serverService.selectedServerId();
    const connectedVoice = this.voiceState.connectedVoice();
    const currentUser = this.authService.currentUser();

    if (connectedVoice?.serverId === leavingServerId) {
      this.voiceState.leave(currentUser);
    }

    if (currentUser) {
      this.memberService.removeMemberFromServer(leavingServerId, currentUser.id);
    }

    const nextServer = this.serverService.leaveServer(leavingServerId);
    const nextChannelName = this.channelService.selectedChannelName(nextServer.id);

    this.directMessageSelection.clearSelectionOnly();
    this.channelService.selectChannel(nextServer.id, nextChannelName);
    this.appNavigation.openServer(nextServer.id, nextChannelName);
  }

  createServer(request: ServerCreateRequest, afterCreate?: () => void) {
    const template = serverTemplates[request.templateId];
    const server = this.serverService.addServer(
      request.name,
      request.iconDataUrl ?? undefined,
      template.voiceChannels,
    );

    this.channelService.addDefaultChannelsForServer(
      server.id,
      server.name,
      template.textChannels,
    );
    this.appNavigation.resetToServer();
    afterCreate?.();
  }

  updateServer(serverId: string, request: ServerUpdateRequest, afterUpdate?: () => void) {
    this.serverService.updateServer(
      serverId,
      request.name,
      request.iconDataUrl,
      afterUpdate,
    );
  }

  joinServerFromInvite(invite: ServerInviteJoinRequest, afterJoin?: () => void) {
    this.serverService.joinServer(invite.serverId, invite.serverName, (server) => {
      this.directMessageSelection.clearSelectionOnly();
      this.channelService.selectChannel(server.id, this.channelService.selectedChannelName(server.id));
      this.appNavigation.openServer(server.id, this.channelService.selectedChannelName(server.id));
      this.memberService.loadMembersForServer(server.id);
      afterJoin?.();
    });
  }
}
