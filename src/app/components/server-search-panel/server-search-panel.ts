import { NgClass } from '@angular/common';
import { Component, input } from '@angular/core';
import { LucideArrowUpDown, LucideSlidersHorizontal } from '@lucide/angular';
import { AuthUser } from '../../models/auth.model';
import { MemberItem } from '../../models/member.model';
import { ServerSearch } from '../../services/server-search';
import { initialsFromName, memberAvatarClass, memberInitials } from '../../utils/display-helpers';

@Component({
  selector: 'app-server-search-panel',
  imports: [NgClass, LucideArrowUpDown, LucideSlidersHorizontal],
  templateUrl: './server-search-panel.html',
})
export class ServerSearchPanel {
  readonly members = input.required<MemberItem[]>();
  readonly currentUser = input<AuthUser | null>(null);

  constructor(protected readonly search: ServerSearch) {}

  protected authorName(authorId: string) {
    return this.memberById(authorId)?.name ?? this.currentUserName(authorId) ?? 'Unknown User';
  }

  protected authorInitials(authorId: string) {
    const member = this.memberById(authorId);

    if (member) {
      return this.memberInitials(member);
    }

    return initialsFromName(this.currentUserName(authorId)) || '?';
  }

  protected authorAvatarClass(authorId: string) {
    const member = this.memberById(authorId);

    if (member) {
      return this.memberAvatarClass(member);
    }

    return this.currentUser()?.id === authorId ? 'bg-indigo-400' : 'bg-zinc-500';
  }

  private memberById(memberId: string) {
    return this.members().find((member) => member.id === memberId);
  }

  private currentUserName(memberId: string) {
    const currentUser = this.currentUser();
    return currentUser?.id === memberId ? currentUser.name : null;
  }

  private memberInitials(member: MemberItem | null | undefined) {
    return memberInitials(member);
  }

  private memberAvatarClass(member: MemberItem | null | undefined) {
    return memberAvatarClass(member);
  }
}
