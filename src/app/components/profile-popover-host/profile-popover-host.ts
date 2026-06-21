import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MemberItem } from '../../models/member.model';
import { FloatingProfilePosition, ProfilePopoverSource } from '../../services/profile-popover-state';
import {
  ProfileDirectMessageSubmit,
  ProfilePopover,
  ProfileRoleAddRequest,
  ProfileRoleRemoveRequest,
} from '../profile-popover/profile-popover';

@Component({
  selector: 'app-profile-popover-host',
  imports: [ProfilePopover],
  templateUrl: './profile-popover-host.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePopoverHost {
  readonly profile = input<MemberItem | null | undefined>(null);
  readonly source = input<ProfilePopoverSource>('member-list');
  readonly floatingPosition = input<FloatingProfilePosition | null>(null);
  readonly memberListPosition = input<FloatingProfilePosition | null>(null);
  readonly currentUserId = input<string | null | undefined>(null);
  readonly currentUserIsOwner = input(false);
  readonly thoughtText = input('Favorite anime lately?');
  readonly hasCustomStatus = input(false);
  readonly canRemoveFriend = input(false);

  readonly closed = output<void>();
  readonly statusModalOpened = output<void>();
  readonly customStatusDeleted = output<void>();
  readonly friendRemoved = output<string>();
  readonly directMessageOpened = output<string>();
  readonly directMessageSubmitted = output<ProfileDirectMessageSubmit>();
  readonly roleAdded = output<ProfileRoleAddRequest>();
  readonly roleRemoved = output<ProfileRoleRemoveRequest>();

  protected readonly isSelf = computed(() => this.profile()?.id === this.currentUserId());
  protected readonly removeFriendVisible = computed(() => {
    const profile = this.profile();

    return !!profile && !this.isSelf() && this.canRemoveFriend();
  });
}
