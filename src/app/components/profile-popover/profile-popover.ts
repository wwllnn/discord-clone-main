import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { LucideChevronRight, LucideGamepad2, LucideGift, LucidePencil, LucidePlus, LucideTrash2, LucideUsers, LucideX } from '@lucide/angular';
import { MemberItem } from '../../models/member.model';
import { DisplayPresence, presenceDotClass, presenceIcon, presenceLabel, presenceOptions, UserPresence } from '../../models/presence.model';

type ProfilePopoverVariant = 'footer' | 'member-list';

@Component({
  selector: 'app-profile-popover',
  imports: [NgClass, LucideChevronRight, LucideGamepad2, LucideGift, LucidePencil, LucidePlus, LucideTrash2, LucideUsers, LucideX],
  templateUrl: './profile-popover.html',
  styleUrl: './profile-popover.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePopover {
  // input.required means the parent must pass a profile.
  readonly profile = input.required<MemberItem>();
  readonly variant = input<ProfilePopoverVariant>('footer');
  readonly presence = input<UserPresence>('online');
  readonly thoughtText = input('Favorite anime lately?');
  readonly customThought = input(false);
  // Outputs keep this component reusable; the parent decides what to do.
  readonly presenceSelected = output<UserPresence>();
  readonly thoughtClicked = output<void>();
  readonly thoughtDeleted = output<void>();
  readonly switchAccountsClicked = output<void>();

  readonly presenceOptions = presenceOptions;

  readonly displayName = computed(() => {
    // computed derives display text from the current profile input.
    const profile = this.profile();

    return profile.name.split(/\s+/)[0]?.toLowerCase() ?? profile.name.toLowerCase();
  });

  readonly displayTag = computed(() => this.profile().username);
  readonly profileInitials = computed(() => {
    const profile = this.profile();

    return profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?';
  });
  readonly profileAvatarClass = computed(() => {
    const avatarClasses = ['bg-yellow-400', 'bg-indigo-400', 'bg-amber-400', 'bg-zinc-500', 'bg-rose-400'];
    const charTotal = [...this.profile().id].reduce((total, char) => total + char.charCodeAt(0), 0);

    return avatarClasses[charTotal % avatarClasses.length];
  });

  displayPresence() {
    // Footer popover uses the current user's live presence; member list uses seed data.
    return this.variant() === 'footer' ? this.presence() : this.profile().status;
  }

  presenceLabel(status: DisplayPresence) {
    return presenceLabel(status);
  }

  presenceDotClass(status: DisplayPresence) {
    return presenceDotClass(status);
  }

  presenceIcon(status: DisplayPresence) {
    return presenceIcon(status);
  }
}
