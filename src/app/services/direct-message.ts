import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { AuthUser } from '../models/auth.model';
import { DirectConversationMessages, DirectConversationSummary, DirectMessage } from '../models/message.model';
import { DirectMessageRepository } from '../repositories/direct-message.repository';
import { apiBaseUrl } from './api-url';
import { ChatHubService } from './chat-hub';
import { Auth } from './auth';
import { Member } from './member';

@Injectable({
  providedIn: 'root',
})
export class DirectMessageService {
  // Direct messages are separate from server/channel messages.
  private readonly repository = inject(DirectMessageRepository);
  private readonly http = inject(HttpClient);
  private readonly chatHub = inject(ChatHubService);
  private readonly auth = inject(Auth);
  private readonly memberService = inject(Member);
  private readonly destroyRef = inject(DestroyRef);
  private readonly messageState = signal<DirectMessage[]>(this.repository.loadMessages());
  private readonly conversationIdByUserId = signal<Record<string, number>>({});
  private readonly latestMessageIdByUserId = signal<Record<string, number>>({});
  private readonly unreadCountByUserId = signal<Record<string, number>>({});
  private readonly latestUnreadUserId = signal<string | null>(null);
  private nextMessageId = this.nextId(this.messageState());
  private nextTemporaryConversationId = -1;
  private readonly apiBaseUrl = apiBaseUrl();
  private readonly pageSize = 30;
  private readonly fullyLoadedUserIds = new Set<string>();
  private readonly loadingOlderUserIds = new Set<string>();
  private currentConversationId: number | null = null;

  readonly messages = this.messageState.asReadonly();
  readonly unreadDirectMessageCount = computed(() => {
    return Object.values(this.unreadCountByUserId()).reduce((total, count) => total + count, 0);
  });
  readonly latestUnreadDirectMessageUserId = this.latestUnreadUserId.asReadonly();
  readonly directMessageUserIds = computed(() => {
    const userIds = new Set(Object.keys(this.conversationIdByUserId()));
    const latestMessageIds = this.latestMessageIdByUserId();

    for (const message of this.messageState()) {
      if (!message.mine) {
        userIds.add(message.authorId);
      }
    }

    for (const userId of Object.keys(latestMessageIds)) {
      userIds.add(userId);
    }

    const latestUnreadUserId = this.latestUnreadUserId();
    if (latestUnreadUserId) {
      userIds.add(latestUnreadUserId);
    }

    return [...userIds];
  });

  // Property-level subscription with automatic cleanup
  private subscription = this.chatHub.directMessage$
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe((message) => {
      // Always upsert to ensure reaction updates propagate, even for messages we authored.
      const currentUserId = this.auth.currentUser()?.id;
      const fromCurrentUser = message.authorId === currentUserId;

      if (!fromCurrentUser) {
        this.saveConversationIdForUser(message.authorId, message.conversationId);
      }

      this.cacheMessageAuthor(message);
      this.saveLatestMessageIdFromMessage(message);
      this.upsertMessage({ ...message, mine: fromCurrentUser });

      if (!fromCurrentUser && message.conversationId !== this.currentConversationId) {
        this.incrementUnread(message.authorId);
      }
    })

  messagesForUser(otherUserId: string | null) {
    // No selected user means there is no DM thread to show.
    if (!otherUserId) {
      return [];
    }

    const conversationId = this.conversationIdForUser(otherUserId);

    if (!conversationId) {
      return [];
    }

    return this.messages().filter((message) => message.conversationId === conversationId);
  }

  messageCountForUser(otherUserId: string) {
    return this.messagesForUser(otherUserId).length;
  }

  latestMessageIdForUser(otherUserId: string) {
    return Math.max(
      this.latestMessageIdByUserId()[otherUserId] ?? 0,
      ...this.messagesForUser(otherUserId).map((message) => message.id),
    );
  }

  unreadCountForUser(otherUserId: string) {
    return this.unreadCountByUserId()[otherUserId] ?? 0;
  }

  clearUnreadForUser(otherUserId: string) {
    this.unreadCountByUserId.update((counts) => {
      const { [otherUserId]: _removedCount, ...remainingCounts } = counts;
      return remainingCounts;
    });

    if (this.latestUnreadUserId() === otherUserId) {
      const remainingEntries = Object.entries(this.unreadCountByUserId());
      this.latestUnreadUserId.set(remainingEntries.at(-1)?.[0] ?? null);
    }
  }

  clearActiveConversation() {
    if (this.currentConversationId !== null) {
      this.chatHub.leaveConversation(this.currentConversationId);
      this.currentConversationId = null;
    }
  }

  loadConversationSummaries() {
    this.http
      .get<DirectConversationSummary[]>(`${this.apiBaseUrl}/api/direct-conversations`, { withCredentials: true })
      .subscribe({
        next: (summaries) => {
          const latestMessageIds: Record<string, number> = {};

          for (const summary of summaries) {
            this.cacheConversationSummary(summary);
            this.saveConversationIdForUser(summary.otherUserId, summary.conversationId);
            latestMessageIds[summary.otherUserId] = summary.latestMessageId;
          }

          this.latestMessageIdByUserId.set(latestMessageIds);
        },
        error: () => undefined,
      });
  }

