import { NgClass } from '@angular/common';
import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import {
  LucideCalendarDays,
  LucideChevronDown,
  LucideChevronRight,
  LucideGamepad2,
  LucideHash,
  LucideMessageSquareText,
  LucideMicOff,
  LucidePencil,
  LucidePlus,
  LucideSettings,
  LucideShield,
  LucideUsers,
  LucideVolume2,
  LucideX,
} from '@lucide/angular';
import { CreateChannelModal, CreateChannelRequest, CreateChannelType } from '../create-channel-modal/create-channel-modal';
import { AuthUser } from '../../models/auth.model';
import { ChannelCategoryItem, ChannelCategoryKind } from '../../models/channel-category.model';
import { ChannelItem } from '../../models/channel.model';
import { MemberItem } from '../../models/member.model';
import { AppNavigation } from '../../services/app-navigation';
import { Channel } from '../../services/channel';
import { ChannelCategory } from '../../services/channel-category';
import { VoiceParticipant } from '../../services/chat-hub';
import { Member } from '../../services/member';
import { ServerService } from '../../services/server';
import { ServerSearch } from '../../services/server-search';
import { ChannelSidebarActions } from '../../services/channel-sidebar-actions';
import { VoiceState } from '../../services/voice-state';

type ChannelModalMode = 'create' | 'edit';

type CategoryContextMenu = {
  categoryKind: ChannelCategoryKind;
  left: number;
  top: number;
};

@Component({
  selector: 'app-channel-sidebar',
  imports: [
    NgClass,
    CreateChannelModal,
    LucideCalendarDays,
    LucideChevronDown,
    LucideChevronRight,
    LucideGamepad2,
    LucideHash,
    LucideMessageSquareText,
    LucideMicOff,
    LucidePencil,
    LucidePlus,
    LucideSettings,
    LucideShield,
    LucideUsers,
    LucideVolume2,
    LucideX,
  ],
  templateUrl: './channel-sidebar.html',
})
export class ChannelSidebar {
  private readonly appNavigation = inject(AppNavigation);
  private readonly channelService = inject(Channel);
  private readonly channelCategoryService = inject(ChannelCategory);
  private readonly memberService = inject(Member);
  private readonly serverSearch = inject(ServerSearch);
  private readonly serverService = inject(ServerService);
  private readonly sidebarActions = inject(ChannelSidebarActions);
  private readonly voiceState = inject(VoiceState);
  private lastCreateChannelRequestId = 0;
  private lastCloseRequestId = 0;

  readonly mainView = input.required<'server' | 'events'>();
  readonly selectedServerId = input.required<string>();
  readonly selectedServerName = input.required<string>();
  readonly selectedChannelName = input.required<string>();
  readonly channels = input.required<ChannelItem[]>();
  readonly voiceChannels = input.required<string[]>();
  readonly currentUser = input<AuthUser | null>(null);
  readonly canManageChannels = input(false);

  readonly eventsOpened = output<void>();
  readonly inviteOpened = output<void>();
  readonly sidebarActionStarted = output<void>();

  protected readonly informationChannelsCollapsed = signal(false);
  protected readonly textChannelsCollapsed = signal(false);
  protected readonly voiceChannelsCollapsed = signal(false);
  protected readonly categoryContextMenu = signal<CategoryContextMenu | null>(null);
  protected readonly selectedCategoryKind = signal<ChannelCategoryKind | null>(null);
  protected readonly editCategoryModalVisible = signal(false);
  protected readonly deleteCategoryModalVisible = signal(false);
  protected readonly categoryNameDraft = signal('');

  protected readonly createChannelModalVisible = signal(false);
  protected readonly channelModalMode = signal<ChannelModalMode>('create');
  protected readonly createChannelInitialType = signal<CreateChannelType>('text');
  protected readonly createChannelSectionLabel = signal('Text Channels');
  protected readonly editingChannelName = signal('');
  protected readonly editingChannelType = signal<CreateChannelType>('text');

  protected readonly informationChannels = computed(() => {
    const category = this.channelCategoryForKind('information');

    if (category) {
      return this.channels().filter((channel) => channel.categoryId === category.id);
    }

    if (this.channelCategoryService.categoriesLoadedForServer(this.selectedServerId())) {
      return [];
    }

    return this.channels().filter((channel) => ['welcome-and-rules', 'notes-resources'].includes(channel.name));
  });

