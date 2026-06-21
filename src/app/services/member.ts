import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { serverMemberIds } from '../data/server-members';
import { seedMembers } from '../data/seed-members';
import { AuthUser } from '../models/auth.model';
import { MemberItem } from '../models/member.model';
import { apiBaseUrl } from './api-url';
import { ChatHubService } from './chat-hub';

@Injectable({
  providedIn: 'root',
})
export class Member {
  // Members are seed-only for now. A real app would fetch these from an API.
  private readonly http = inject(HttpClient);
  private readonly chatHub = inject(ChatHubService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly apiBaseUrl = apiBaseUrl();
  private readonly serverMemberIdsState = signal<Record<string, string[]>>(serverMemberIds);
  private readonly memberByIdState = signal<Record<string, MemberItem>>(
    Object.fromEntries(seedMembers.map((member) => [member.id, member])),
  );
  readonly members: MemberItem[] = seedMembers;

  constructor() {
    this.chatHub.serverMembersChanged$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((serverId) => {
        this.loadMembersForServer(serverId);
      });
  }

  membersForServer(serverId: string | null, currentUserId?: string | null): MemberItem[] {
    const ids = serverId ? this.serverMemberIdsState()[serverId] : null;

    if (!ids) {
      const currentMember = currentUserId ? this.memberById(currentUserId) : null;
      return currentMember ? [currentMember] : [];
    }

    return ids
      .map((id) => this.memberByIdState()[id])
      .filter((m): m is MemberItem => m !== undefined);
  }

  syncCurrentUser(user: AuthUser) {
    const currentMember: MemberItem = {
      id: user.id,
      name: user.name,
      username: user.email,
      role: 'Member',
      status: 'online',
      about: 'New to the server.',
      memberSince: 'Today',
      mutualServers: Object.keys(serverMemberIds).length,
      mutualFriends: 0,
      avatarDataUrl: user.avatarDataUrl,
    };

    this.memberByIdState.update((memberById) => ({
      ...memberById,
      [user.id]: {
        ...currentMember,
        ...memberById[user.id],
        name: user.name,
        username: memberById[user.id]?.username ?? user.email,
        avatarDataUrl: user.avatarDataUrl ?? memberById[user.id]?.avatarDataUrl ?? null,
      },
    }));

    this.serverMemberIdsState.update((memberIds) => {
      const nextMemberIds = { ...memberIds };

      for (const serverId of Object.keys(serverMemberIds)) {
        nextMemberIds[serverId] = nextMemberIds[serverId]?.includes(user.id)
          ? nextMemberIds[serverId]
          : [...(nextMemberIds[serverId] ?? []), user.id];
      }

      return nextMemberIds;
    });
  }

  loadMembersForServer(serverId: string) {
    this.http
      .get<MemberItem[]>(`${this.apiBaseUrl}/api/servers/${serverId}/members`, { withCredentials: true })
      .subscribe({
        next: (members) => {
          this.memberByIdState.update((memberById) => ({
            ...memberById,
            ...Object.fromEntries(members.map((member) => [member.id, member])),
          }));
          this.serverMemberIdsState.update((memberIds) => ({
            ...memberIds,
            [serverId]: members.map((member) => member.id),
          }));
        },
        error: () => undefined,
      });
  }

  removeMemberFromServer(serverId: string, memberId: string) {
    this.serverMemberIdsState.update((memberIds) => ({
      ...memberIds,
      [serverId]: (memberIds[serverId] ?? []).filter((id) => id !== memberId),
    }));
  }

  addAdminRole(serverId: string, memberId: string, afterAdd?: () => void) {
    this.http
      .post(`${this.apiBaseUrl}/api/servers/${serverId}/members/${memberId}/roles/admin`, {}, { withCredentials: true })
      .subscribe({
        next: () => {
          this.loadMembersForServer(serverId);
          afterAdd?.();
        },
        error: () => undefined,
      });
  }

  upsertMemberFromDirectMessage(author: {
    id: string;
    name?: string | null;
    username?: string | null;
    avatarDataUrl?: string | null;
  }) {
    if (!author.id) {
      return;
    }

    this.memberByIdState.update((memberById) => {
      const existingMember = memberById[author.id];

      return {
        ...memberById,
        [author.id]: {
          id: author.id,
          name: author.name || existingMember?.name || author.username || author.id,
          username: author.username || existingMember?.username || author.id,
          role: existingMember?.role ?? 'Member',
          status: existingMember?.status ?? 'online',
          about: existingMember?.about ?? 'New to the server.',
          memberSince: existingMember?.memberSince ?? 'Recently',
          mutualServers: existingMember?.mutualServers ?? 0,
          mutualFriends: existingMember?.mutualFriends ?? 0,
          isOwner: existingMember?.isOwner,
          avatarDataUrl: author.avatarDataUrl ?? existingMember?.avatarDataUrl ?? null,
        },
      };
    });
  }

  removeAdminRole(serverId: string, memberId: string, afterRemove?: () => void) {
    this.http
      .delete(`${this.apiBaseUrl}/api/servers/${serverId}/members/${memberId}/roles/admin`, { withCredentials: true })
      .subscribe({
        next: () => {
          this.loadMembersForServer(serverId);
          afterRemove?.();
        },
        error: () => undefined,
      });
  }

  memberById(memberId: string | null) {
    return memberId ? this.memberByIdState()[memberId] : undefined;
  }

  memberByName(name: string) {
    return this.members.find((member) => member.name === name);
  }
}