  addMessage(otherUserId: string | null, text: string, author: AuthUser) {
    // Ignore blank messages, just like a real chat input should.
    const trimmedText = text.trim();

    if (!otherUserId || !trimmedText) {
      return false;
    }

    const conversationId = this.conversationIdForUser(otherUserId) ?? this.temporaryConversationIdForUser(otherUserId);
    const message: DirectMessage = {
      id: this.nextMessageId,
      conversationId,
      authorId: author.id,
      time: this.formatMessageTime(new Date()),
      text: trimmedText,
      mine: true,
    };

    this.nextMessageId += 1;
    this.saveMessageState([...this.messageState(), message]);
    this.http
      .post<DirectMessage>(
        `${this.apiBaseUrl}/api/direct-conversations/with/${otherUserId}/messages`,
        { text: trimmedText },
        { withCredentials: true },
      )
      .subscribe({
      next: (savedMessage) => {
          this.cacheMessageAuthor(savedMessage);
          this.saveLatestMessageIdForUser(otherUserId, savedMessage.id);
          this.saveConversationIdForUser(otherUserId, savedMessage.conversationId);
          this.replaceTemporaryMessage(message.id, savedMessage);
        },
        error: () => undefined,
      });
    return true;
  }

  deleteMessage(messageId: number) {
    this.saveMessageState(this.messageState().filter((message) => message.id !== messageId));
    this.http
      .delete(`${this.apiBaseUrl}/api/direct-messages/${messageId}`, { withCredentials: true })
      .subscribe({ error: () => undefined });
  }

  toggleReaction(messageId: number, emoji: string, _userId: string) {
    this.http
      .post<DirectMessage>(
        `${this.apiBaseUrl}/api/direct-messages/${messageId}/reactions/toggle`,
        { emoji },
        { withCredentials: true },
      )
      .subscribe({
      next: (message) => {
          this.cacheMessageAuthor(message);
          this.saveLatestMessageIdFromMessage(message);
          this.upsertMessage(message);
        },
        error: () => undefined,
      });
  }

  loadMessagesFromApi(otherUserId: string, afterLoad?: () => void) {
    // A refreshed app may have a larger local cache, so show only the latest page while the API loads.
    const cachedMessages = this.latestCachedMessages(otherUserId);

    if (cachedMessages.length > 0) {
      this.replaceConversationMessages(cachedMessages[0].conversationId, cachedMessages, false);
    }

    this.http.get<DirectConversationMessages>(`${this.apiBaseUrl}/api/direct-conversations/with/${otherUserId}/messages?take=${this.pageSize}`, { withCredentials: true }).subscribe({
      next: (response) => {
        this.cacheMessageAuthors(response.messages);
        this.saveLatestMessageIdsFromMessages(otherUserId, response.messages);
        this.saveConversationIdForUser(otherUserId, response.conversationId);
        this.replaceConversationMessages(response.conversationId, response.messages);
        this.nextMessageId = this.nextId(this.messageState());
        this.updateFullyLoadedState(otherUserId, response.messages.length);

        if (this.currentConversationId !== response.conversationId) {
          if (this.currentConversationId !== null) {
            this.chatHub.leaveConversation(this.currentConversationId);
          }
          this.currentConversationId = response.conversationId;
          this.chatHub.joinConversation(response.conversationId);
        }

        this.clearUnreadForUser(otherUserId);
        afterLoad?.();
      },
      error: () => afterLoad?.(),
    });
  }

  loadOlderMessagesFromApi(otherUserId: string, afterLoad?: (loadedCount: number) => void) {
    if (this.fullyLoadedUserIds.has(otherUserId) || this.loadingOlderUserIds.has(otherUserId)) {
      return false;
    }

    const currentMessages = this.messagesForUser(otherUserId);
    const beforeId = Math.min(...currentMessages.map((message) => message.id));

    if (!Number.isFinite(beforeId)) {
      return false;
    }

    this.loadingOlderUserIds.add(otherUserId);
    const url = `${this.apiBaseUrl}/api/direct-conversations/with/${otherUserId}/messages?beforeId=${beforeId}&take=${this.pageSize}`;

    this.http.get<DirectConversationMessages>(url, { withCredentials: true }).subscribe({
      next: (response) => {
        this.cacheMessageAuthors(response.messages);
        this.saveLatestMessageIdsFromMessages(otherUserId, response.messages);
        this.saveConversationIdForUser(otherUserId, response.conversationId);
        this.mergeMessages(response.messages);
        this.updateFullyLoadedState(otherUserId, response.messages.length);
        afterLoad?.(response.messages.length);
      },
      error: () => afterLoad?.(0),
      complete: () => {
        this.loadingOlderUserIds.delete(otherUserId);
      },
    });
    return true;
  }

  private nextId(messages: DirectMessage[]) {
    return Math.max(0, ...messages.map((message) => message.id)) + 1;
  }

  private cacheMessageAuthors(messages: DirectMessage[]) {
    for (const message of messages) {
      this.cacheMessageAuthor(message);
    }
  }

