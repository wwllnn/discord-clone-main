import { NgClass } from '@angular/common';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import {
  LucideBell,
  LucideCalendarDays,
  LucideChevronDown,
  LucideChevronRight,
  LucideCircleQuestionMark,
  LucideCompass,
  LucideGamepad2,
  LucideGift,
  LucideHash,
  LucideInbox,
  LucideLogOut,
  LucideMessageSquareText,
  LucideMicOff,
  LucidePencil,
  LucidePhone,
  LucidePin,
  LucidePlus,
  LucideSearch,
  LucideSettings,
  LucideShield,
  LucideSparkles,
  LucideUserPlus,
  LucideUsers,
  LucideVideo,
  LucideVolume2,
} from '@lucide/angular';
import { DownloadModal } from './components/download-modal/download-modal';
import { CreateServerModal, CreateServerRequest } from './components/create-server-modal/create-server-modal';
import { DiscoveryPage } from './components/discovery-page/discovery-page';
import { FriendFilter, FriendsPage } from './components/friends-page/friends-page';
import { MessagePane, ProfileOpenRequest } from './components/message-pane/message-pane';
import { ProfilePopover } from './components/profile-popover/profile-popover';
import { ServerRail } from './components/server-rail/server-rail';
import { StatusModal } from './components/status-modal/status-modal';
import { UserFooter } from './components/user-footer/user-footer';
import { discoveryContent, DiscoveryView } from './data/discovery';
import { serverTemplates } from './data/server-templates';
import { MemberItem } from './models/member.model';
import { presenceDotClass, presenceIcon, presenceLabel, UserPresence } from './models/presence.model';
import { Channel } from './services/channel';
import { Auth } from './services/auth';
import { VoiceParticipant } from './services/chat-hub';
import { DirectMessageService } from './services/direct-message';
import { InviteModal } from './components/invite-modal/invite-modal';
import { FriendItem } from './models/friend-request.model';
import { AppNavigation } from './services/app-navigation';
import { FriendRequestService } from './services/friend-request';
import { Member } from './services/member';
import { Presence } from './services/presence';
import { ServerService } from './services/server';
import { UserStatus } from './services/user-status';
import { VoiceState } from './services/voice-state';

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
type ProfilePopoverSource = 'footer' | 'member-list' | 'floating';
type FloatingProfilePosition = {
  left: number;
  top: number;
};

