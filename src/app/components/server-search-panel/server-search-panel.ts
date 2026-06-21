import { NgClass } from '@angular/common';
import { Component, input } from '@angular/core';
import { LucideArrowUpDown, LucideSlidersHorizontal } from '@lucide/angular';
import { AuthUser } from '../../models/auth.model';
import { MemberItem } from '../../models/member.model';
import { ServerSearch } from '../../services/server-search';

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

    return this.initialsFromName(this.currentUserName(authorId)) || '?';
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
    return this.initialsFromName(member?.name) || '?';
  }

  private initialsFromName(name: string | null | undefined) {
    return name
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') ?? '';
  }

  private memberAvatarClass(member: MemberItem | null | undefined) {
    if (!member) {
      return 'bg-zinc-500';
    }

    const avatarClasses = ['bg-yellow-400', 'bg-indigo-400', 'bg-amber-400', 'bg-zinc-500', 'bg-rose-400'];
    const charTotal = [...member.id].reduce((total, char) => total + char.charCodeAt(0), 0);

    return avatarClasses[charTotal % avatarClasses.length];
  }
}
