import { NgClass } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { LucideEllipsis, LucideUserCheck, LucideUserPlus, LucideUserRoundCog } from '@lucide/angular';
import { MemberItem } from '../../models/member.model';
import { memberAvatarClass, memberInitials } from '../../utils/display-helpers';

export type DirectMessageProfileRequest = {
  memberId: string;
  anchor: DOMRect;
};

@Component({
  selector: 'app-direct-message-profile-panel',
  imports: [NgClass, LucideEllipsis, LucideUserCheck, LucideUserPlus, LucideUserRoundCog],
  templateUrl: './direct-message-profile-panel.html',
})
export class DirectMessageProfilePanel {
  readonly friend = input.required<MemberItem>();
  readonly removable = input(false);
  readonly requestPending = input(false);
  readonly removeMenuOpen = input(false);

  readonly profileOpened = output<DirectMessageProfileRequest>();
  readonly removeMenuToggled = output<string>();
  readonly friendRemoved = output<string>();
  readonly friendRequested = output<string>();

  protected openProfile(event: MouseEvent) {
    const target = event.currentTarget;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    this.profileOpened.emit({ memberId: this.friend().id, anchor: target.getBoundingClientRect() });
  }

  protected memberInitials(member: MemberItem | null | undefined) {
    return memberInitials(member);
  }

  protected memberAvatarClass(member: MemberItem | null | undefined) {
    return memberAvatarClass(member);
  }
}
