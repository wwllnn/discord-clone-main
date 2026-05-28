import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { ChatMessage, DirectMessage } from '../models/message.model';
import { apiBaseUrl } from './api-url';

@Injectable({ providedIn: 'root' })
export class ChatHubService {
  private readonly hubUrl = `${apiBaseUrl()}/hubs/chat`;
  private connection: signalR.HubConnection | null = null;
  private startPromise: Promise<void> | null = null;

  readonly channelMessage$ = new Subject<ChatMessage>();
  readonly directMessage$ = new Subject<DirectMessage>();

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

      this.startPromise = this.connection.start().catch(() => undefined);
    }
    return this.connection;
  }

  private async invoke(method: string, ...args: unknown[]) {
    this.ensureConnected();
    await this.startPromise;
    return this.connection!.invoke(method, ...args).catch(() => undefined);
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

  disconnect() {
    this.connection?.stop();
    this.connection = null;
    this.startPromise = null;
  }
}
