import { NgClass } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import {
  LucideApple,
  LucideBell,
  LucideCalendarDays,
  LucideCamera,
  LucideChevronDown,
  LucideChevronRight,
  LucideCircleQuestionMark,
  LucideCompass,
  LucideGamepad2,
  LucideGift,
  LucideHash,
  LucideInbox,
  LucideMessageSquareText,
  LucideMicOff,
  LucidePencil,
  LucidePhone,
  LucidePin,
  LucidePlus,
  LucideSearch,
  LucideSettings,
  LucideShield,
  LucideSmile,
  LucideSparkles,
  LucideUserPlus,
  LucideUsers,
  LucideVideo,
  LucideVolume2,
  LucideX,
} from '@lucide/angular';
import { MessagePane } from './components/message-pane/message-pane';
import { ProfilePopover } from './components/profile-popover/profile-popover';
import { ServerRail } from './components/server-rail/server-rail';
import { UserFooter } from './components/user-footer/user-footer';
import { ServerTemplateId, serverTemplates } from './data/server-templates';
import { MemberItem } from './models/member.model';
import { presenceDotClass, presenceIcon, presenceLabel, UserPresence } from './models/presence.model';
import { Channel } from './services/channel';
import { Auth } from './services/auth';
import { DirectMessageService } from './services/direct-message';
import { Member } from './services/member';
import { ServerService } from './services/server';
import { UserStatus } from './services/user-status';

type MainView = 'server' | 'friends' | 'dm';
type FriendFilter = 'online' | 'all' | 'pending' | 'blocked';
type CreateServerStep = 'template' | 'audience' | 'customize';
type RailTooltip = {
  label: string;
  top: number;
};
type ToolbarTooltip = {
  label: string;
  left: number;
  top: number;
  placement: 'top' | 'bottom';
};
type VoiceConnection = {
  serverId: string;
  channelName: string;
};
type ProfilePopoverSource = 'footer' | 'member-list';

