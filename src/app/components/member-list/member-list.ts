import { NgClass } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { AuthUser } from '../../models/auth.model';
import { MemberItem } from '../../models/member.model';

export type MemberListProfileRequest = {
  memberId: string;
  anchor: DOMRect;
};

@Component({
  selector: 'app-member-list',
  imports: [NgClass],
  templateUrl: './member-list.html',
})
export class MemberList {
  readonly members = input.required<MemberItem[]>();
  readonly currentUser = input<AuthUser | null>(null);
  readonly selectedMemberId = input<string | null>(null);
  readonly active = input(false);

  readonly profileOpened = output<MemberListProfileRequest>();

  protected readonly onlineMembers = computed(() => {
    return this.members().filter((member) => member.status !== 'offline');
  });

  protected readonly offlineMembers = computed(() => {
    return this.members().filter((member) => member.status === 'offline');
  });

  protected openProfile(event: MouseEvent, memberId: string) {
    const target = event.currentTarget;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    this.profileOpened.emit({ memberId, anchor: target.getBoundingClientRect() });
  }

  protected memberInitials(member: MemberItem | null | undefined) {
    return member?.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?';
  }

  protected memberAvatarClass(member: MemberItem | null | undefined) {
    if (!member) {
      return 'bg-zinc-500';
    }

    const avatarClasses = ['bg-yellow-400', 'bg-indigo-400', 'bg-amber-400', 'bg-zinc-500', 'bg-rose-400'];
    const charTotal = [...member.id].reduce((total, char) => total + char.charCodeAt(0), 0);

    return avatarClasses[charTotal % avatarClasses.length];
  }
}
