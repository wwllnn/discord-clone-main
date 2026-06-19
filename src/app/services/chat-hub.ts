import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { FriendItem, FriendRequestItem } from '../models/friend-request.model';
import { ChatMessage, DirectMessage } from '../models/message.model';
import { apiBaseUrl } from './api-url';

export type VoiceParticipant = {
  id: string;
  name: string;
  avatarDataUrl?: string | null;
};

export type VoiceOccupantsUpdate = {
  serverId: string;
  channelName: string;
  participants: VoiceParticipant[];
};

@Injectable({ providedIn: 'root' })
export class ChatHubService {
  private readonly hubUrl = `${apiBaseUrl()}/hubs/chat`;
  private connection: signalR.HubConnection | null = null;
  private startPromise: Promise<void> | null = null;

  readonly channelMessage$ = new Subject<ChatMessage>();
  readonly directMessage$ = new Subject<DirectMessage>();
  readonly voiceOccupants$ = new Subject<VoiceOccupantsUpdate>();
  readonly onlineUsers$ = new Subject<string[]>();
  readonly friendRequest$ = new Subject<FriendRequestItem>();
  readonly friendRequestAccepted$ = new Subject<FriendItem>();
  readonly friendRequestDeclined$ = new Subject<number>();
  readonly friendRemoved$ = new Subject<string>();
  readonly serverMembersChanged$ = new Subject<string>();
  readonly serverChannelsChanged$ = new Subject<string>();
  readonly serverEventsChanged$ = new Subject<string>();

  private ensureConnected(): signalR.HubConnection {
    if (!this.connection) {
      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(this.hubUrl, { withCredentials: true })
        .withAutomaticReconnect()
        .build();

      this.connection.on('ReceiveChannelMessage', (message: ChatMessage) => {
        this.channelMessage$.next(message);
      });

      this.connection.on('ReceiveDirectMessage', (message: DirectMessage) => {
        this.directMessage$.next(message);
      });

      this.connection.on('ReceiveVoiceOccupants', (serverId: string, channelName: string, participants: VoiceParticipant[]) => {
        this.voiceOccupants$.next({ serverId, channelName, participants });
      });

      this.connection.on('ReceiveOnlineUsers', (userIds: string[]) => {
        this.onlineUsers$.next(userIds);
      });

      this.connection.on('ReceiveFriendRequest', (request: FriendRequestItem) => {
        this.friendRequest$.next(request);
      });

      this.connection.on('FriendRequestAccepted', (friend: FriendItem) => {
        this.friendRequestAccepted$.next(friend);
      });

      this.connection.on('FriendRequestDeclined', (requestId: number) => {
        this.friendRequestDeclined$.next(requestId);
      });

      this.connection.on('FriendRemoved', (friendId: string) => {
        this.friendRemoved$.next(friendId);
      });

      this.connection.on('ServerMembersChanged', (serverId: string) => {
        this.serverMembersChanged$.next(serverId);
      });

      this.connection.on('ServerChannelsChanged', (serverId: string) => {
        this.serverChannelsChanged$.next(serverId);
      });

      this.connection.on('ServerEventsChanged', (serverId: string) => {
        this.serverEventsChanged$.next(serverId);
      });

      this.connection.onreconnected(() => {
        void this.requestOnlineUsers();
      });

      this.startPromise = this.connection.start().catch(() => undefined);
    }
    return this.connection;
  }

  connect() {
    this.ensureConnected();
    void this.startPromise?.then(() => this.requestOnlineUsers());
  }

  private async invoke(method: string, ...args: unknown[]) {
    this.ensureConnected();
    await this.startPromise;
    return this.connection!.invoke(method, ...args).catch(() => undefined);
  }

  private requestOnlineUsers() {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      return Promise.resolve();
    }

    return this.connection
      .invoke<string[]>('GetOnlineUserIds')
      .then((userIds) => this.onlineUsers$.next(userIds))
      .catch(() => undefined);
  }

  joinChannel(serverId: string, channelName: string) {
    void this.invoke('JoinChannel', serverId, channelName);
  }

  leaveChannel(serverId: string, channelName: string) {
    void this.invoke('LeaveChannel', serverId, channelName);
  }

  joinConversation(conversationId: number) {
    void this.invoke('JoinConversation', conversationId);
  }

  leaveConversation(conversationId: number) {
    void this.invoke('LeaveConversation', conversationId);
  }

  joinVoiceChannel(serverId: string, channelName: string) {
    void this.invoke('JoinVoiceChannel', serverId, channelName);
  }

  leaveVoiceChannel(serverId: string, channelName: string) {
    void this.invoke('LeaveVoiceChannel', serverId, channelName);
  }

  disconnect() {
    this.connection?.stop();
    this.connection = null;
    this.startPromise = null;
  }
}
