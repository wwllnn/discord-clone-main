import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { serverMemberIds } from '../data/server-members';
import { seedMembers } from '../data/seed-members';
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
  readonly members: MemberItem[] = seedMembers;

  constructor() {
    this.chatHub.serverMembersChanged$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((serverId) => {
        this.loadMembersForServer(serverId);
      });
  }

  friendsFor(currentUserId: string | null | undefined): MemberItem[] {
    return this.members.filter((member) => member.id !== currentUserId);
  }

  membersForServer(serverId: string | null, currentUserId?: string | null): MemberItem[] {
    const ids = serverId ? this.serverMemberIdsState()[serverId] : null;

    if (!ids) {
      const currentMember = currentUserId ? this.memberById(currentUserId) : null;
      return currentMember ? [currentMember] : [];
    }

    return ids
      .map((id) => this.members.find((m) => m.id === id))
      .filter((m): m is MemberItem => m !== undefined);
  }

  loadMembersForServer(serverId: string) {
    this.http
      .get<MemberItem[]>(`${this.apiBaseUrl}/api/servers/${serverId}/members`, { withCredentials: true })
      .subscribe({
        next: (members) => {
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

  memberById(memberId: string | null) {
    return this.members.find((member) => member.id === memberId);
  }

  memberByName(name: string) {
    return this.members.find((member) => member.name === name);
  }
}
