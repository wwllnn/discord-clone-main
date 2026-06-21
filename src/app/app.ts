import { NgClass } from '@angular/common';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import {
  LucideBell,
  LucideCalendarDays,
  LucideChevronDown,
  LucideCircleQuestionMark,
  LucideCompass,
  LucideHash,
  LucideInbox,
  LucideLogOut,
  LucideMessageSquareText,
  LucidePhone,
  LucidePin,
  LucidePlus,
  LucideSearch,
  LucideSettings,
  LucideSparkles,
  LucideUserPlus,
  LucideUsers,
  LucideVideo,
} from '@lucide/angular';
import { ChannelSidebar } from './components/channel-sidebar/channel-sidebar';
import { DownloadModal } from './components/download-modal/download-modal';
import { DmSidebar } from './components/dm-sidebar/dm-sidebar';
import { CreateServerModal, CreateServerRequest } from './components/create-server-modal/create-server-modal';
import { DirectMessageProfilePanel, DirectMessageProfileRequest } from './components/direct-message-profile-panel/direct-message-profile-panel';
import { DiscoveryPage } from './components/discovery-page/discovery-page';
import { FriendFilter, FriendsPage } from './components/friends-page/friends-page';
import { MemberList, MemberListProfileRequest } from './components/member-list/member-list';
import { MessagePane, ProfileOpenRequest } from './components/message-pane/message-pane';
import { ProfilePopoverHost } from './components/profile-popover-host/profile-popover-host';
import { RemoveFriendModal } from './components/remove-friend-modal/remove-friend-modal';
import { ServerRail } from './components/server-rail/server-rail';
import { ServerSearchBox } from './components/server-search-box/server-search-box';
import { ServerSearchPanel } from './components/server-search-panel/server-search-panel';
import { ServerEventsPage } from './components/server-events-page/server-events-page';
import { StatusModal } from './components/status-modal/status-modal';
import { UserFooter } from './components/user-footer/user-footer';
import { DiscoveryView } from './data/discovery';
import { MemberItem } from './models/member.model';
import { UserPresence } from './models/presence.model';
import { Channel } from './services/channel';
import { ChannelCategory } from './services/channel-category';
import { ChannelSidebarActions } from './services/channel-sidebar-actions';
import { ChannelViewState } from './services/channel-view-state';
import { Auth } from './services/auth';
import { DiscoveryState } from './services/discovery-state';
import { DirectMessageService } from './services/direct-message';
import { DirectMessageSelection } from './services/direct-message-selection';
import { InviteModal } from './components/invite-modal/invite-modal';
import { AppNavigation } from './services/app-navigation';
import { FriendState } from './services/friend-state';
import { InviteState } from './services/invite-state';
import { Member } from './services/member';
import { Presence } from './services/presence';
import { ProfileActions } from './services/profile-actions';
import { ProfilePopoverSource } from './services/profile-popover-state';
import { ServerActions } from './services/server-actions';
import { ServerMemberState } from './services/server-member-state';
import { ServerService } from './services/server';
import { ServerSearch } from './services/server-search';
import { TooltipState } from './services/tooltip-state';
import { UserControls } from './services/user-controls';
import { VoiceState } from './services/voice-state';
import {
  memberAvatarClass,
  memberInitials,
  serverInitials,
} from './utils/display-helpers';

