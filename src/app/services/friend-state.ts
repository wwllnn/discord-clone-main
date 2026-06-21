import { computed, Injectable, inject, signal } from '@angular/core';
import { FriendItem } from '../models/friend-request.model';
import { MemberItem } from '../models/member.model';
import { Auth } from './auth';
import { DirectMessageService } from './direct-message';
import { FriendRequestService } from './friend-request';
import { Member } from './member';
import { Presence } from './presence';
import type { DirectMessageSidebarRow } from '../components/dm-sidebar/dm-sidebar';
import type { FriendFilter } from '../components/friends-page/friends-page';

@Injectable({
  providedIn: 'root',
})
export class FriendState {
  private readonly authService = inject(Auth);
  private readonly directMessageService = inject(DirectMessageService);
  private readonly friendRequestService = inject(FriendRequestService);
  private readonly memberService = inject(Member);
  private readonly presenceService = inject(Presence);

  readonly filter = signal<FriendFilter>('online');
  readonly pendingRequests = this.friendRequestService.pendingRequests;
  readonly pendingRequestCount = computed(() => this.pendingRequests().length);
  readonly outgoingRequests = this.friendRequestService.outgoingRequests;
  readonly friends = computed(() => {
    return this.friendRequestService.friends().map((friend) => {
      const member = this.friendItemToMember(friend);

      return {
        ...member,
        status: this.onlineStatusFor(member.id),
      };
    });
  });
  readonly rows = computed<DirectMessageSidebarRow[]>(() => {
    const rowsById = new Map<string, MemberItem>();

    for (const friend of this.friends()) {
      rowsById.set(friend.id, friend);
    }

    for (const userId of this.directMessageService.directMessageUserIds()) {
      if (userId === this.authService.currentUser()?.id || rowsById.has(userId)) {
        continue;
      }

      const member = this.displayMemberById(userId);

      if (member) {
        rowsById.set(userId, member);
      }
    }

    return [...rowsById.values()]
      .map((friend) => ({
        ...friend,
        messageCount: this.directMessageService.messageCountForUser(friend.id),
        latestMessageId: this.directMessageService.latestMessageIdForUser(friend.id),
        unreadCount: this.directMessageService.unreadCountForUser(friend.id),
      }))
      .sort((left, right) => {
        if (left.latestMessageId !== right.latestMessageId) {
          return right.latestMessageId - left.latestMessageId;
        }

        return left.name.localeCompare(right.name);
      });
  });
  readonly backendFriendIds = computed(() => new Set(this.friendRequestService.friends().map((friend) => friend.id)));

  setFilter(filter: FriendFilter) {
    this.filter.set(filter);
  }

  load() {
    this.friendRequestService.loadFriends();
    this.friendRequestService.loadPendingRequests();
    this.friendRequestService.loadOutgoingRequests();
  }

  clear() {
    this.friendRequestService.friends.set([]);
    this.friendRequestService.pendingRequests.set([]);
    this.friendRequestService.outgoingRequests.set([]);
  }

  canRemoveFriend(memberId: string) {
    if (this.backendFriendIds().has(memberId)) {
      return true;
    }

    const member = this.displayMemberById(memberId);

    if (!member) {
      return false;
    }

    const memberUsername = member.username.trim().toLowerCase();

    return this.friends().some((friend) => {
      return (
        friend.id === member.id ||
        friend.username.trim().toLowerCase() === memberUsername
      );
    });
  }

  hasOutgoingFriendRequest(memberId: string) {
    if (this.outgoingRequests().some((request) => request.toUserId === memberId)) {
      return true;
    }

    const member = this.displayMemberById(memberId);

    if (!member) {
      return false;
    }

    const memberUsername = member.username.trim().toLowerCase();

    return this.outgoingRequests().some((request) => {
      return request.toUsername?.trim().toLowerCase() === memberUsername;
    });
  }

  removeFriend(memberId: string, afterSuccess?: () => void) {
    this.friendRequestService.removeFriend(memberId, afterSuccess);
  }

  sendFriendRequest(username: string) {
    this.friendRequestService.sendFriendRequest(username);
  }

  private displayMemberById(memberId: string | null) {
    return this.memberService.memberById(memberId) ?? this.friends().find((friend) => friend.id === memberId) ?? null;
  }

  private onlineStatusFor(memberId: string): MemberItem['status'] {
    return this.presenceService.onlineUserIds().has(memberId) ? 'online' : 'offline';
  }

  private friendItemToMember(friend: FriendItem): MemberItem {
    const seededMember = this.memberService.memberById(friend.id);

    if (seededMember) {
      return {
        ...seededMember,
        name: friend.name,
        username: friend.username,
        avatarDataUrl: friend.avatarDataUrl ?? seededMember.avatarDataUrl ?? null,
      };
    }

    return {
      id: friend.id,
      name: friend.name,
      username: friend.username,
      role: 'Friend',
      status: 'offline',
      about: '',
      memberSince: 'Recently',
      mutualServers: 0,
      mutualFriends: 0,
      avatarDataUrl: friend.avatarDataUrl ?? null,
    };
  }
}
