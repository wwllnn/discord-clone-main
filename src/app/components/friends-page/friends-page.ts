import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import {
  LucideCheck,
  LucideChevronRight,
  LucideCompass,
  LucideMessageSquareText,
  LucideSearch,
  LucideX,
} from '@lucide/angular';
import { FriendRequestItem } from '../../models/friend-request.model';
import { MemberItem } from '../../models/member.model';
import { FriendRequestService } from '../../services/friend-request';
import { initialsFromName, memberAvatarClass, memberInitials } from '../../utils/display-helpers';

export type FriendFilter = 'online' | 'all' | 'pending' | 'blocked' | 'add';

@Component({
  selector: 'app-friends-page',
  imports: [
    NgClass,
    LucideCheck,
    LucideChevronRight,
    LucideCompass,
    LucideMessageSquareText,
    LucideSearch,
    LucideX,
  ],
  templateUrl: './friends-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FriendsPage {
  private readonly friendRequestService = inject(FriendRequestService);

  readonly filter = input.required<FriendFilter>();
  readonly friends = input.required<MemberItem[]>();
  readonly pendingRequests = input.required<FriendRequestItem[]>();
  readonly directMessageOpened = output<string>();
  readonly friendRemoved = output<string>();

  protected readonly addFriendUsername = signal('');
  protected readonly addFriendRequestSent = signal(false);
  protected readonly friendSearchTerm = signal('');
  protected readonly addFriendRequestSending = this.friendRequestService.isSendingRequest;
  protected readonly addFriendRequestError = this.friendRequestService.friendRequestError;
  protected readonly pendingFriendRequestCount = computed(() => this.pendingRequests().length);
  protected readonly visiblePendingRequests = computed(() => {
    const searchTerm = this.normalizedSearchTerm();

    if (!searchTerm) {
      return this.pendingRequests();
    }

    return this.pendingRequests().filter((request) =>
      this.matchesSearch([request.fromName, request.fromUsername], searchTerm),
    );
  });
  protected readonly visibleFriends = computed(() => {
    const searchTerm = this.normalizedSearchTerm();
    const matchingFriends = (friends: MemberItem[]) => {
      if (!searchTerm) {
        return friends;
      }

      return friends.filter((friend) => this.matchesSearch([friend.name, friend.username], searchTerm));
    };

    if (this.filter() === 'online') {
      return matchingFriends(this.friends().filter((friend) => friend.status !== 'offline'));
    }

    if (this.filter() === 'blocked') {
      return [];
    }

    return matchingFriends(this.friends());
  });
  protected readonly friendListTitle = computed(() => {
    if (this.filter() === 'online') {
      return `Online - ${this.visibleFriends().length}`;
    }

    if (this.filter() === 'blocked') {
      return 'Blocked - 0';
    }

    return `All friends - ${this.visibleFriends().length}`;
  });

  protected updateAddFriendUsername(input: Event) {
    const target = input.target;

    if (target instanceof HTMLInputElement) {
      this.addFriendUsername.set(target.value);
      this.addFriendRequestSent.set(false);
      this.friendRequestService.friendRequestError.set(null);
    }
  }

  protected updateFriendSearch(input: Event) {
    const target = input.target;

    if (target instanceof HTMLInputElement) {
      this.friendSearchTerm.set(target.value);
    }
  }

  protected clearFriendSearch() {
    this.friendSearchTerm.set('');
  }

  protected sendFriendRequest() {
    if (!this.addFriendUsername().trim()) {
      return;
    }

    this.friendRequestService.sendFriendRequest(this.addFriendUsername(), () => {
      this.addFriendRequestSent.set(true);
    });
  }

  protected acceptFriendRequest(requestId: number) {
    this.friendRequestService.acceptRequest(requestId);
  }

  protected declineFriendRequest(requestId: number) {
    this.friendRequestService.declineRequest(requestId);
  }

  protected openDirectMessage(memberId: string) {
    this.directMessageOpened.emit(memberId);
  }

  protected removeFriend(event: Event, memberId: string) {
    event.stopPropagation();
    this.friendRemoved.emit(memberId);
  }

  protected memberInitials(member: MemberItem | null | undefined) {
    return memberInitials(member);
  }

  protected memberAvatarClass(member: MemberItem | null | undefined) {
    return memberAvatarClass(member);
  }

  protected friendRequestInitials(request: FriendRequestItem) {
    return initialsFromName(request.fromName) || '?';
  }

  protected friendRequestAvatarClass(request: FriendRequestItem) {
    if (request.fromAvatarDataUrl) {
      return 'bg-zinc-800';
    }

    const avatarClasses = ['bg-indigo-400', 'bg-emerald-400', 'bg-amber-400', 'bg-rose-400', 'bg-sky-400'];
    const charTotal = [...request.fromUserId].reduce((total, char) => total + char.charCodeAt(0), 0);

    return avatarClasses[charTotal % avatarClasses.length];
  }

  private normalizedSearchTerm() {
    return this.friendSearchTerm().trim().toLowerCase();
  }

  private matchesSearch(values: Array<string | null | undefined>, searchTerm: string) {
    return values.some((value) => value?.toLowerCase().includes(searchTerm));
  }
}
