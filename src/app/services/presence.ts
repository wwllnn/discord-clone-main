import { Injectable, signal } from '@angular/core';
import { ChatHubService } from './chat-hub';

@Injectable({ providedIn: 'root' })
export class Presence {
  readonly onlineUserIds = signal<Set<string>>(new Set());

  constructor(private readonly chatHub: ChatHubService) {
    this.chatHub.onlineUsers$.subscribe((userIds) => {
      this.onlineUserIds.set(new Set(userIds));
    });
  }

  connect() {
    this.chatHub.connect();
  }

  disconnect() {
    this.chatHub.disconnect();
    this.onlineUserIds.set(new Set());
  }
}