type ServerModalMode = 'create' | 'edit';
@Component({
  selector: 'app-root',
  // Standalone Angular components list their template dependencies here.
  imports: [
    NgClass,
    RouterOutlet,
    ChannelSidebar,
    CreateServerModal,
    DirectMessageProfilePanel,
    DiscoveryPage,
    DmSidebar,
    DownloadModal,
    FriendsPage,
    InviteModal,
    MemberList,
    MessagePane,
    RemoveFriendModal,
    StatusModal,
    LucideBell,
    LucideCalendarDays,
    LucideChevronDown,
    LucideCircleQuestionMark,
    LucideCompass,
    LucideHash,
    LucideInbox,
    LucideLogOut,
    LucideMessageSquareText,
    LucidePhone,
    LucidePin,
    LucidePlus,
    LucideSearch,
    LucideSettings,
    LucideSparkles,
    LucideUserPlus,
    LucideUsers,
    LucideVideo,
    ProfilePopoverHost,
    ServerEventsPage,
    ServerSearchBox,
    ServerSearchPanel,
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
  private readonly channelCategoryService = inject(ChannelCategory);
  private readonly channelSidebarActions = inject(ChannelSidebarActions);
  private readonly channelViewState = inject(ChannelViewState);
  private readonly discoveryState = inject(DiscoveryState);
  private readonly directMessageService = inject(DirectMessageService);
  private readonly directMessageSelection = inject(DirectMessageSelection);
  private readonly friendState = inject(FriendState);
  private readonly inviteState = inject(InviteState);
  private readonly memberService = inject(Member);
  private readonly serverSearch = inject(ServerSearch);
  private readonly presenceService = inject(Presence);
  private readonly profileActions = inject(ProfileActions);
  private readonly serverActions = inject(ServerActions);
  private readonly serverMemberState = inject(ServerMemberState);
  private readonly tooltipState = inject(TooltipState);
  private readonly userControls = inject(UserControls);
  private readonly voiceState = inject(VoiceState);
  private readonly router = inject(Router);

  // Auth and routing
  protected readonly title = signal('discord-clone');
  protected readonly currentUser = this.authService.currentUser;
  protected readonly sessionChecked = this.authService.sessionChecked;
  protected readonly currentPath = this.appNavigation.currentPath;
  protected readonly authRouteVisible = this.appNavigation.authRouteVisible;

  // Main views and navigation badges
  protected readonly mainView = this.appNavigation.mainView;
  protected readonly friendFilter = this.friendState.filter;
  protected readonly pendingFriendRequests = this.friendState.pendingRequests;
  protected readonly pendingFriendRequestCount = this.friendState.pendingRequestCount;
  protected readonly unreadDirectMessageCount = this.directMessageService.unreadDirectMessageCount;
  protected readonly unreadDirectMessageSender = computed(() => {
    return this.displayMemberById(this.directMessageService.latestUnreadDirectMessageUserId()) ?? null;
  });
  protected readonly memberListVisible = signal(false);

  // Overlay visibility
  protected readonly userMenuVisible = signal(false);
  protected readonly serverMenuVisible = signal(false);
  protected readonly downloadModalVisible = signal(false);
  protected readonly createServerModalVisible = signal(false);
  protected readonly serverModalMode = signal<ServerModalMode>('create');
  protected readonly statusModalVisible = this.profileActions.statusModalVisible;
  protected readonly inviteModalVisible = this.inviteState.visible;

  // Footer, voice, and tooltips
  protected readonly isMuted = this.userControls.isMuted;
  protected readonly isDeafened = this.userControls.isDeafened;
  protected readonly currentPresence = this.userControls.currentPresence;
  protected readonly connectedVoice = this.voiceState.connectedVoice;
  protected readonly railTooltip = this.tooltipState.railTooltip;
  protected readonly toolbarTooltip = this.tooltipState.toolbarTooltip;

  // Selected profile and direct message state
  protected readonly serverSearchPanelVisible = this.serverSearch.panelVisible;
  protected readonly selectedDirectMessageMemberId = this.directMessageSelection.selectedMemberId;
  protected readonly selectedDirectMessageUserId = this.directMessageSelection.selectedUserId;
  protected readonly selectedProfileMemberId = this.profileActions.selectedMemberId;
  protected readonly profilePopoverSource = this.profileActions.source;
  protected readonly floatingProfilePosition = this.profileActions.floatingPosition;
  protected readonly memberListProfilePosition = this.profileActions.memberListPosition;
  protected readonly removeFriendMenuMemberId = signal<string | null>(null);
  protected readonly removeFriendCandidateId = signal<string | null>(null);

  // Discovery page state
  protected readonly discoveryView = this.discoveryState.view;
  protected readonly activeDiscoveryCategory = this.discoveryState.selectedCategory;
  protected readonly activeDiscoveryCategories = this.discoveryState.categories;
  protected readonly enabledDiscoveryCategories = this.discoveryState.enabledCategories;
  protected readonly discoveryTitle = this.discoveryState.title;

  // Profile status and thought bubble state
  protected readonly thoughtBubblePrompt = this.profileActions.thoughtBubblePrompt;
  protected readonly customStatusText = this.profileActions.customStatusText;
  protected readonly thoughtBubbleText = this.profileActions.thoughtBubbleText;
  protected readonly hasCustomStatus = this.profileActions.hasCustomStatus;
  protected readonly statusDraft = this.profileActions.statusDraft;
  protected readonly statusPreviewText = this.profileActions.statusPreviewText;

  // Invite modal state
  protected readonly inviteSearchTerm = this.inviteState.searchTerm;
  protected readonly inviteLinkCopied = this.inviteState.linkCopied;
  protected readonly invitedFriendIds = this.inviteState.invitedFriendIds;
  protected readonly serverInviteLink = this.inviteState.link;

  // Server and channel state
  protected readonly servers = this.serverService.servers;
  protected readonly selectedServerId = this.serverService.selectedServerId;
  protected readonly selectedServer = this.serverService.selectedServer;
  protected readonly channelCategories = this.channelViewState.categories;
  protected readonly channels = this.channelViewState.channels;
  protected readonly selectedChannelName = this.channelViewState.selectedChannelName;
  protected readonly selectedChannel = this.channelViewState.selectedChannel;
  protected readonly mobileChannels = this.channelViewState.mobileChannels;
  protected readonly informationChannels = this.channelViewState.informationChannels;
  protected readonly textChannels = this.channelViewState.textChannels;
  protected readonly voiceChannels = this.channelViewState.voiceChannels;
  protected readonly connectedVoiceChannel = this.channelViewState.connectedVoiceChannel;
  protected readonly voiceConnected = this.channelViewState.voiceConnected;
  protected readonly voiceConnectionLabel = this.channelViewState.voiceConnectionLabel;
  protected readonly members = this.serverMemberState.members;
  protected readonly serverMembers = this.serverMemberState.serverMembers;

  // Friends and direct messages
  protected readonly friends = this.friendState.friends;
  protected readonly friendRows = this.friendState.rows;
  protected readonly inviteFriendRows = this.inviteState.friendRows;
  protected readonly selectedDirectMessageMember = computed(() => this.displayMemberById(this.selectedDirectMessageMemberId()));
  protected readonly selectedDirectMessageUser = this.selectedDirectMessageMember;
  protected readonly selectedProfileMember = computed(() => this.displayMemberById(this.selectedProfileMemberId()));
  protected readonly selectedProfileCanBeRemoved = computed(() => {
    const profile = this.selectedProfileMember();

    return profile ? this.canRemoveFriend(profile.id) : false;
  });
  protected readonly removeFriendCandidate = computed(() => this.displayMemberById(this.removeFriendCandidateId()));

  // Current user and permission state
  protected readonly footerStatusText = this.userControls.footerStatusText;
  protected readonly downloadAppStepCompleted = signal(false);
  protected readonly footerUserName = this.userControls.footerUserName;
  protected readonly currentUserMember = this.userControls.currentUserMember;
  protected readonly currentServerMember = this.serverMemberState.currentServerMember;
  protected readonly currentUserCanManageChannels = this.serverMemberState.currentUserCanManageChannels;
  protected readonly footerUserTag = this.userControls.footerUserTag;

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
          this.memberService.syncCurrentUser(currentUser);
          this.serverService.reconcileLeftSeedServersWithApi();
          this.serverService.refreshServerDetailsFromApi();
          this.presenceService.connect();
          this.directMessageService.loadConversationSummaries();
          this.friendState.load();
        });
      } else {
        untracked(() => {
          this.presenceService.disconnect();
          this.friendState.clear();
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
        this.channelCategoryService.loadCategoriesForServer(serverId);
        this.channelService.loadChannelsForServer(serverId);
        this.serverService.loadVoiceChannelsForServer(serverId);
      });
    });

  }

  protected selectServer(serverId: string) {
    // Close overlays before changing the main app context.
    this.directMessageSelection.clear();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeChannelSidebarOverlays();
    this.closeInviteModal();
    this.closeServerMenu();
    this.serverActions.selectServer(serverId);
  }

  protected openDiscovery(view: DiscoveryView = 'servers') {
    this.directMessageSelection.clear();
    this.closeMainViewOverlays();
    this.appNavigation.openDiscovery(view);
    this.discoveryState.resetCategory();
    this.hideRailTooltip();
  }

  protected selectDiscoveryCategory(category: string) {
    this.discoveryState.setCategory(category);
  }

  protected isDiscoveryCategoryEnabled(category: string) {
    return this.enabledDiscoveryCategories().includes(category);
  }

  protected openEvents() {
    this.directMessageSelection.clear();
    this.closeMainViewOverlays();
    this.appNavigation.openEvents(this.selectedServerId());
  }

  protected reorderServers(draggedServerId: string, targetServerId: string, position: 'before' | 'after') {
    this.serverActions.reorderServers(draggedServerId, targetServerId, position);
  }

  protected leaveSelectedServer() {
    this.closeServerMenu();
    this.closeInviteModal();
    this.closeProfile();
    this.serverActions.leaveSelectedServer();
  }

  protected selectChannel(channelName: string) {
    this.directMessageSelection.clear();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeChannelSidebarOverlays();
    this.closeInviteModal();
    this.closeServerMenu();
    this.resetServerSearch();
    this.channelService.selectChannel(this.selectedServerId(), channelName);
    this.appNavigation.openChannel(this.selectedServerId(), channelName);
  }

  protected openFriends() {
    this.directMessageSelection.clear();
    this.closeMainViewOverlays();
    this.appNavigation.openFriends();
  }

  protected setFriendFilter(filter: FriendFilter) {
    this.friendState.setFilter(filter);
    this.openFriends();
  }

  protected openDirectMessage(memberId: string) {
    this.closeFloatingOverlays();
    this.resetServerSearch();
    this.directMessageSelection.open(memberId);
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

  protected addAdminRole(memberId: string) {
    this.serverMemberState.addAdminRole(memberId);
  }

  protected removeAdminRole(memberId: string) {
    this.serverMemberState.removeAdminRole(memberId);
  }

  protected openProfile(memberId: string, source: ProfilePopoverSource = 'member-list') {
    this.closeMenus();
    this.resetServerSearch();
    this.profileActions.openProfile(memberId, source);
  }

  protected openAnchoredProfile(request: ProfileOpenRequest) {
    if (!this.displayMemberById(request.memberId)) {
      return;
    }

    this.closeMenus();
    this.resetServerSearch();
    this.profileActions.openFloatingProfile(request);
  }

  protected openMemberListProfile(event: MouseEvent, memberId: string) {
    const target = event.currentTarget;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    this.closeMenus();
    this.resetServerSearch();
    this.profileActions.openMemberListProfile({ memberId, anchor: target.getBoundingClientRect() });
  }

  protected openMemberListProfileFromRequest(request: MemberListProfileRequest) {
    this.closeMenus();
    this.resetServerSearch();
    this.profileActions.openMemberListProfile(request);
  }

  protected openDirectMessageProfileFromRequest(request: DirectMessageProfileRequest) {
    this.closeMenus();
    this.resetServerSearch();
    this.profileActions.openMemberListProfile(request);
  }

  protected openProfileByName(name: string) {
    const member = this.memberService.memberByName(name);

    if (member) {
      this.openProfile(member.id);
    }
  }

  protected canRemoveFriend(memberId: string) {
    return this.friendState.canRemoveFriend(memberId);
  }

  protected hasOutgoingFriendRequest(memberId: string) {
    return this.friendState.hasOutgoingFriendRequest(memberId);
  }

  protected memberInitials(member: MemberItem | null | undefined) {
    return memberInitials(member);
  }

  protected memberAvatarClass(member: MemberItem | null | undefined) {
    return memberAvatarClass(member);
  }

  protected serverInitials(serverName: string) {
    return serverInitials(serverName);
  }

  protected closeProfile() {
    this.profileActions.closeProfile();
  }

  protected toggleRemoveFriendMenu(memberId: string) {
    this.closeProfile();
    this.removeFriendMenuMemberId.update((openMemberId) => openMemberId === memberId ? null : memberId);
  }

  protected closeRemoveFriendMenu() {
    this.removeFriendMenuMemberId.set(null);
  }

  protected openDownloadModal() {
    this.closeFloatingOverlays();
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
    this.prepareForServerModal();
    this.serverModalMode.set('create');
    this.createServerModalVisible.set(true);
  }

  protected openEditServerModal() {
    if (!this.currentUserCanManageChannels()) {
      return;
    }

    this.prepareForServerModal();
    this.serverModalMode.set('edit');
    this.createServerModalVisible.set(true);
  }

  protected closeCreateServerModal() {
    this.createServerModalVisible.set(false);
  }

  protected openCreateChannelRequested() {
    if (!this.currentUserCanManageChannels()) {
      return;
    }

    this.closeFloatingOverlays();
    this.closeModals();
    this.hideRailTooltip();
    this.channelSidebarActions.requestCreateChannel('text');
  }

  protected closeChannelSidebarOverlays() {
    this.channelSidebarActions.requestClose();
  }

  protected closeSidebarOverlays() {
    this.closeFloatingOverlays();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeStatusModal();
    this.closeChannelSidebarOverlays();
  }

  private closeMenus() {
    this.closeUserMenu();
    this.closeServerMenu();
    this.closeRemoveFriendMenu();
  }

  private closeFloatingOverlays() {
    this.closeProfile();
    this.closeMenus();
  }

  private closeModals() {
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeStatusModal();
    this.closeInviteModal();
  }

  private closeMainViewOverlays() {
    this.closeFloatingOverlays();
    this.closeModals();
    this.closeChannelSidebarOverlays();
    this.resetServerSearch();
  }

  private prepareForServerModal() {
    this.closeFloatingOverlays();
    this.closeDownloadModal();
    this.closeStatusModal();
    this.closeInviteModal();
    this.closeChannelSidebarOverlays();
    this.hideRailTooltip();
  }

  protected openStatusModal() {
    this.profileActions.openStatusModal();
  }

  protected closeStatusModal() {
    this.profileActions.closeStatusModal();
  }

  protected openInviteModal() {
    this.closeFloatingOverlays();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeChannelSidebarOverlays();
    this.closeStatusModal();
    this.hideToolbarTooltip();
    this.inviteState.open();
  }

  protected closeInviteModal() {
    this.inviteState.close();
  }

  protected toggleServerMenu() {
    this.closeProfile();
    this.closeUserMenu();
    this.closeRemoveFriendMenu();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeChannelSidebarOverlays();
    this.closeStatusModal();
    this.serverMenuVisible.update((visible) => !visible);
  }

  protected closeServerMenu() {
    this.serverMenuVisible.set(false);
  }

  protected updateInviteSearchValue(value: string) {
    this.inviteState.updateSearch(value);
  }

  protected inviteFriend(friendId: string) {
    this.inviteState.inviteFriend(friendId);
  }

  protected joinServerFromInvite(invite: { serverId: string; serverName: string }) {
    this.closeProfile();
    this.closeInviteModal();
    this.serverActions.joinServerFromInvite(invite);
  }

  protected copyServerInviteLink() {
    this.inviteState.copyLink();
  }

  protected updateStatusDraftValue(value: string) {
    this.profileActions.updateStatusDraft(value);
  }

  protected clearStatusDraft() {
    this.profileActions.clearStatusDraft();
  }

  protected saveCustomStatus() {
    this.profileActions.saveCustomStatus();
  }

  protected deleteCustomStatus() {
    this.profileActions.deleteCustomStatus();
  }

  protected removeFriend(memberId: string) {
    this.closeRemoveFriendMenu();
    this.removeFriendCandidateId.set(memberId);
  }

  protected closeRemoveFriendModal() {
    this.removeFriendCandidateId.set(null);
  }

  protected confirmRemoveFriend() {
    const memberId = this.removeFriendCandidateId();

    if (!memberId) {
      return;
    }

    this.friendState.removeFriend(memberId, () => {
      this.closeProfile();
    });
    this.closeProfile();
    this.closeRemoveFriendModal();
  }

  protected sendFriendRequestToUsername(username: string) {
    this.friendState.sendFriendRequest(username);
  }

  protected uploadAvatar(dataUrl: string | null) {
    this.userControls.uploadAvatar(dataUrl);
  }

  protected createServer(request: CreateServerRequest) {
    this.serverActions.createServer(request, () => this.closeCreateServerModal());
  }

  protected updateServer(request: { name: string; iconDataUrl: string | null }) {
    this.serverActions.updateServer(
      this.selectedServerId(),
      request,
      () => this.closeCreateServerModal(),
    );
  }

  protected toggleUserMenu() {
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeChannelSidebarOverlays();
    this.closeInviteModal();
    this.closeServerMenu();
    this.userMenuVisible.update((visible) => !visible);
  }

  protected closeUserMenu() {
    this.userMenuVisible.set(false);
  }

  protected toggleMute() {
    this.userControls.toggleMute();
  }

  protected toggleDeafen() {
    this.userControls.toggleDeafen();
  }

  protected joinVoiceChannel(channelName: string) {
    // Store both server and channel so the selected voice state stays scoped.
    this.closeProfile();
    this.closeUserMenu();
    this.closeModals();
    this.closeChannelSidebarOverlays();
    this.voiceState.join(this.selectedServerId(), channelName, this.currentUser());
  }

  protected leaveVoiceChannel() {
    this.voiceState.leave(this.currentUser());
  }

  protected setPresence(presence: UserPresence) {
    this.userControls.setPresence(presence);
  }

  protected openUserSettings() {
    this.userMenuVisible.set(true);
  }

  protected toggleCurrentUserProfile(userId: string) {
    this.closeUserMenu();
    this.closeDownloadModal();
    this.closeCreateServerModal();
    this.closeInviteModal();

    if (this.displayMemberById(userId)) {
      this.profileActions.toggleCurrentUserProfile(userId);
    }
  }

  protected toggleMemberList() {
    this.memberListVisible.update((visible) => !visible);
  }

  protected showRailTooltip(event: Event, label: string) {
    this.tooltipState.showRailTooltip(event, label);
  }

  protected hideRailTooltip() {
    this.tooltipState.hideRailTooltip();
  }

  protected showToolbarTooltip(event: Event, label: string, placement: 'top' | 'bottom' = 'bottom') {
    this.tooltipState.showToolbarTooltip(event, label, placement);
  }

  protected hideToolbarTooltip() {
    this.tooltipState.hideToolbarTooltip();
  }

  protected resetServerSearch() {
    this.serverSearch.reset();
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
    this.closeFloatingOverlays();
    this.closeModals();
    this.userControls.logout();
  }

  private displayMemberById(memberId: string | null) {
    if (!memberId) {
      return undefined;
    }

    const currentUserMember = this.currentUserMember();

    return this.memberService.memberById(memberId) ??
      this.friends().find((friend) => friend.id === memberId) ??
      (currentUserMember?.id === memberId ? currentUserMember : undefined);
  }

}
