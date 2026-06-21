import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideCircleQuestionMark, LucideGift, LucidePlus, LucideUsers } from '@lucide/angular';
import { MemberItem } from '../../models/member.model';
import { memberAvatarClass, memberInitials } from '../../utils/display-helpers';

export type DirectMessageSidebarRow = MemberItem & {
  messageCount: number;
  latestMessageId: number;
  unreadCount: number;
};

@Component({
  selector: 'app-dm-sidebar',
  imports: [NgClass, LucideCircleQuestionMark, LucideGift, LucidePlus, LucideUsers],
  templateUrl: './dm-sidebar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DmSidebar {
  readonly activeView = input.required<'friends' | 'dm'>();
  readonly pendingFriendRequestCount = input(0);
  readonly rows = input.required<DirectMessageSidebarRow[]>();
  readonly selectedDirectMessageUserId = input<string | null>(null);

  readonly friendsOpened = output<void>();
  readonly directMessageOpened = output<string>();

  protected memberInitials(member: MemberItem | null | undefined) {
    return memberInitials(member);
  }

  protected memberAvatarClass(member: MemberItem | null | undefined) {
    return memberAvatarClass(member);
  }
}