  private cacheConversationSummary(summary: DirectConversationSummary) {
    this.memberService.upsertMemberFromDirectMessage({
      id: summary.otherUserId,
      name: summary.otherName,
      username: summary.otherUsername,
      avatarDataUrl: summary.otherAvatarDataUrl,
    });
  }

  private cacheMessageAuthor(message: DirectMessage) {
    if (!message.authorName && !message.authorUsername && !message.authorAvatarDataUrl) {
      return;
    }

    this.memberService.upsertMemberFromDirectMessage({
      id: message.authorId,
      name: message.authorName,
      username: message.authorUsername,
      avatarDataUrl: message.authorAvatarDataUrl,
    });
  }

  private saveLatestMessageIdsFromMessages(otherUserId: string, messages: DirectMessage[]) {
    const latestMessageId = Math.max(0, ...messages.map((message) => message.id));

    if (latestMessageId > 0) {
      this.saveLatestMessageIdForUser(otherUserId, latestMessageId);
    }
  }

  private saveLatestMessageIdFromMessage(message: DirectMessage) {
    const currentUserId = this.auth.currentUser()?.id;
    const otherUserId = message.authorId === currentUserId
      ? Object.entries(this.conversationIdByUserId()).find(([, conversationId]) => conversationId === message.conversationId)?.[0]
      : message.authorId;

    if (otherUserId) {
      this.saveLatestMessageIdForUser(otherUserId, message.id);
    }
  }

  private saveLatestMessageIdForUser(otherUserId: string, messageId: number) {
    this.latestMessageIdByUserId.update((latestMessageIds) => ({
      ...latestMessageIds,
      [otherUserId]: Math.max(latestMessageIds[otherUserId] ?? 0, messageId),
    }));
  }

  private formatMessageTime(date: Date) {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const year = String(date.getFullYear()).slice(-2);
    const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return `${month}/${day}/${year} at ${time}`;
  }

  private replaceTemporaryMessage(temporaryMessageId: number, savedMessage: DirectMessage) {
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

  private upsertMessage(updatedMessage: DirectMessage) {
    const messages = this.messageState();
    const messageExists = messages.some((message) => message.id === updatedMessage.id);
    const nextMessages = messageExists
      ? messages.map((message) => message.id === updatedMessage.id ? updatedMessage : message)
      : [...messages, updatedMessage];

    this.saveMessageState(nextMessages);
    this.nextMessageId = this.nextId(nextMessages);
  }

  private mergeMessages(incomingMessages: DirectMessage[]) {
    if (incomingMessages.length === 0) {
      return;
    }

    const messageById = new Map(this.messageState().map((message) => [message.id, message]));

    for (const message of incomingMessages) {
      messageById.set(message.id, message);
    }

    this.saveMessageState([...messageById.values()].sort((left, right) => left.id - right.id));
  }

  private latestCachedMessages(otherUserId: string) {
    return this.messagesForUser(otherUserId).slice(-this.pageSize);
  }

  private replaceConversationMessages(conversationId: number, messages: DirectMessage[], shouldSave = true) {
    const otherMessages = this.messageState().filter((message) => message.conversationId !== conversationId);

    const nextMessages = [...otherMessages, ...messages];
    this.messageState.set(nextMessages);

    if (shouldSave) {
      this.repository.saveMessages(nextMessages);
    }
  }

  private saveMessageState(messages: DirectMessage[]) {
    this.messageState.set(messages);
    this.repository.saveMessages(messages);
  }

  private updateFullyLoadedState(otherUserId: string, loadedCount: number) {
    if (loadedCount < this.pageSize) {
      this.fullyLoadedUserIds.add(otherUserId);
      return;
    }

    this.fullyLoadedUserIds.delete(otherUserId);
  }

  private incrementUnread(otherUserId: string) {
    this.unreadCountByUserId.update((counts) => ({
      ...counts,
      [otherUserId]: (counts[otherUserId] ?? 0) + 1,
    }));
    this.latestUnreadUserId.set(otherUserId);
  }

  private conversationIdForUser(otherUserId: string) {
    return this.conversationIdByUserId()[otherUserId];
  }

  private temporaryConversationIdForUser(otherUserId: string) {
    const existingConversationId = this.conversationIdForUser(otherUserId);

    if (existingConversationId) {
      return existingConversationId;
    }

    const temporaryConversationId = this.nextTemporaryConversationId;
    this.nextTemporaryConversationId -= 1;
    this.saveConversationIdForUser(otherUserId, temporaryConversationId);
    return temporaryConversationId;
  }

  private saveConversationIdForUser(otherUserId: string, conversationId: number) {
    const previousConversationId = this.conversationIdForUser(otherUserId);

    this.conversationIdByUserId.update((conversationIds) => ({
      ...conversationIds,
      [otherUserId]: conversationId,
    }));

    if (previousConversationId && previousConversationId !== conversationId) {
      this.saveMessageState(
        this.messageState().map((message) => {
          return message.conversationId === previousConversationId
            ? { ...message, conversationId }
            : message;
        }),
      );
    }
  }
}