@Component({
  selector: 'app-root',
  // Standalone Angular components list their template dependencies here.
  imports: [
    NgClass,
    RouterOutlet,
    MessagePane,
    LucideApple,
    LucideBell,
    LucideCalendarDays,
    LucideCamera,
    LucideChevronDown,
    LucideChevronRight,
    LucideCircleQuestionMark,
    LucideCompass,
    LucideGamepad2,
    LucideGift,
    LucideHash,
    LucideInbox,
    LucideMessageSquareText,
    LucideMicOff,
    LucidePencil,
    LucidePhone,
    LucidePin,
    LucidePlus,
    LucideSearch,
    LucideSettings,
    LucideShield,
    LucideSmile,
    LucideSparkles,
    LucideUserPlus,
    LucideUsers,
    LucideVideo,
    LucideVolume2,
    LucideX,
    ProfilePopover,
    ServerRail,
    UserFooter,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  // Services hold shared app logic and data access.
  private readonly authService = inject(Auth);
  private readonly serverService = inject(ServerService);
  private readonly channelService = inject(Channel);
  private readonly directMessageService = inject(DirectMessageService);
  private readonly memberService = inject(Member);
  private readonly userStatusService = inject(UserStatus);
  private readonly router = inject(Router);

  // Signals are reactive values. Calling signalName() reads the current value.
  protected readonly title = signal('discord-clone');
  protected readonly currentUser = this.authService.currentUser;
  protected readonly sessionChecked = this.authService.sessionChecked;
  protected readonly currentPath = signal(window.location.pathname);
  protected readonly authRouteVisible = computed(() => {
    return ['/login', '/register'].includes(this.currentPath());
  });

  // Top-level UI state controls which major screen is visible.
  protected readonly mainView = signal<MainView>('server');
  protected readonly friendFilter = signal<FriendFilter>('online');
  protected readonly memberListVisible = signal(false);
  protected readonly userMenuVisible = signal(false);
  protected readonly serverMenuVisible = signal(false);

  // Modal visibility state. Each modal is shown with an @if block in the template.
  protected readonly downloadModalVisible = signal(false);
  protected readonly createServerModalVisible = signal(false);
  protected readonly statusModalVisible = signal(false);
  protected readonly inviteModalVisible = signal(false);

  // Create-server form state. These values change as the modal steps progress.
  protected readonly createServerStep = signal<CreateServerStep>('template');
  protected readonly createServerTemplateId = signal<ServerTemplateId>('create-my-own');
  protected readonly createServerName = signal("will's server");
  protected readonly createServerIconDataUrl = signal<string | null>(null);
  protected readonly canCreateServer = computed(() => this.createServerName().trim().length > 0);

  // Voice, presence, tooltip, and selected-item state for the Discord UI.
  protected readonly isMuted = signal(true);
  protected readonly isDeafened = signal(false);
  protected readonly currentPresence = signal<UserPresence>('online');
  protected readonly connectedVoice = signal<VoiceConnection | null>(null);
  protected readonly railTooltip = signal<RailTooltip | null>(null);
  protected readonly toolbarTooltip = signal<ToolbarTooltip | null>(null);
  protected readonly selectedDirectMessageMemberId = signal<string | null>(null);
  protected readonly selectedDirectMessageUserId = this.selectedDirectMessageMemberId;
  protected readonly selectedProfileMemberId = signal<string | null>(null);
  protected readonly profilePopoverSource = signal<ProfilePopoverSource>('footer');

  // Custom status state: prompt is random text, customStatusText is user-saved text.
  protected readonly thoughtBubblePrompt = this.userStatusService.thoughtBubblePrompt;
  protected readonly customStatusText = this.userStatusService.customStatusText;
  protected readonly thoughtBubbleText = this.userStatusService.thoughtBubbleText;
  protected readonly hasCustomStatus = this.userStatusService.hasCustomStatus;
  protected readonly statusDraft = this.userStatusService.statusDraft;
  protected readonly statusPreviewText = this.userStatusService.statusPreviewText;

  // Invite modal state is kept here so any invite button can open the same panel.
  protected readonly inviteSearchTerm = signal('');
  protected readonly inviteLinkCopied = signal(false);
  protected readonly invitedFriendIds = signal<Set<string>>(new Set());
  protected readonly serverInviteLink = 'https://discord.gg/KARjRrAQf';

  // These read-only values come from services so the template can render data.
  protected readonly servers = this.serverService.servers;
  protected readonly selectedServerId = this.serverService.selectedServerId;
  protected readonly selectedServer = this.serverService.selectedServer;

  // Computed values re-run automatically when any signal they read changes.
  protected readonly channels = computed(() => {
    return this.channelService.channelsForServer(this.selectedServerId());
  });
  protected readonly selectedChannelName = computed(() => {
    return this.channelService.selectedChannelName(this.selectedServerId());
  });
  protected readonly selectedChannel = computed(() => {
    return this.channelService.selectedChannel(this.selectedServerId());
  });
  protected readonly mobileChannels = computed(() => [
    this.selectedChannel(),
    ...this.channels().filter((channel) => channel.name !== this.selectedChannelName()),
  ]);
  protected readonly informationChannels = computed(() => {
    return this.channels().filter((channel) => {
      return ['welcome-and-rules', 'notes-resources'].includes(channel.name);
    });
  });
  protected readonly textChannels = computed(() => {
    const informationChannelNames = new Set(this.informationChannels().map((channel) => channel.name));

    return this.channels().filter((channel) => !informationChannelNames.has(channel.name));
  });
  protected readonly voiceChannels = computed(() => {
    // New servers can store their own voice channels from the selected template.
    if (this.selectedServer().voiceChannels) {
      return this.selectedServer().voiceChannels;
    }

    return ['Lounge'];
  });
  protected readonly connectedVoiceChannel = computed(() => {
    const voice = this.connectedVoice();

    if (!voice || voice.serverId !== this.selectedServerId()) {
      return null;
    }

    return voice.channelName;
  });
  protected readonly voiceConnected = computed(() => this.connectedVoice() !== null);
  protected readonly voiceConnectionLabel = computed(() => {
    const voice = this.connectedVoice();

    if (!voice) {
      return '';
    }

    const server = this.servers().find((item) => item.id === voice.serverId);
    return `${voice.channelName} / ${server?.name ?? 'voice'}`;
  });
  protected readonly members = this.memberService.members;
  protected readonly serverMembers = computed(() =>
    this.memberService.membersForServer(this.selectedServerId()),
  );
  protected readonly onlineServerMemberCount = computed(() =>
    this.serverMembers().filter((m) => m.status === 'online').length,
  );
  protected readonly friends = computed(() =>
    this.memberService.friendsFor(this.currentUser()?.id),
  );
  protected readonly filteredFriends = computed(() => {
    const friendFilter = this.friendFilter();

    if (friendFilter === 'online') {
      return this.friends().filter((friend) => friend.status === 'online');
    }

    if (friendFilter === 'all') {
      return this.friends();
    }

    return [];
  });
  protected readonly friendRows = computed(() => {
    return this.friends().map((friend) => ({
      ...friend,
      messageCount: this.directMessageService.messageCountForUser(friend.id),
    }));
  });
  protected readonly inviteFriendRows = computed(() => {
    const searchTerm = this.inviteSearchTerm().trim().toLowerCase();
    const serverMemberIds = new Set(this.serverMembers().map((m) => m.id));

    return this.friends().filter((friend) => {
      if (serverMemberIds.has(friend.id)) return false;
      if (!searchTerm) return true;

      return (
        friend.name.toLowerCase().includes(searchTerm) ||
        friend.username.toLowerCase().includes(searchTerm)
      );
    });
  });
  protected readonly selectedDirectMessageMember = computed(() => {
    return this.memberService.memberById(this.selectedDirectMessageMemberId());
  });
  protected readonly selectedDirectMessageUser = this.selectedDirectMessageMember;
  protected readonly selectedProfileMember = computed(() => {
    return this.memberService.memberById(this.selectedProfileMemberId());
  });
  protected readonly footerStatusText = computed(() => {
    // Custom status wins; otherwise show voice state or normal presence.
    return this.customStatusText() ?? (this.voiceConnected() ? 'In voice' : this.currentPresenceLabel());
  });
  protected readonly downloadAppStepCompleted = signal(false);
  protected readonly footerUserName = computed(() => {
    return this.currentUser()?.name.split(/\s+/)[0]?.toLowerCase() ?? '';
  });
  protected readonly currentUserMember = computed(() => {
    return this.memberService.memberById(this.currentUser()?.id ?? null);
  });
  protected readonly footerUserTag = computed(() => {
    return this.currentUserMember()?.username ?? this.currentUser()?.email ?? '';
  });
  protected readonly currentPresenceLabel = computed(() => this.presenceLabel(this.currentPresence()));

  constructor() {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.currentPath.set(event.urlAfterRedirects.split('?')[0]);
      }
    });

    effect(() => {
      const currentUser = this.currentUser();
      const path = this.currentPath();

      if (!this.sessionChecked()) {
        return;
      }

      if (!currentUser && !['/login', '/register'].includes(path)) {
        this.router.navigateByUrl('/login');
        return;
      }

      if (currentUser && ['/login', '/register'].includes(path)) {
        this.router.navigateByUrl('/channels/gaming/general');
        return;
      }
    });

    // This keeps the browser URL /channels/@me in sync with the Friends screen.
    if (window.location.pathname === '/channels/@me') {
      this.mainView.set('friends');
    }
  }

  protected selectServer(serverId: string) {
    // Close overlays before changing the main app context.
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeInviteModal();
    this.closeServerMenu();
    this.serverService.selectServer(serverId);
    this.mainView.set('server');
    window.history.pushState(null, '', `/channels/${serverId}/${this.selectedChannelName()}`);
  }

  protected reorderServers(draggedServerId: string, targetServerId: string) {
    this.serverService.reorderServers(draggedServerId, targetServerId);
  }

  protected selectChannel(channelName: string) {
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeInviteModal();
    this.closeServerMenu();
    this.channelService.selectChannel(this.selectedServerId(), channelName);
    this.mainView.set('server');
    window.history.pushState(null, '', `/channels/${this.selectedServerId()}/${channelName}`);
  }

  protected openFriends() {
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeInviteModal();
    this.closeServerMenu();
    this.closeUserMenu();
    this.closeProfile();
    this.mainView.set('friends');
    this.selectedDirectMessageMemberId.set(null);

    if (window.location.pathname !== '/channels/@me') {
      window.history.pushState(null, '', '/channels/@me');
    }
  }

  protected setFriendFilter(filter: FriendFilter) {
    this.friendFilter.set(filter);
    this.openFriends();
  }

  protected openDirectMessage(memberId: string) {
    this.closeUserMenu();
    this.closeServerMenu();
    this.selectedDirectMessageMemberId.set(memberId);
    this.selectedProfileMemberId.set(null);
    this.mainView.set('dm');
  }

  protected openProfile(memberId: string, source: ProfilePopoverSource = 'footer') {
    this.closeUserMenu();
    this.closeServerMenu();
    this.userStatusService.randomizePromptIfNoCustomStatus();

    this.profilePopoverSource.set(source);
    this.selectedProfileMemberId.set(memberId);
  }

  protected openProfileByName(name: string) {
    const member = this.memberService.memberByName(name);

    if (member) {
      this.openProfile(member.id);
    }
  }

  protected memberInitials(member: MemberItem | null | undefined) {
    // Initials are display-only, so we derive them from the current name.
    return member?.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?';
  }

  protected memberAvatarClass(member: MemberItem | null | undefined) {
    // Avatar colors are UI styling, not database data.
    if (!member) {
      return 'bg-zinc-500';
    }

    const avatarClasses = ['bg-yellow-400', 'bg-indigo-400', 'bg-amber-400', 'bg-zinc-500', 'bg-rose-400'];
    const charTotal = [...member.id].reduce((total, char) => total + char.charCodeAt(0), 0);

    return avatarClasses[charTotal % avatarClasses.length];
  }

  protected serverInitials(serverName: string) {
    const words = serverName
      .split(/\s+/)
      .map((word) => word.replace(/[^a-zA-Z0-9]/g, ''))
      .filter(Boolean);

    if (words.length === 0) {
      return 's';
    }

    if (words.length === 1) {
      return words[0].slice(0, 2);
    }

    return words.slice(0, 2).map((word) => word[0]).join('');
  }

  protected closeProfile() {
    this.selectedProfileMemberId.set(null);
  }

  protected openDownloadModal() {
    this.closeProfile();
    this.closeUserMenu();
    this.closeServerMenu();
    this.closeCreateServerModal();
    this.closeStatusModal();
    this.closeInviteModal();
    this.downloadAppStepCompleted.set(true);
    this.downloadModalVisible.set(true);
  }

  protected closeDownloadModal() {
    this.downloadModalVisible.set(false);
  }

  protected openCreateServerModal() {
    this.closeProfile();
    this.closeUserMenu();
    this.closeServerMenu();
    this.closeDownloadModal();
    this.closeStatusModal();
    this.closeInviteModal();
    this.hideRailTooltip();
    this.createServerStep.set('template');
    this.createServerTemplateId.set('create-my-own');
    this.createServerName.set("will's server");
    this.createServerIconDataUrl.set(null);
    this.createServerModalVisible.set(true);
  }

  protected closeCreateServerModal() {
    this.createServerModalVisible.set(false);
  }

  protected openStatusModal() {
    this.userStatusService.startEditingStatus();
    this.statusModalVisible.set(true);
  }

  protected closeStatusModal() {
    this.statusModalVisible.set(false);
  }

  protected openInviteModal() {
    this.closeProfile();
    this.closeUserMenu();
    this.closeServerMenu();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeStatusModal();
    this.hideToolbarTooltip();
    this.inviteSearchTerm.set('');
    this.inviteLinkCopied.set(false);
    this.invitedFriendIds.set(new Set());
    this.inviteModalVisible.set(true);
  }

  protected closeInviteModal() {
    this.inviteModalVisible.set(false);
  }

  protected toggleServerMenu() {
    this.closeProfile();
    this.closeUserMenu();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeStatusModal();
    this.serverMenuVisible.update((visible) => !visible);
  }

  protected closeServerMenu() {
    this.serverMenuVisible.set(false);
  }

  protected updateInviteSearch(input: Event) {
    const target = input.target;

    if (target instanceof HTMLInputElement) {
      this.inviteSearchTerm.set(target.value);
    }
  }

  protected inviteFriend(friendId: string) {
    console.info(`Invited ${friendId} to ${this.selectedServer().name}`);
    this.invitedFriendIds.update((ids) => new Set([...ids, friendId]));
  }

  protected copyServerInviteLink() {
    // Clipboard can fail in tests or older browsers, so the UI still shows feedback.
    void navigator.clipboard?.writeText(this.serverInviteLink).catch(() => undefined);
    this.inviteLinkCopied.set(true);
  }

  protected updateStatusDraft(input: Event) {
    const target = input.target;

    if (target instanceof HTMLInputElement) {
      this.userStatusService.updateDraft(target.value);
    }
  }

  protected clearStatusDraft() {
    this.userStatusService.clearDraft();
  }

  protected saveCustomStatus() {
    this.userStatusService.saveDraft();
    this.closeStatusModal();
  }

  protected deleteCustomStatus() {
    this.userStatusService.deleteCustomStatus();
  }

  protected uploadAvatar(dataUrl: string | null) {
    this.authService.updateAvatar(dataUrl);
  }

  protected openCreateServerAudienceStep(templateId: ServerTemplateId) {
    this.createServerTemplateId.set(templateId);
    this.createServerStep.set('audience');
  }

  protected openCreateServerCustomizeStep() {
    this.createServerStep.set('customize');
  }

  protected backCreateServerStep() {
    if (this.createServerStep() === 'customize') {
      this.createServerStep.set('audience');
      return;
    }

    if (this.createServerStep() === 'audience') {
      this.createServerStep.set('template');
    }
  }

  protected updateCreateServerName(input: Event) {
    const target = input.target;

    if (target instanceof HTMLInputElement) {
      this.createServerName.set(target.value);
    }
  }

  protected uploadCreateServerIcon(input: Event) {
    const target = input.target;
    const file = target instanceof HTMLInputElement ? target.files?.[0] : null;

    if (!file) {
      return;
    }

    // FileReader turns the uploaded image into a data URL we can save locally.
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      if (typeof reader.result === 'string') {
        this.createServerIconDataUrl.set(reader.result);
      }
    });
    reader.readAsDataURL(file);
  }

  protected finishCreateServerSetup() {
    if (!this.canCreateServer()) {
      return;
    }

    // The selected template controls which text and voice channels get created.
    const server = this.serverService.addServer(
      this.createServerName(),
      this.createServerIconDataUrl() ?? undefined,
      serverTemplates[this.createServerTemplateId()].voiceChannels,
    );

    this.channelService.addDefaultChannelsForServer(
      server.id,
      server.name,
      serverTemplates[this.createServerTemplateId()].textChannels,
    );
    this.mainView.set('server');
    this.closeCreateServerModal();
  }

  protected toggleUserMenu() {
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeInviteModal();
    this.closeServerMenu();
    this.userMenuVisible.update((visible) => !visible);
  }

  protected closeUserMenu() {
    this.userMenuVisible.set(false);
  }

  protected openCurrentUserProfile(userId: string) {
    if (this.memberService.memberById(userId)) {
      this.openProfile(userId, 'footer');
      return;
    }

    this.closeUserMenu();
  }

  protected toggleMute() {
    this.isMuted.update((muted) => !muted);
  }

  protected toggleDeafen() {
    this.isDeafened.update((deafened) => {
      const nextValue = !deafened;

      // Discord-style behavior: deafening also mutes the microphone.
      if (nextValue) {
        this.isMuted.set(true);
      }

      return nextValue;
    });
  }

  protected joinVoiceChannel(channelName: string) {
    // Store both server and channel so the selected voice state stays scoped.
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeInviteModal();
    this.closeUserMenu();
    this.closeProfile();
    this.connectedVoice.set({
      serverId: this.selectedServerId(),
      channelName,
    });
  }

  protected leaveVoiceChannel() {
    this.connectedVoice.set(null);
  }

  protected setPresence(presence: UserPresence) {
    this.currentPresence.set(presence);
  }

  protected presenceLabel(presence: UserPresence) {
    return presenceLabel(presence);
  }

  protected presenceDotClass(presence: UserPresence) {
    return presenceDotClass(presence);
  }

  protected presenceIcon(presence: UserPresence) {
    return presenceIcon(presence);
  }

  protected openUserSettings() {
    this.userMenuVisible.set(true);
  }

  protected toggleCurrentUserProfile(userId: string) {
    this.closeUserMenu();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeInviteModal();

    if (this.selectedProfileMemberId() === userId) {
      this.closeProfile();
      return;
    }

    this.openCurrentUserProfile(userId);
  }

  protected toggleMemberList() {
    this.memberListVisible.update((visible) => !visible);
  }

  protected showRailTooltip(event: Event, label: string) {
    const button = event.currentTarget;

    if (!(button instanceof HTMLElement)) {
      return;
    }

    const rect = button.getBoundingClientRect();
    this.railTooltip.set({
      label,
      top: rect.top + rect.height / 2,
    });
  }

  protected hideRailTooltip() {
    this.railTooltip.set(null);
  }

  protected showToolbarTooltip(event: Event, label: string, placement: 'top' | 'bottom' = 'bottom') {
    const button = event.currentTarget;

    if (!(button instanceof HTMLElement)) {
      return;
    }

    const rect = button.getBoundingClientRect();
    // Store pixel coordinates because the tooltip is positioned fixed on the page.
    this.toolbarTooltip.set({
      label,
      left: rect.left + rect.width / 2,
      top: placement === 'top' ? rect.top - 48 : rect.bottom + 8,
      placement,
    });
  }

  protected hideToolbarTooltip() {
    this.toolbarTooltip.set(null);
  }

  protected login(emailInput: HTMLInputElement, displayNameInput: HTMLInputElement) {
    const didLogin = this.authService.login(emailInput.value, displayNameInput.value);

    // Clear the form only after the service accepts the login values.
    if (didLogin) {
      emailInput.value = '';
      displayNameInput.value = '';
    }
  }

  protected loginDemoUser() {
    this.authService.loginDemoUser();
  }

  protected logout() {
    this.closeProfile();
    this.closeUserMenu();
    this.closeServerMenu();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeStatusModal();
    this.closeInviteModal();
    this.selectedDirectMessageMemberId.set(null);
    this.connectedVoice.set(null);
    this.mainView.set('server');
    this.authService.logout();
  }
}
