import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideSearch, LucideX } from '@lucide/angular';
import { MemberItem } from '../../models/member.model';
import { memberAvatarClass, memberInitials } from '../../utils/display-helpers';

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
    return memberInitials(member);
  }

  memberAvatarClass(member: MemberItem | null | undefined) {
    return memberAvatarClass(member);
  }
}
