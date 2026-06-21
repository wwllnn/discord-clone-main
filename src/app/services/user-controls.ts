import { computed, Injectable, inject, signal } from '@angular/core';
import { MemberItem } from '../models/member.model';
import { presenceDotClass, presenceIcon, presenceLabel, UserPresence } from '../models/presence.model';
import { AppNavigation } from './app-navigation';
import { Auth } from './auth';
import { DirectMessageSelection } from './direct-message-selection';
import { Member } from './member';
import { ProfileActions } from './profile-actions';
import { VoiceState } from './voice-state';

@Injectable({
  providedIn: 'root',
})
export class UserControls {
  private readonly appNavigation = inject(AppNavigation);
  private readonly authService = inject(Auth);
  private readonly directMessageSelection = inject(DirectMessageSelection);
  private readonly memberService = inject(Member);
  private readonly profileActions = inject(ProfileActions);
  private readonly voiceState = inject(VoiceState);

  readonly isMuted = signal(true);
  readonly isDeafened = signal(false);
  readonly currentPresence = signal<UserPresence>('online');
  readonly currentPresenceLabel = computed(() => this.presenceLabel(this.currentPresence()));
  readonly currentUserMember = computed(() => {
    const currentUser = this.authService.currentUser();

    if (!currentUser) {
      return undefined;
    }

    return this.memberService.memberById(currentUser.id) ?? this.currentUserAsMember();
  });
  readonly footerUserName = computed(() => {
    return this.authService.currentUser()?.name.split(/\s+/)[0]?.toLowerCase() ?? '';
  });
  readonly footerUserTag = computed(() => {
    return this.currentUserMember()?.username ?? this.authService.currentUser()?.email ?? '';
  });
  readonly footerStatusText = computed(() => {
    return this.profileActions.customStatusText() ??
      (this.voiceState.voiceConnected() ? 'In voice' : this.currentPresenceLabel());
  });

  toggleMute() {
    this.isMuted.update((muted) => !muted);
  }

  toggleDeafen() {
    this.isDeafened.update((deafened) => {
      const nextValue = !deafened;

      if (nextValue) {
        this.isMuted.set(true);
      }

      return nextValue;
    });
  }

  setPresence(presence: UserPresence) {
    this.currentPresence.set(presence);
  }

  uploadAvatar(dataUrl: string | null) {
    this.authService.updateAvatar(dataUrl);
  }

  logout() {
    this.directMessageSelection.clearSelectionOnly();
    this.voiceState.disconnect();
    this.appNavigation.resetToServer();
    this.authService.logout();
  }

  currentMemberStatus(): MemberItem['status'] {
    const presence = this.currentPresence();

    if (presence === 'idle') {
      return 'idle';
    }

    return presence === 'invisible' ? 'offline' : 'online';
  }

  presenceLabel(presence: UserPresence) {
    return presenceLabel(presence);
  }

  presenceDotClass(presence: UserPresence) {
    return presenceDotClass(presence);
  }

  presenceIcon(presence: UserPresence) {
    return presenceIcon(presence);
  }

  private currentUserAsMember(): MemberItem | undefined {
    const currentUser = this.authService.currentUser();

    if (!currentUser) {
      return undefined;
    }

    return {
      id: currentUser.id,
      name: currentUser.name,
      username: currentUser.email,
      role: 'Member',
      status: this.currentMemberStatus(),
      about: 'New to the server.',
      memberSince: 'Today',
      mutualServers: 0,
      mutualFriends: 0,
      avatarDataUrl: currentUser.avatarDataUrl,
    };
  }
}
