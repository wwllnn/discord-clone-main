import { Injectable } from '@angular/core';
import { seedMembers } from '../data/seed-members';
import { MemberItem } from '../models/member.model';

@Injectable({
  providedIn: 'root',
})
export class Member {
  // Members are seed-only for now. A real app would fetch these from an API.
  readonly members: MemberItem[] = seedMembers;
  readonly friends = this.members.filter((member) => member.id !== 'will-harper');

  memberById(memberId: string | null) {
    return this.members.find((member) => member.id === memberId);
  }

  memberByName(name: string) {
    return this.members.find((member) => member.name === name);
  }
}