  protected readonly textChannels = computed(() => {
    const textCategory = this.channelCategoryForKind('text');
    const informationCategory = this.channelCategoryForKind('information');

    if (textCategory) {
      return this.channels().filter((channel) => {
        return channel.categoryId === textCategory.id || (channel.categoryId == null && channel.serverId === this.selectedServerId());
      });
    }

    if (this.channelCategoryService.categoriesLoadedForServer(this.selectedServerId())) {
      return this.channels().filter((channel) => channel.categoryId !== informationCategory?.id);
    }

    const informationChannelNames = new Set(this.informationChannels().map((channel) => channel.name));
    return this.channels().filter((channel) => !informationChannelNames.has(channel.name));
  });

  protected readonly connectedVoiceChannel = computed(() => {
    return this.voiceState.connectedChannelFor(this.selectedServerId());
  });

  constructor() {
    effect(() => {
      const request = this.sidebarActions.createChannelRequest();

      if (!request || request.id === this.lastCreateChannelRequestId) {
        return;
      }

      this.lastCreateChannelRequestId = request.id;
      queueMicrotask(() => this.openCreateChannelModal(request.type));
    });

    effect(() => {
      const requestId = this.sidebarActions.closeRequest();

      if (requestId === this.lastCloseRequestId) {
        return;
      }

      this.lastCloseRequestId = requestId;
      queueMicrotask(() => {
        this.closeCreateChannelModal();
        this.closeCategoryContextMenu();
        this.closeEditCategoryModal();
        this.closeDeleteCategoryModal();
      });
    });
  }

  protected openEvents() {
    this.eventsOpened.emit();
  }

  protected selectChannel(channelName: string) {
    this.sidebarActionStarted.emit();
    this.closeCreateChannelModal();
    this.closeCategoryContextMenu();
    this.serverSearch.reset();
    this.channelService.selectChannel(this.selectedServerId(), channelName);
    this.appNavigation.openChannel(this.selectedServerId(), channelName);
  }

  protected openInviteModal() {
    this.sidebarActionStarted.emit();
    this.inviteOpened.emit();
  }

  protected openCreateChannelModal(type: CreateChannelType) {
    if (!this.canManageChannels()) {
      return;
    }

    this.sidebarActionStarted.emit();
    this.closeCreateChannelModal();
    this.closeCategoryContextMenu();
    this.channelModalMode.set('create');
    this.editingChannelName.set('');
    this.editingChannelType.set(type);
    this.createChannelInitialType.set(type);
    this.createChannelSectionLabel.set(type === 'voice' ? 'Voice Channels' : 'Text Channels');
    this.createChannelModalVisible.set(true);
  }

  protected openEditChannelModal(channelName: string, sectionLabel: string, type: CreateChannelType = 'text') {
    if (!this.canManageChannels()) {
      return;
    }

    this.sidebarActionStarted.emit();
    this.closeCreateChannelModal();
    this.closeCategoryContextMenu();
    this.channelModalMode.set('edit');
    this.editingChannelName.set(channelName);
    this.editingChannelType.set(type);
    this.createChannelInitialType.set(type);
    this.createChannelSectionLabel.set(sectionLabel);
    this.createChannelModalVisible.set(true);
  }

  protected closeCreateChannelModal() {
    this.createChannelModalVisible.set(false);
  }

  protected createChannel(request: CreateChannelRequest) {
    if (request.type === 'voice') {
      this.serverService.addVoiceChannelToCategory(
        this.selectedServerId(),
        request.name,
        this.channelCategoryForKind('voice')?.id,
        () => this.closeCreateChannelModal(),
      );
      return;
    }

    this.channelService.addTextChannelToCategory(
      this.selectedServerId(),
      this.selectedServerName(),
      request.name,
      this.channelCategoryForKind('text')?.id,
      () => {
        this.closeCreateChannelModal();
        this.appNavigation.openChannel(this.selectedServerId(), this.selectedChannelName());
      },
    );
  }

  protected renameChannel(name: string) {
    const oldName = this.editingChannelName();

    if (!oldName) {
      return;
    }

    if (this.editingChannelType() === 'voice') {
      this.serverService.renameVoiceChannel(
        this.selectedServerId(),
        oldName,
        name,
        () => this.closeCreateChannelModal(),
      );
      return;
    }

    this.channelService.renameTextChannel(
      this.selectedServerId(),
      oldName,
      name,
      this.selectedServerName(),
      () => {
        this.closeCreateChannelModal();
        this.appNavigation.openChannel(this.selectedServerId(), this.selectedChannelName());
      },
    );
  }

  protected joinVoiceChannel(channelName: string) {
    this.sidebarActionStarted.emit();
    this.closeCreateChannelModal();
    this.closeCategoryContextMenu();
    this.voiceState.join(this.selectedServerId(), channelName, this.currentUser());
  }

