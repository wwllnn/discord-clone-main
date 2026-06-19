import { NgClass } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, effect, ElementRef, HostListener, input, output, signal, viewChild } from '@angular/core';
import { LucideCamera, LucideChevronRight, LucideCrown, LucideEllipsis, LucideGamepad2, LucideGift, LucideImage, LucidePencil, LucidePlus, LucideSmile, LucideTrash2, LucideUserCheck, LucideUsers, LucideX } from '@lucide/angular';
import { MemberItem } from '../../models/member.model';
import { DisplayPresence, presenceDotClass, presenceIcon, presenceLabel, presenceOptions, UserPresence } from '../../models/presence.model';
import { resizeImageToDataUrl } from '../../utils/image-data-url';

type ProfilePopoverVariant = 'footer' | 'member-list' | 'floating';
export type ProfileDirectMessageSubmit = {
  memberId: string;
  text: string;
};
export type ProfileRoleAddRequest = {
  memberId: string;
  roleName: 'Admin';
};
export type ProfileRoleRemoveRequest = ProfileRoleAddRequest;

@Component({
  selector: 'app-profile-popover',
  imports: [NgClass, LucideCamera, LucideChevronRight, LucideCrown, LucideEllipsis, LucideGamepad2, LucideGift, LucideImage, LucidePencil, LucidePlus, LucideSmile, LucideTrash2, LucideUserCheck, LucideUsers, LucideX],
  templateUrl: './profile-popover.html',
  styleUrl: './profile-popover.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePopover {
  // input.required means the parent must pass a profile.
  readonly profile = input.required<MemberItem>();
  readonly variant = input<ProfilePopoverVariant>('footer');
  readonly presence = input<UserPresence>('online');
  readonly isSelf = input(false);
  readonly currentUserIsOwner = input(false);
  readonly thoughtText = input('Favorite anime lately?');
  readonly customThought = input(false);
  readonly avatarDataUrl = input<string | null>(null);
  readonly removeFriendVisible = input(false);
  // Outputs keep this component reusable; the parent decides what to do.
  readonly presenceSelected = output<UserPresence>();
  readonly thoughtClicked = output<void>();
  readonly thoughtDeleted = output<void>();
  readonly switchAccountsClicked = output<void>();
  readonly avatarUploaded = output<string | null>();
  readonly friendRemoved = output<string>();
  readonly directMessageOpened = output<string>();
  readonly directMessageSubmitted = output<ProfileDirectMessageSubmit>();
  readonly roleAdded = output<ProfileRoleAddRequest>();
  readonly roleRemoved = output<ProfileRoleRemoveRequest>();

  readonly presenceOptions = presenceOptions;
  readonly avatarMenuOpen = signal(false);
  readonly friendActionsMenuOpen = signal(false);
  readonly roleMenuOpen = signal(false);
  readonly displayAvatarDataUrl = computed(() => this.avatarDataUrl() ?? this.profile().avatarDataUrl ?? null);
  private readonly fileInputRef = viewChild<ElementRef<HTMLInputElement>>('fileInput');
  private readonly directMessageInputRef = viewChild<ElementRef<HTMLInputElement>>('profileDirectMessageInput');
  private focusedProfileId: string | null = null;

  constructor() {
    effect(() => {
      const input = this.directMessageInputRef()?.nativeElement;
      const profile = this.profile();

      if (!input || this.variant() === 'footer' || this.isSelf() || this.focusedProfileId === profile.id) {
        return;
      }

      this.focusedProfileId = profile.id;
      afterNextRender(() => input.focus());
    });
  }

  toggleAvatarMenu(event: MouseEvent) {
    event.stopPropagation();
    this.avatarMenuOpen.update((open) => !open);
  }

  @HostListener('document:click')
  closeMenus() {
    this.avatarMenuOpen.set(false);
    this.friendActionsMenuOpen.set(false);
    this.roleMenuOpen.set(false);
  }

  triggerFileInput(event: MouseEvent) {
    event.stopPropagation();
    this.fileInputRef()?.nativeElement.click();
  }

  async handleFileSelect(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const dataUrl = await resizeImageToDataUrl(file);
    this.avatarMenuOpen.set(false);
    this.avatarUploaded.emit(dataUrl);
  }

  removeAvatar(event: MouseEvent) {
    event.stopPropagation();
    this.avatarMenuOpen.set(false);
    this.avatarUploaded.emit(null);
  }

  toggleFriendActions(event: MouseEvent) {
    event.stopPropagation();
    this.friendActionsMenuOpen.update((open) => !open);
  }

  removeFriend(event: MouseEvent) {
    event.stopPropagation();
    this.friendActionsMenuOpen.set(false);
    this.friendRemoved.emit(this.profile().id);
  }

  toggleRoleMenu(event: MouseEvent) {
    event.stopPropagation();
    this.roleMenuOpen.update((open) => !open);
  }

  addAdminRole(event: MouseEvent) {
    event.stopPropagation();
    this.roleMenuOpen.set(false);
    this.roleAdded.emit({
      memberId: this.profile().id,
      roleName: 'Admin',
    });
  }

  removeAdminRole(event: MouseEvent) {
    event.stopPropagation();
    this.roleRemoved.emit({
      memberId: this.profile().id,
      roleName: 'Admin',
    });
  }

  hasAdminRole() {
    return this.profile().role === 'Admin';
  }

  handleDirectMessageKeydown(event: KeyboardEvent, input: HTMLInputElement) {
    if (event.key !== 'Enter' || event.shiftKey) {
      return;
    }

    event.preventDefault();
    const text = input.value.trim();

    if (!text) {
      return;
    }

    this.directMessageSubmitted.emit({
      memberId: this.profile().id,
      text,
    });
    input.value = '';
  }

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
