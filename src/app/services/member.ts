import { Injectable } from '@angular/core';
import { serverMemberIds } from '../data/server-members';
import { seedMembers } from '../data/seed-members';
import { MemberItem } from '../models/member.model';

@Injectable({
  providedIn: 'root',
})
export class Member {
  // Members are seed-only for now. A real app would fetch these from an API.
  readonly members: MemberItem[] = seedMembers;

  friendsFor(currentUserId: string | null | undefined): MemberItem[] {
    return this.members.filter((member) => member.id !== currentUserId);
  }

  membersForServer(serverId: string | null): MemberItem[] {
    const ids = serverId ? serverMemberIds[serverId] : null;
    if (!ids) return this.members;
    return ids
      .map((id) => this.members.find((m) => m.id === id))
      .filter((m): m is MemberItem => m !== undefined);
  }

  memberById(memberId: string | null) {
    return this.members.find((member) => member.id === memberId);
  }

  memberByName(name: string) {
    return this.members.find((member) => member.name === name);
  }
}