@Component({
  selector: 'app-root',
  // Standalone Angular components list their template dependencies here.
  imports: [
    NgClass,
    RouterOutlet,
    CreateServerModal,
    DiscoveryPage,
    DownloadModal,
    FriendsPage,
    InviteModal,
    MessagePane,
    StatusModal,
    LucideBell,
    LucideCalendarDays,
    LucideChevronDown,
    LucideChevronRight,
    LucideCircleQuestionMark,
    LucideCompass,
    LucideGamepad2,
    LucideGift,
    LucideHash,
    LucideInbox,
    LucideLogOut,
    LucideMessageSquareText,
    LucideMicOff,
    LucidePencil,
    LucidePhone,
    LucidePin,
    LucidePlus,
    LucideSearch,
    LucideSettings,
    LucideShield,
    LucideSparkles,
    LucideUserPlus,
    LucideUsers,
    LucideVideo,
    LucideVolume2,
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
  private readonly appNavigation = inject(AppNavigation);
  private readonly serverService = inject(ServerService);
  private readonly channelService = inject(Channel);
  private readonly directMessageService = inject(DirectMessageService);
  private readonly friendRequestService = inject(FriendRequestService);
  private readonly memberService = inject(Member);
  private readonly presenceService = inject(Presence);
  private readonly userStatusService = inject(UserStatus);
  private readonly voiceState = inject(VoiceState);
  private readonly router = inject(Router);

  // Signals are reactive values. Calling signalName() reads the current value.
  protected readonly title = signal('discord-clone');
  protected readonly currentUser = this.authService.currentUser;
  protected readonly sessionChecked = this.authService.sessionChecked;
  protected readonly currentPath = this.appNavigation.currentPath;
  protected readonly authRouteVisible = this.appNavigation.authRouteVisible;

  // Top-level UI state controls which major screen is visible.
  protected readonly mainView = this.appNavigation.mainView;
  protected readonly friendFilter = signal<FriendFilter>('online');
  protected readonly pendingFriendRequests = this.friendRequestService.pendingRequests;
  protected readonly pendingFriendRequestCount = computed(() => this.pendingFriendRequests().length);
  protected readonly unreadDirectMessageCount = this.directMessageService.unreadDirectMessageCount;
  protected readonly unreadDirectMessageSender = computed(() => {
    return this.displayMemberById(this.directMessageService.latestUnreadDirectMessageUserId()) ?? null;
  });
  protected readonly memberListVisible = signal(false);
  protected readonly userMenuVisible = signal(false);
  protected readonly serverMenuVisible = signal(false);

  // Modal visibility state. Each modal is shown with an @if block in the template.
  protected readonly downloadModalVisible = signal(false);
  protected readonly createServerModalVisible = signal(false);
  protected readonly statusModalVisible = signal(false);
  protected readonly inviteModalVisible = signal(false);

  // Voice, presence, tooltip, and selected-item state for the Discord UI.
  protected readonly isMuted = signal(true);
  protected readonly isDeafened = signal(false);
  protected readonly currentPresence = signal<UserPresence>('online');
  protected readonly connectedVoice = this.voiceState.connectedVoice;
  protected readonly railTooltip = signal<RailTooltip | null>(null);
  protected readonly toolbarTooltip = signal<ToolbarTooltip | null>(null);
  protected readonly selectedDirectMessageMemberId = signal<string | null>(null);
  protected readonly selectedDirectMessageUserId = this.selectedDirectMessageMemberId;
  protected readonly selectedProfileMemberId = signal<string | null>(null);
  protected readonly profilePopoverSource = signal<ProfilePopoverSource>('footer');
  protected readonly floatingProfilePosition = signal<FloatingProfilePosition | null>(null);
  protected readonly memberListProfilePosition = signal<FloatingProfilePosition | null>(null);
  protected readonly removeFriendMenuMemberId = signal<string | null>(null);
  protected readonly discoveryView = this.appNavigation.discoveryView;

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
  protected readonly currentDiscoveryContent = computed(() => discoveryContent(this.discoveryView()));
  protected readonly activeDiscoveryCategories = computed(() => this.currentDiscoveryContent().categories);
  protected readonly discoveryTitle = computed(() => this.currentDiscoveryContent().title);
  protected readonly discoverySearchLabel = computed(() => this.currentDiscoveryContent().searchLabel);
  protected readonly discoverySearchPlaceholder = computed(() => this.currentDiscoveryContent().searchPlaceholder);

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
    return this.voiceState.connectedChannelFor(this.selectedServerId());
  });
  protected readonly voiceConnected = this.voiceState.voiceConnected;
  protected readonly voiceConnectionLabel = computed(() => {
    return this.voiceState.connectionLabel(this.servers());
  });
  protected readonly onlineUserIds = this.presenceService.onlineUserIds;
  protected readonly members = this.memberService.members;
  protected readonly serverMembers = computed(() => {
    const currentUserId = this.currentUser()?.id;

    return this.memberService
      .membersForServer(this.selectedServerId(), currentUserId)
      .map((member) => {
        if (member.id === currentUserId) {
          return { ...member, status: this.currentMemberStatus() };
        }

        return {
          ...member,
          status: this.onlineStatusFor(member.id),
        };
      });
  });
  protected readonly onlineServerMembers = computed(() => {
    return this.serverMembers().filter((member) => member.status !== 'offline');
  });
  protected readonly offlineServerMembers = computed(() => {
    return this.serverMembers().filter((member) => member.status === 'offline');
  });
  protected readonly onlineServerMemberCount = computed(() =>
    this.onlineServerMembers().length,
  );
  protected readonly friends = computed(() => {
    return this.friendRequestService.friends().map((friend) => {
      const member = this.friendItemToMember(friend);

      return {
        ...member,
        status: this.onlineStatusFor(member.id),
      };
    });
  });
  protected readonly friendRows = computed(() => {
    return this.friends().map((friend) => ({
      ...friend,
      messageCount: this.directMessageService.messageCountForUser(friend.id),
    }));
  });
  protected readonly onlineFriendRows = computed(() => {
    return this.friendRows().filter((friend) => friend.status !== 'offline');
  });
  protected readonly offlineFriendRows = computed(() => {
    return this.friendRows().filter((friend) => friend.status === 'offline');
  });
  protected readonly backendFriendIds = computed(() => new Set(this.friendRequestService.friends().map((friend) => friend.id)));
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
  protected readonly selectedDirectMessageMember = computed(() => this.displayMemberById(this.selectedDirectMessageMemberId()));
  protected readonly selectedDirectMessageUser = this.selectedDirectMessageMember;
  protected readonly selectedProfileMember = computed(() => this.displayMemberById(this.selectedProfileMemberId()));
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

      if (currentUser) {
        untracked(() => {
          this.serverService.reconcileLeftSeedServersWithApi();
          this.presenceService.connect();
          this.friendRequestService.loadFriends();
          this.friendRequestService.loadPendingRequests();
        });
      } else {
        untracked(() => {
          this.presenceService.disconnect();
          this.friendRequestService.friends.set([]);
          this.friendRequestService.pendingRequests.set([]);
        });
      }
    });

    effect(() => {
      const currentUser = this.currentUser();
      const serverId = this.selectedServerId();

      if (!currentUser) {
        return;
      }

      untracked(() => {
        this.memberService.loadMembersForServer(serverId);
      });
    });

  }

  protected selectServer(serverId: string) {
    // Close overlays before changing the main app context.
    this.directMessageService.clearActiveConversation();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeInviteModal();
    this.closeServerMenu();
    this.serverService.selectServer(serverId);
    this.appNavigation.openServer(serverId, this.selectedChannelName());
  }

  protected openDiscovery(view: DiscoveryView = 'servers') {
    this.directMessageService.clearActiveConversation();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeInviteModal();
    this.closeServerMenu();
    this.closeUserMenu();
    this.closeProfile();
    this.closeRemoveFriendMenu();
    this.appNavigation.openDiscovery(view);
    this.selectedDirectMessageMemberId.set(null);
    this.hideRailTooltip();
  }

  protected reorderServers(draggedServerId: string, targetServerId: string, position: 'before' | 'after') {
    this.serverService.reorderServers(draggedServerId, targetServerId, position);
  }

  protected leaveSelectedServer() {
    const leavingServerId = this.selectedServerId();
    const connectedVoice = this.connectedVoice();
    const currentUserId = this.currentUser()?.id;

    if (connectedVoice?.serverId === leavingServerId) {
      this.leaveVoiceChannel();
    }

    if (currentUserId) {
      this.memberService.removeMemberFromServer(leavingServerId, currentUserId);
    }

    const nextServer = this.serverService.leaveServer(leavingServerId);
    this.closeServerMenu();
    this.closeInviteModal();
    this.closeProfile();
    this.selectedDirectMessageMemberId.set(null);
    this.channelService.selectChannel(nextServer.id, this.channelService.selectedChannelName(nextServer.id));
    this.appNavigation.openServer(nextServer.id, this.channelService.selectedChannelName(nextServer.id));
  }

  protected selectChannel(channelName: string) {
    this.directMessageService.clearActiveConversation();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeInviteModal();
    this.closeServerMenu();
    this.channelService.selectChannel(this.selectedServerId(), channelName);
    this.appNavigation.openChannel(this.selectedServerId(), channelName);
  }

  protected openFriends() {
    this.directMessageService.clearActiveConversation();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeInviteModal();
    this.closeServerMenu();
    this.closeUserMenu();
    this.closeProfile();
    this.appNavigation.openFriends();
    this.selectedDirectMessageMemberId.set(null);
  }

  protected setFriendFilter(filter: FriendFilter) {
    this.friendFilter.set(filter);
    this.openFriends();
  }

  protected openDirectMessage(memberId: string) {
    this.closeUserMenu();
    this.closeServerMenu();
    this.closeRemoveFriendMenu();
    this.directMessageService.clearUnreadForUser(memberId);
    this.selectedDirectMessageMemberId.set(memberId);
    this.selectedProfileMemberId.set(null);
    this.appNavigation.openDirectMessage();
  }

  protected sendProfileDirectMessage(memberId: string, text: string) {
    const currentUser = this.currentUser();

    if (!currentUser) {
      return;
    }

    const didSend = this.directMessageService.addMessage(memberId, text, currentUser);

    if (didSend) {
      this.openDirectMessage(memberId);
    }
  }

  protected openProfile(memberId: string, source: ProfilePopoverSource = 'member-list') {
    this.closeUserMenu();
    this.closeServerMenu();
    this.closeRemoveFriendMenu();
    this.userStatusService.randomizePromptIfNoCustomStatus();

    if (memberId === this.currentUser()?.id && source === 'floating') {
      source = 'footer';
    }

    if (source !== 'floating') {
      this.floatingProfilePosition.set(null);
    }

    if (source !== 'member-list') {
      this.memberListProfilePosition.set(null);
    }

    this.profilePopoverSource.set(source);
    this.selectedProfileMemberId.set(memberId);
  }

  protected openAnchoredProfile(request: ProfileOpenRequest) {
    if (!this.displayMemberById(request.memberId)) {
      return;
    }

    this.openProfile(request.memberId, 'floating');
    this.floatingProfilePosition.set(this.floatingPositionFor(request.anchor));
  }

  protected openMemberListProfile(event: MouseEvent, memberId: string) {
    const target = event.currentTarget;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    this.openProfile(memberId, 'member-list');
    this.memberListProfilePosition.set(this.memberListPositionFor(target.getBoundingClientRect()));
  }

  protected openProfileByName(name: string) {
    const member = this.memberService.memberByName(name);

    if (member) {
      this.openProfile(member.id);
    }
  }

  protected canRemoveFriend(memberId: string) {
    return this.backendFriendIds().has(memberId);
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

  protected voiceChannelParticipants(channelName: string): VoiceParticipant[] {
    return this.voiceState.participantsFor(this.selectedServerId(), channelName);
  }

  protected voiceChannelHasParticipants(channelName: string) {
    return this.voiceState.hasParticipants(this.selectedServerId(), channelName);
  }

  protected voiceParticipantAvatarClass(participant: VoiceParticipant) {
    return participant.avatarDataUrl ? 'bg-zinc-800' : this.memberAvatarClass(this.memberService.memberById(participant.id));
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
    this.floatingProfilePosition.set(null);
    this.memberListProfilePosition.set(null);
  }

  protected toggleRemoveFriendMenu(memberId: string) {
    this.closeProfile();
    this.removeFriendMenuMemberId.update((openMemberId) => openMemberId === memberId ? null : memberId);
  }

  protected closeRemoveFriendMenu() {
    this.removeFriendMenuMemberId.set(null);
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

  protected updateInviteSearchValue(value: string) {
    this.inviteSearchTerm.set(value);
  }

  protected inviteFriend(friendId: string) {
    const currentUser = this.currentUser();

    if (!currentUser) {
      return;
    }

    const server = this.selectedServer();
    const inviteText = [
      this.serverInviteLink,
      `::server-invite:${encodeURIComponent(server.id)}:${encodeURIComponent(server.name)}:${this.serverMembers().length}::`,
    ].join('\n');

    this.directMessageService.addMessage(friendId, inviteText, currentUser);
    this.invitedFriendIds.update((ids) => new Set([...ids, friendId]));
  }

  protected joinServerFromInvite(invite: { serverId: string; serverName: string }) {
    this.serverService.joinServer(invite.serverId, invite.serverName, (server) => {
      this.closeProfile();
      this.closeInviteModal();
      this.selectedDirectMessageMemberId.set(null);
      this.channelService.selectChannel(server.id, this.channelService.selectedChannelName(server.id));
      this.appNavigation.openServer(server.id, this.channelService.selectedChannelName(server.id));
      this.memberService.loadMembersForServer(server.id);
    });
  }

  protected copyServerInviteLink() {
    // Clipboard can fail in tests or older browsers, so the UI still shows feedback.
    void navigator.clipboard?.writeText(this.serverInviteLink).catch(() => undefined);
    this.inviteLinkCopied.set(true);
  }

  protected updateStatusDraftValue(value: string) {
    this.userStatusService.updateDraft(value);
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

  protected removeFriend(memberId: string) {
    this.closeRemoveFriendMenu();

    this.friendRequestService.removeFriend(memberId, () => {
      this.closeProfile();
    });
    this.closeProfile();
  }

  protected uploadAvatar(dataUrl: string | null) {
    this.authService.updateAvatar(dataUrl);
  }

  protected createServer(request: CreateServerRequest) {
    const template = serverTemplates[request.templateId];
    const server = this.serverService.addServer(
      request.name,
      request.iconDataUrl ?? undefined,
      template.voiceChannels,
    );

    this.channelService.addDefaultChannelsForServer(
      server.id,
      server.name,
      template.textChannels,
    );
    this.appNavigation.resetToServer();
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
    if (this.displayMemberById(userId)) {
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
    this.voiceState.join(this.selectedServerId(), channelName, this.currentUser());
  }

  protected leaveVoiceChannel() {
    this.voiceState.leave(this.currentUser());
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
    this.voiceState.disconnect();
    this.appNavigation.resetToServer();
    this.authService.logout();
  }

  private displayMemberById(memberId: string | null) {
    if (!memberId) {
      return undefined;
    }

    return this.memberService.memberById(memberId) ?? this.friends().find((friend) => friend.id === memberId);
  }

  private currentMemberStatus(): MemberItem['status'] {
    const presence = this.currentPresence();

    if (presence === 'idle') {
      return 'idle';
    }

    return presence === 'invisible' ? 'offline' : 'online';
  }

  private onlineStatusFor(memberId: string): MemberItem['status'] {
    return this.onlineUserIds().has(memberId) ? 'online' : 'offline';
  }

  private floatingPositionFor(anchor: DOMRect): FloatingProfilePosition {
    const popoverWidth = 302;
    const popoverHeight = 514;
    const gap = 12;
    const padding = 8;
    const maxLeft = Math.max(padding, window.innerWidth - popoverWidth - padding);
    const maxTop = Math.max(padding, window.innerHeight - popoverHeight - padding);
    const preferredLeft = anchor.right + gap;
    const fallbackLeft = anchor.left - popoverWidth - gap;
    const left = this.clamp(preferredLeft <= maxLeft ? preferredLeft : fallbackLeft, padding, maxLeft);
    const top = this.clamp(anchor.top - 32, padding, maxTop);

    return { left, top };
  }

  private memberListPositionFor(anchor: DOMRect): FloatingProfilePosition {
    const popoverWidth = 302;
    const popoverHeight = 514;
    const gap = 16;
    const padding = 8;
    const maxLeft = Math.max(padding, window.innerWidth - popoverWidth - padding);
    const maxTop = Math.max(padding, window.innerHeight - popoverHeight - padding);
    const left = this.clamp(anchor.left - popoverWidth - gap, padding, maxLeft);
    const top = this.clamp(anchor.top, padding, maxTop);

    return { left, top };
  }

  private clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max);
  }

  private friendItemToMember(friend: FriendItem): MemberItem {
    const seededMember = this.memberService.memberById(friend.id);

    if (seededMember) {
      return {
        ...seededMember,
        name: friend.name,
        username: friend.username,
      };
    }

    return {
      id: friend.id,
      name: friend.name,
      username: friend.username,
      role: 'Friend',
      status: 'offline',
      about: '',
      memberSince: 'Recently',
      mutualServers: 0,
      mutualFriends: 0,
    };
  }
}
