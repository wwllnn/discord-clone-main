import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthUser } from '../models/auth.model';
import { ChatMessage } from '../models/message.model';
import { ChannelMessageRepository } from '../repositories/channel-message.repository';
import { HttpClient, HttpParams } from '@angular/common/http';
import { apiBaseUrl } from './api-url';
import { ChatHubService } from './chat-hub';

@Injectable({
  providedIn: 'root',
})
export class Message {
  // This service owns messages that belong to server text channels.
  private readonly repository = inject(ChannelMessageRepository);
  private readonly messageState = signal<ChatMessage[]>(this.repository.loadMessages());
  private nextMessageId = this.nextId(this.messageState());

  readonly messages = this.messageState.asReadonly();

  private readonly http = inject(HttpClient);
  private readonly chatHub = inject(ChatHubService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly apiBaseUrl = apiBaseUrl();
  private readonly pageSize = 30;
  private readonly fullyLoadedThreadKeys = new Set<string>();
  private readonly loadingOlderThreadKeys = new Set<string>();
  private currentChannel: { serverId: string; channelName: string } | null = null;

  // Property-level subscription with automatic cleanup
  private subscription = this.chatHub.channelMessage$
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe((message) => {
      // Always upsert to ensure reaction updates propagate, even for messages we authored.
      this.upsertMessage(message);
    });

  messagesForChannel(serverId: string, channelName: string) {
    // Messages are scoped by both server and channel.
    return this.messages().filter((message) => {
      return message.serverId === serverId && message.channelName === channelName;
    });
  }

  addMessage(serverId: string, channelName: string, text: string, author: AuthUser) {
    // Trim and reject blank messages before saving.
    const trimmedText = text.trim();

    if (!trimmedText) {
      return false;
    }

    const message: ChatMessage = {
      id: this.nextMessageId,
      serverId,
      channelName,
      authorId: author.id,
      time: this.formatMessageTime(new Date()),
      text: trimmedText,
      authorAvatarDataUrl: author.avatarDataUrl,
    };

    this.nextMessageId += 1;
    this.saveMessageState([...this.messageState(), message]);
    this.http
      .post<ChatMessage>(
        `${this.apiBaseUrl}/api/servers/${serverId}/channels/${channelName}/messages`,
        { text: trimmedText },
        { withCredentials: true },
      )
      .subscribe({
        next: (savedMessage) => {
          this.replaceTemporaryMessage(message.id, savedMessage);
        },
        error: () => undefined,
      });
    return true;
  }

  deleteMessage(messageId: number) {
    this.saveMessageState(this.messageState().filter((message) => message.id !== messageId));
    this.http
      .delete(`${this.apiBaseUrl}/api/channel-messages/${messageId}`, { withCredentials: true })
      .subscribe({ error: () => undefined });
  }

  toggleReaction(messageId: number, emoji: string, _userId: string) {
    this.http
      .post<ChatMessage>(
        `${this.apiBaseUrl}/api/channel-messages/${messageId}/reactions/toggle`,
        { emoji },
        { withCredentials: true },
      )
      .subscribe({
        next: (message) => {
          this.upsertMessage(message);
        },
        error: () => undefined,
      });
  }

  searchMessages(serverId: string, query: string, channelName?: string | null, authorId?: string | null) {
    let params = new HttpParams()
      .set('query', query)
      .set('take', 50);

    if (channelName) {
      params = params.set('channelName', channelName);
    }

    if (authorId) {
      params = params.set('authorId', authorId);
    }

    return this.http.get<ChatMessage[]>(`${this.apiBaseUrl}/api/servers/${serverId}/messages/search`, {
      params,
      withCredentials: true,
    });
  }

  private nextId(messages: ChatMessage[]) {
    return Math.max(0, ...messages.map((message) => message.id)) + 1;
  }

  private formatMessageTime(date: Date) {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const year = String(date.getFullYear()).slice(-2);
    const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return `${month}/${day}/${year} at ${time}`;
  }

  loadMessagesFromApi(serverId: string, channelName: string, afterLoad?: () => void) {
    const threadKey = this.threadKey(serverId, channelName);
    const url = `${this.apiBaseUrl}/api/servers/${serverId}/channels/${channelName}/messages?take=${this.pageSize}`;

    if (this.currentChannel) {
      this.chatHub.leaveChannel(this.currentChannel.serverId, this.currentChannel.channelName);
    }
    this.currentChannel = { serverId, channelName };
    this.chatHub.joinChannel(serverId, channelName);

    // A refreshed app may have a larger local cache, so show only the latest page while the API loads.
    this.replaceChannelMessages(serverId, channelName, this.latestCachedMessages(serverId, channelName), false);

    this.http.get<ChatMessage[]>(url, { withCredentials: true }).subscribe({
      next: (messages) => {
        this.replaceChannelMessages(serverId, channelName, messages);
        this.nextMessageId = this.nextId(this.messageState());
        this.updateFullyLoadedState(threadKey, messages.length);
        afterLoad?.();
      },
      error: () => afterLoad?.(),
    });
  }

  loadOlderMessagesFromApi(serverId: string, channelName: string, afterLoad?: (loadedCount: number) => void) {
    const threadKey = this.threadKey(serverId, channelName);

    if (this.fullyLoadedThreadKeys.has(threadKey) || this.loadingOlderThreadKeys.has(threadKey)) {
      return false;
    }

    const currentMessages = this.messagesForChannel(serverId, channelName);
    const beforeId = Math.min(...currentMessages.map((message) => message.id));

    if (!Number.isFinite(beforeId)) {
      return false;
    }

    this.loadingOlderThreadKeys.add(threadKey);
    const url = `${this.apiBaseUrl}/api/servers/${serverId}/channels/${channelName}/messages?beforeId=${beforeId}&take=${this.pageSize}`;

    this.http.get<ChatMessage[]>(url, { withCredentials: true }).subscribe({
      next: (olderMessages) => {
        this.mergeMessages(olderMessages);
        this.updateFullyLoadedState(threadKey, olderMessages.length);
        afterLoad?.(olderMessages.length);
      },
      error: () => afterLoad?.(0),
      complete: () => {
        this.loadingOlderThreadKeys.delete(threadKey);
      },
    });
    return true;
  }

  private replaceTemporaryMessage(temporaryMessageId: number, savedMessage: ChatMessage) {
    const seen = new Set<number>();
    this.saveMessageState(
      this.messageState()
        .map((message) => (message.id === temporaryMessageId ? savedMessage : message))
        .filter((message) => {
          if (seen.has(message.id)) return false;
          seen.add(message.id);
          return true;
        }),
    );
    this.nextMessageId = this.nextId(this.messageState());
  }

  private upsertMessage(updatedMessage: ChatMessage) {
    const messages = this.messageState();
    const messageExists = messages.some((message) => message.id === updatedMessage.id);
    const nextMessages = messageExists
      ? messages.map((message) => message.id === updatedMessage.id ? updatedMessage : message)
      : [...messages, updatedMessage];

    this.saveMessageState(nextMessages);
    this.nextMessageId = this.nextId(nextMessages);
  }

  private mergeMessages(incomingMessages: ChatMessage[]) {
    if (incomingMessages.length === 0) {
      return;
    }

    const messageById = new Map(this.messageState().map((message) => [message.id, message]));

    for (const message of incomingMessages) {
      messageById.set(message.id, message);
    }

    this.saveMessageState([...messageById.values()].sort((left, right) => left.id - right.id));
  }

  private latestCachedMessages(serverId: string, channelName: string) {
    return this.messagesForChannel(serverId, channelName).slice(-this.pageSize);
  }

  private replaceChannelMessages(serverId: string, channelName: string, messages: ChatMessage[], shouldSave = true) {
    const otherMessages = this.messageState().filter((message) => {
      return message.serverId !== serverId || message.channelName !== channelName;
    });

    const nextMessages = [...otherMessages, ...messages];
    this.messageState.set(nextMessages);

    if (shouldSave) {
      this.repository.saveMessages(nextMessages);
    }
  }

  private saveMessageState(messages: ChatMessage[]) {
    this.messageState.set(messages);
    this.repository.saveMessages(messages);
  }

  private threadKey(serverId: string, channelName: string) {
    return `${serverId}:${channelName}`;
  }

  private updateFullyLoadedState(threadKey: string, loadedCount: number) {
    if (loadedCount < this.pageSize) {
      this.fullyLoadedThreadKeys.add(threadKey);
      return;
    }

    this.fullyLoadedThreadKeys.delete(threadKey);
  }
}
