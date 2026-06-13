import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { FriendItem, FriendRequestItem } from '../models/friend-request.model';
import { apiBaseUrl } from './api-url';
import { ChatHubService } from './chat-hub';

@Injectable({
  providedIn: 'root',
})
export class FriendRequestService {
  private readonly http = inject(HttpClient);
  private readonly chatHub = inject(ChatHubService);
  private readonly apiBaseUrl = apiBaseUrl();

  readonly pendingRequests = signal<FriendRequestItem[]>([]);
  readonly friends = signal<FriendItem[]>([]);
  readonly isSendingRequest = signal(false);
  readonly friendRequestError = signal<string | null>(null);

  constructor() {
    this.chatHub.friendRequest$.subscribe((request) => {
      this.pendingRequests.update((requests) => {
        if (requests.some((existing) => existing.id === request.id)) {
          return requests;
        }

        return [request, ...requests];
      });
    });

    this.chatHub.friendRequestAccepted$.subscribe((friend) => {
      this.friends.update((friends) => {
        if (friends.some((existing) => existing.id === friend.id)) {
          return friends;
        }

        return [...friends, friend].sort((left, right) => left.name.localeCompare(right.name));
      });
    });

    this.chatHub.friendRequestDeclined$.subscribe((requestId) => {
      this.pendingRequests.update((requests) => requests.filter((request) => request.id !== requestId));
    });

    this.chatHub.friendRemoved$.subscribe((friendId) => {
      this.friends.update((friends) => friends.filter((friend) => friend.id !== friendId));
    });
  }

  loadFriends() {
    this.http
      .get<FriendItem[]>(`${this.apiBaseUrl}/api/friends`, { withCredentials: true })
      .subscribe({
        next: (friends) => this.friends.set(friends),
        error: () => undefined,
      });
  }

  loadPendingRequests() {
    this.http
      .get<FriendRequestItem[]>(`${this.apiBaseUrl}/api/friend-requests/pending`, { withCredentials: true })
      .subscribe({
        next: (requests) => this.pendingRequests.set(requests),
        error: () => undefined,
      });
  }

  sendFriendRequest(username: string, afterSuccess?: () => void) {
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      return;
    }

    this.isSendingRequest.set(true);
    this.friendRequestError.set(null);

    this.http
      .post<FriendRequestItem>(
        `${this.apiBaseUrl}/api/friend-requests`,
        { username: trimmedUsername },
        { withCredentials: true },
      )
      .subscribe({
        next: () => {
          this.isSendingRequest.set(false);
          afterSuccess?.();
        },
        error: (error: HttpErrorResponse) => {
          this.isSendingRequest.set(false);
          this.friendRequestError.set(this.errorMessage(error, 'Friend request failed.'));
        },
      });
  }

  acceptRequest(requestId: number) {
    this.http
      .post<FriendItem>(`${this.apiBaseUrl}/api/friend-requests/${requestId}/accept`, {}, { withCredentials: true })
      .subscribe({
        next: (friend) => {
          this.pendingRequests.update((requests) => requests.filter((request) => request.id !== requestId));
          this.friends.update((friends) => {
            if (friends.some((existing) => existing.id === friend.id)) {
              return friends;
            }

            return [...friends, friend].sort((left, right) => left.name.localeCompare(right.name));
          });
        },
        error: () => undefined,
      });
  }

  declineRequest(requestId: number) {
    this.http
      .post(`${this.apiBaseUrl}/api/friend-requests/${requestId}/decline`, {}, { withCredentials: true })
      .subscribe({
        next: () => {
          this.pendingRequests.update((requests) => requests.filter((request) => request.id !== requestId));
        },
        error: () => undefined,
      });
  }

  removeFriend(friendId: string, afterSuccess?: () => void) {
    this.http
      .delete(`${this.apiBaseUrl}/api/friends/${friendId}`, { withCredentials: true })
      .subscribe({
        next: () => {
          this.friends.update((friends) => friends.filter((friend) => friend.id !== friendId));
          afterSuccess?.();
        },
        error: () => undefined,
      });
  }

  private errorMessage(error: HttpErrorResponse, fallback: string) {
    const response = error.error as { errors?: string[] } | null;
    return response?.errors?.[0] ?? fallback;
  }
}
