import { NgClass } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { LucideEllipsis, LucideUserCheck, LucideUserPlus, LucideUserRoundCog } from '@lucide/angular';
import { MemberItem } from '../../models/member.model';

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