  protected toggleInformationChannelsCollapsed() {
    this.informationChannelsCollapsed.update((collapsed) => !collapsed);
  }

  protected toggleTextChannelsCollapsed() {
    this.textChannelsCollapsed.update((collapsed) => !collapsed);
  }

  protected toggleVoiceChannelsCollapsed() {
    this.voiceChannelsCollapsed.update((collapsed) => !collapsed);
  }

  protected openCategoryContextMenu(event: MouseEvent, categoryKind: ChannelCategoryKind) {
    event.preventDefault();

    if (!this.canManageChannels() || !this.channelCategoryForKind(categoryKind)) {
      return;
    }

    this.sidebarActionStarted.emit();
    this.selectedCategoryKind.set(categoryKind);
    this.categoryContextMenu.set({
      categoryKind,
      left: event.clientX,
      top: event.clientY,
    });
  }

  protected closeCategoryContextMenu() {
    this.categoryContextMenu.set(null);
  }

  protected openEditCategoryModal(categoryKind: ChannelCategoryKind) {
    this.selectedCategoryKind.set(categoryKind);
    this.categoryNameDraft.set(this.channelCategoryLabel(categoryKind));
    this.closeCategoryContextMenu();
    this.editCategoryModalVisible.set(true);
  }

  protected closeEditCategoryModal() {
    this.editCategoryModalVisible.set(false);
  }

  protected openDeleteCategoryModal(categoryKind: ChannelCategoryKind) {
    this.selectedCategoryKind.set(categoryKind);
    this.closeCategoryContextMenu();
    this.deleteCategoryModalVisible.set(true);
  }

  protected closeDeleteCategoryModal() {
    this.deleteCategoryModalVisible.set(false);
  }

  protected updateCategoryNameDraft(event: Event) {
    const target = event.target;

    if (target instanceof HTMLInputElement) {
      this.categoryNameDraft.set(target.value);
    }
  }

  protected saveCategoryName() {
    const category = this.selectedCategory();
    const name = this.categoryNameDraft().trim();

    if (!category || !name) {
      return;
    }

    this.channelCategoryService.updateCategory(
      this.selectedServerId(),
      category.id,
      name,
      () => this.closeEditCategoryModal(),
    );
  }

  protected deleteSelectedCategory() {
    const category = this.selectedCategory();

    if (!category) {
      return;
    }

    this.channelCategoryService.deleteCategory(
      this.selectedServerId(),
      category.id,
      () => {
        this.channelCategoryService.loadCategoriesForServer(this.selectedServerId());
        this.channelService.loadChannelsForServer(this.selectedServerId());
        this.serverService.loadVoiceChannelsForServer(this.selectedServerId());
        this.closeDeleteCategoryModal();
      },
    );
  }

  protected channelCategoryLabel(categoryKind: ChannelCategoryKind) {
    return this.channelCategoryForKind(categoryKind)?.name ?? this.defaultChannelCategoryLabel(categoryKind);
  }

  protected channelCategoryDeleted(categoryKind: ChannelCategoryKind) {
    if (!this.channelCategoryService.categoriesLoadedForServer(this.selectedServerId())) {
      return false;
    }

    const category = this.channelCategoryForKind(categoryKind);

    if (category) {
      return false;
    }

    return categoryKind === 'information'
      ? this.informationChannels().length === 0
      : categoryKind === 'text'
        ? this.textChannels().length === 0
        : this.voiceChannels().length === 0;
  }

  protected selectedCategory() {
    const categoryKind = this.selectedCategoryKind();

    return categoryKind ? this.channelCategoryForKind(categoryKind) : undefined;
  }

  protected channelCategoryForKind(categoryKind: ChannelCategoryKind): ChannelCategoryItem | undefined {
    return this.channelCategoryService.categoryForKind(this.selectedServerId(), categoryKind);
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

  protected memberAvatarClass(member: MemberItem | null | undefined) {
    if (!member) {
      return 'bg-zinc-500';
    }

    const avatarClasses = ['bg-yellow-400', 'bg-indigo-400', 'bg-amber-400', 'bg-zinc-500', 'bg-rose-400'];
    const charTotal = [...member.id].reduce((total, char) => total + char.charCodeAt(0), 0);

    return avatarClasses[charTotal % avatarClasses.length];
  }

  private defaultChannelCategoryLabel(categoryKind: ChannelCategoryKind) {
    return categoryKind === 'information'
      ? 'Information'
      : categoryKind === 'text'
        ? 'Text Channels'
        : 'Voice Channels';
  }
}
