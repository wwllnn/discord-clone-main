import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  LucideBell,
  LucideCamera,
  LucideChevronDown,
  LucideGamepad2,
  LucideHeadphones,
  LucideMic,
  LucideMicOff,
  LucidePhone,
  LucideSettings,
  LucideSparkles,
  LucideVideo,
  LucideVolume2,
} from '@lucide/angular';
import { AuthUser } from '../../models/auth.model';
import { MemberItem } from '../../models/member.model';
import { presenceDotClass, presenceIcon, UserPresence } from '../../models/presence.model';
import { ProfilePopover } from '../profile-popover/profile-popover';

type ProfilePopoverSource = 'footer' | 'member-list' | 'floating';
type FooterTooltipPlacement = 'top' | 'bottom';

@Component({
  selector: 'app-user-footer',
  imports: [
    NgClass,
    LucideBell,
    LucideCamera,
    LucideChevronDown,
    LucideGamepad2,
    LucideHeadphones,
    LucideMic,
    LucideMicOff,
    LucidePhone,
    LucideSettings,
    LucideSparkles,
    LucideVideo,
    LucideVolume2,
    ProfilePopover,
  ],
  templateUrl: './user-footer.html',
  // The parent grid needs the real <footer> to be the grid item, not the custom component tag.
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserFooter {
  // Inputs make this component a display/control surface for App-owned state.
  readonly user = input.required<AuthUser>();
  readonly currentUserMember = input<MemberItem | null | undefined>(null);
  readonly selectedProfileMember = input<MemberItem | null | undefined>(null);
  readonly selectedProfileMemberId = input<string | null>(null);
  readonly profilePopoverSource = input<ProfilePopoverSource>('footer');
  readonly voiceConnected = input(false);
  readonly voiceConnectionLabel = input('');
  readonly isMuted = input(false);
  readonly isDeafened = input(false);
  readonly currentPresence = input<UserPresence>('online');
  readonly footerStatusText = input('Online');
  readonly thoughtBubbleText = input('Favorite anime lately?');
  readonly hasCustomStatus = input(false);
  readonly avatarDataUrl = input<string | null>(null);

  // Outputs report user intent; App still owns the actual state changes.
  readonly profileClosed = output<void>();
  readonly presenceSelected = output<UserPresence>();
  readonly statusModalOpened = output<void>();
  readonly customStatusDeleted = output<void>();
  readonly logoutClicked = output<void>();
  readonly voiceLeft = output<void>();
  readonly currentUserProfileToggled = output<string>();
  readonly muteToggled = output<void>();
  readonly deafenToggled = output<void>();
  readonly userSettingsOpened = output<void>();
  readonly tooltipShown = output<{ event: Event; label: string; placement: FooterTooltipPlacement }>();
  readonly tooltipHidden = output<void>();
  readonly avatarUploaded = output<string | null>();

  readonly footerUserName = computed(() => {
    return this.user().name.split(/\s+/)[0]?.toLowerCase() ?? '';
  });
  readonly footerUserTag = computed(() => {
    return this.currentUserMember()?.username ?? this.user().email;
  });

  presenceDotClass(presence: UserPresence) {
    return presenceDotClass(presence);
  }

  presenceIcon(presence: UserPresence) {
    return presenceIcon(presence);
  }

  showTooltip(event: Event, label: string, placement: FooterTooltipPlacement = 'top') {
    this.tooltipShown.emit({ event, label, placement });
  }
}
