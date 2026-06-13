import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideSearch, LucideX } from '@lucide/angular';
import { MemberItem } from '../../models/member.model';

@Component({
  selector: 'app-invite-modal',
  imports: [
    NgClass,
    LucideSearch,
    LucideX,
  ],
  templateUrl: './invite-modal.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InviteModal {
  readonly serverName = input('');
  readonly channelName = input('');
  readonly searchTerm = input('');
  readonly friends = input<MemberItem[]>([]);
  readonly invitedFriendIds = input<Set<string>>(new Set());
  readonly inviteLink = input('');
  readonly linkCopied = input(false);

  readonly closed = output<void>();
  readonly searchChanged = output<string>();
  readonly friendInvited = output<string>();
  readonly inviteLinkCopied = output<void>();

  updateSearch(event: Event) {
    const target = event.target;

    if (target instanceof HTMLInputElement) {
      this.searchChanged.emit(target.value);
    }
  }

  memberInitials(member: MemberItem | null | undefined) {
    return member?.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?';
  }

  memberAvatarClass(member: MemberItem | null | undefined) {
    if (!member) {
      return 'bg-zinc-500';
    }

    const avatarClasses = ['bg-yellow-400', 'bg-indigo-400', 'bg-amber-400', 'bg-zinc-500', 'bg-rose-400'];
    const charTotal = [...member.id].reduce((total, char) => total + char.charCodeAt(0), 0);

    return avatarClasses[charTotal % avatarClasses.length];
  }
}
