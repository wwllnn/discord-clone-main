import { NgClass, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, HostListener, inject, input, output, signal, untracked, viewChild } from '@angular/core';
import {
  LucideBell,
  LucideChartNoAxesColumn,
  LucideCheck,
  LucideChevronRight,
  LucideCopy,
  LucideFileText,
  LucideForward,
  LucideLayoutGrid,
  LucideLink2,
  LucideMessageCircleMore,
  LucideMessageSquare,
  LucideMoreHorizontal,
  LucidePencil,
  LucidePin,
  LucidePlus,
  LucideReply,
  LucideSearch,
  LucideSmile,
  LucideSticker,
  LucideTrash2,
  LucideUpload,
  LucideVolume2,
  LucideX,
} from '@lucide/angular';
import { AuthUser } from '../../models/auth.model';
import { ChannelItem } from '../../models/channel.model';
import { GifPreview, GifSearchResult } from '../../models/gif.model';
import { MemberItem } from '../../models/member.model';
import { ChatMessage, DirectMessage, MessageReaction } from '../../models/message.model';
import { DirectMessageService } from '../../services/direct-message';
import { GifService } from '../../services/gif';
import { Member } from '../../services/member';
import { Message } from '../../services/message';

type MessagePaneMode = 'server' | 'dm';
type MessageMenuPosition = {
  top: number;
  right: number;
};
type MessageLike = ChatMessage | DirectMessage;
type GroupedMessage<TMessage extends MessageLike> = {
  message: TMessage;
  compact: boolean;
  showDateDivider: boolean;
  dateLabel: string;
};
type ParsedMessageTime = {
  dateKey: string;
  minutes: number;
};
type ServerInvitePreview = {
  link: string;
  serverId: string;
  serverName: string;
  memberCount: number;
  initials: string;
};
type MediaPickerPosition = 'server' | 'dm';
type MediaPickerTab = 'gifs' | 'stickers' | 'emoji' | 'kaomoji';
type EmojiItem = {
  symbol: string;
  name: string;
};
type EmojiGroup = {
  name: string;
  emojis: EmojiItem[];
};
export type ProfileOpenRequest = {
  memberId: string;
  anchor: DOMRect;
};

const emojiGroups: EmojiGroup[] = [
  {
    name: 'Frequently Used',
    emojis: [
      { symbol: '😀', name: 'grinning face' },
      { symbol: '😂', name: 'face with tears of joy' },
      { symbol: '🤣', name: 'rolling on the floor laughing' },
      { symbol: '😊', name: 'smiling face' },
      { symbol: '😍', name: 'heart eyes' },
      { symbol: '🥳', name: 'partying face' },
      { symbol: '😭', name: 'loudly crying' },
      { symbol: '😎', name: 'cool sunglasses' },
      { symbol: '😤', name: 'triumph' },
      { symbol: '😳', name: 'flushed' },
      { symbol: '😴', name: 'sleeping' },
      { symbol: '🤔', name: 'thinking' },
      { symbol: '😅', name: 'sweat smile' },
      { symbol: '🙃', name: 'upside down' },
      { symbol: '😇', name: 'innocent' },
      { symbol: '🤯', name: 'mind blown' },
    ],
  },
  {
    name: 'People',
    emojis: [
      { symbol: '👍', name: 'thumbs up' },
      { symbol: '👎', name: 'thumbs down' },
      { symbol: '👏', name: 'clap' },
      { symbol: '🙌', name: 'raised hands' },
      { symbol: '🙏', name: 'pray' },
      { symbol: '🤝', name: 'handshake' },
      { symbol: '💪', name: 'muscle' },
      { symbol: '👀', name: 'eyes' },
      { symbol: '🫡', name: 'salute' },
      { symbol: '🤌', name: 'pinched fingers' },
      { symbol: '✌️', name: 'peace' },
      { symbol: '👌', name: 'ok hand' },
      { symbol: '🤟', name: 'love you gesture' },
      { symbol: '👋', name: 'wave' },
      { symbol: '🫶', name: 'heart hands' },
      { symbol: '🫠', name: 'melting face' },
    ],
  },
  {
    name: 'Symbols',
    emojis: [
      { symbol: '❤️', name: 'red heart' },
      { symbol: '💙', name: 'blue heart' },
      { symbol: '💜', name: 'purple heart' },
      { symbol: '💚', name: 'green heart' },
      { symbol: '🔥', name: 'fire' },
      { symbol: '✨', name: 'sparkles' },
      { symbol: '⭐', name: 'star' },
      { symbol: '💯', name: 'hundred' },
      { symbol: '✅', name: 'check mark' },
      { symbol: '❌', name: 'cross mark' },
      { symbol: '⚠️', name: 'warning' },
      { symbol: '🎉', name: 'party popper' },
      { symbol: '💀', name: 'skull' },
      { symbol: '💤', name: 'zzz' },
      { symbol: '🔔', name: 'bell' },
      { symbol: '📌', name: 'pin' },
    ],
  },
  {
    name: 'Activities',
    emojis: [
      { symbol: '🎮', name: 'video game' },
      { symbol: '🎧', name: 'headphones' },
      { symbol: '🎵', name: 'music note' },
      { symbol: '🎨', name: 'art palette' },
      { symbol: '📚', name: 'books' },
      { symbol: '💻', name: 'laptop' },
      { symbol: '🚀', name: 'rocket' },
      { symbol: '🏆', name: 'trophy' },
      { symbol: '⚽', name: 'soccer' },
      { symbol: '🏀', name: 'basketball' },
      { symbol: '🍕', name: 'pizza' },
      { symbol: '☕', name: 'coffee' },
      { symbol: '🍜', name: 'ramen' },
      { symbol: '🍓', name: 'strawberry' },
      { symbol: '🌙', name: 'moon' },
      { symbol: '☀️', name: 'sun' },
    ],
  },
];

const stickerOptions: EmojiItem[] = [
  { symbol: '🤖', name: 'wumpus wave' },
  { symbol: '🥳', name: 'party' },
  { symbol: '😭', name: 'crying' },
  { symbol: '🔥', name: 'fire' },
  { symbol: '💀', name: 'skull' },
  { symbol: '✨', name: 'sparkles' },
];

const kaomojiOptions: EmojiItem[] = [
  { symbol: '^_^', name: 'happy' },
  { symbol: '(╯°□°）╯︵ ┻━┻', name: 'table flip' },
  { symbol: '¯\\_(ツ)_/¯', name: 'shrug' },
  { symbol: '(づ｡◕‿‿◕｡)づ', name: 'hug' },
  { symbol: '( •_•)>⌐■-■', name: 'deal with it' },
  { symbol: '(ง\'̀-\'́)ง', name: 'fight' },
];

const kaomojiGroups: EmojiGroup[] = [
  {
    name: 'Wave',
    emojis: [
      { symbol: 'ヾ(＾-＾)ノ', name: 'friendly wave' },
      { symbol: '＼(＾▽＾)／', name: 'big wave' },
      { symbol: 'ヾ(＾∇＾)', name: 'hello wave' },
      { symbol: '|･ω･)ﾉ', name: 'peek wave' },
      { symbol: '☆ﾐ(o*･ω･)ﾉ', name: 'star wave' },
      { symbol: '(.･ω･.)ﾉ♡', name: 'heart wave' },
    ],
  },
  {
    name: 'Happy',
    emojis: [
      { symbol: '^▽^', name: 'happy' },
      { symbol: '‹‹\\(๑꒪ꇴ꒪๑)/››', name: 'happy dance' },
      { symbol: '((o(*°▽°*)o))', name: 'bouncy happy' },
      { symbol: '(◕‿◕)', name: 'smile' },
      { symbol: '૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა', name: 'soft happy' },
      { symbol: '(⌒▽⌒)', name: 'big smile' },
      { symbol: '໒(＾ᴥ＾)७', name: 'cheerful' },
      { symbol: '(งᵔᗜᵔ)ง', name: 'happy dance' },
    ],
  },
  {
    name: 'Excited',
    emojis: [
      { symbol: '(๑˃ᴗ˂)ﻭ', name: 'excited yes' },
      { symbol: 'ᕕ( ᐛ )ᕗ', name: 'excited run' },
      { symbol: '(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧', name: 'excited sparkle' },
      { symbol: '(☆▽☆)', name: 'star eyes' },
      { symbol: '(ง’̀-’́)ง', name: 'fired up' },
      { symbol: '(/≧▽≦)/', name: 'yay' },
      { symbol: 'ʕっ•ᴥ•ʔっ', name: 'excited hug' },
      { symbol: '＼(≧▽≦)／', name: 'super excited' },
    ],
  },
  {
    name: 'Cute',
    emojis: [
      { symbol: '(づ｡◕‿‿◕｡)づ', name: 'cute hug' },
      { symbol: '(｡♥‿♥｡)', name: 'cute love' },
      { symbol: '(๑•́ ₃ •̀๑)', name: 'cute pout' },
      { symbol: '(=^･ω･^=)', name: 'cat smile' },
      { symbol: '(⁄ ⁄>⁄ ▽ ⁄<⁄ ⁄)', name: 'shy' },
      { symbol: 'ʕ•ᴥ•ʔ', name: 'bear' },
      { symbol: '(｡•̀ᴗ-)✧', name: 'wink' },
      { symbol: '(,,>﹏<,,)', name: 'bashful' },
      { symbol: 'ฅ^•ﻌ•^ฅ', name: 'cat paws' },
      { symbol: 'ʕ•ᴥ•ʔ?', name: 'curious bear' },
      { symbol: '(ﾉ≧ڡ≦)', name: 'cute snack' },
      { symbol: '(｡･ω･｡)', name: 'cute smile' },
      { symbol: '|づ´ω`)づ', name: 'cute reaching hug' },
      { symbol: 'ξ 〃ᵕ〃Ʒ', name: 'cute blush' },
      { symbol: '╰(つ◕_◕)つ', name: 'cute arms' },
      { symbol: '⊂(◕_◕⊂)', name: 'cute hug arms' },
    ],
  },
  {
    name: 'Love',
    emojis: [
      { symbol: '(｡♥‿♥｡)', name: 'heart eyes' },
      { symbol: '(♡˙︶˙♡)', name: 'heart smile' },
      { symbol: '(灬º‿º灬)♡', name: 'blushing heart' },
      { symbol: '(◕‿◕)♡', name: 'sweet heart' },
      { symbol: '♡(≧∇≦)♡', name: 'excited love' },
      { symbol: '(っ˘з(˘⌣˘ )♡', name: 'kiss' },
      { symbol: '(ㅅ´ ˘ `)♡', name: 'thankful love' },
      { symbol: '(ㅅ˘ㅂ˘)♡', name: 'happy love' },
    ],
  },
  {
    name: 'Cool',
    emojis: [
      { symbol: '(｡•̀ᴗ-)✧', name: 'cool wink' },
      { symbol: '(⌐■_■)', name: 'sunglasses' },
      { symbol: 'ᕙ(⇀‸↼‶)ᕗ', name: 'strong cool' },
      { symbol: '(ง’̀-’́)ง', name: 'ready' },
      { symbol: '(¬‿¬)✧', name: 'smug sparkle' },
      { symbol: '(☞ﾟヮﾟ)☞', name: 'point cool' },
      { symbol: '( ͡° ͜ʖ ͡°)', name: 'cool face' },
      { symbol: '(ಠ_ಠ)', name: 'serious stare' },
    ],
  },
  {
    name: 'Mood',
    emojis: [
      { symbol: '¯\\_(ツ)_/¯', name: 'shrug' },
      { symbol: '(╯°□°）╯︵ ┻━┻', name: 'table flip' },
      { symbol: '┬─┬ノ( º _ ºノ)', name: 'put table back' },
      { symbol: '(¬_¬)', name: 'side eye' },
      { symbol: '( •_•)>⌐■-■', name: 'deal with it' },
      { symbol: '(－‸ლ)', name: 'facepalm' },
      { symbol: '(；￣Д￣)', name: 'stressed' },
      { symbol: '(￣o￣) zzZZzzZZ', name: 'sleepy' },
    ],
  },
];

@Component({
  selector: 'app-message-pane',
  imports: [
    NgClass,
    NgTemplateOutlet,
    LucideBell,
    LucideChartNoAxesColumn,
    LucideCheck,
    LucideChevronRight,
    LucideCopy,
    LucideFileText,
    LucideForward,
    LucideLayoutGrid,
    LucideLink2,
    LucideMessageCircleMore,
    LucideMessageSquare,
    LucideMoreHorizontal,
    LucidePencil,
    LucidePin,
    LucidePlus,
    LucideReply,
    LucideSearch,
    LucideSmile,
    LucideSticker,
    LucideTrash2,
    LucideUpload,
    LucideVolume2,
    LucideX,
  ],
  templateUrl: './message-pane.html',
  // The parent flex column should lay out this component's scroll area and form directly.
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MessagePane {
  private readonly messageService = inject(Message);
  private readonly directMessageService = inject(DirectMessageService);
  private readonly gifService = inject(GifService);
  private readonly memberService = inject(Member);
  private readonly messageScrollArea = viewChild<ElementRef<HTMLElement>>('messageScrollArea');
  private loadedThreadKey: string | null = null;

  readonly mode = input.required<MessagePaneMode>();
  readonly serverId = input.required<string>();
  readonly serverName = input.required<string>();
  readonly channel = input.required<ChannelItem>();
  readonly directUser = input<MemberItem | null | undefined>(null);
  readonly directUserIsFriend = input(false);
  readonly directUserFriendRequestPending = input(false);
  readonly currentUser = input<AuthUser | null>(null);
  readonly downloadAppStepCompleted = input(false);

  readonly inviteModalOpened = output<void>();
  readonly downloadModalOpened = output<void>();
  readonly profileOpened = output<ProfileOpenRequest>();
  readonly friendRemoved = output<string>();
  readonly friendRequested = output<string>();
  readonly serverInviteJoined = output<{ serverId: string; serverName: string }>();

  readonly messagePaneReady = signal(false);
  readonly messages = computed(() => this.messageService.messagesForChannel(this.serverId(), this.channel().name));
  readonly directMessages = computed(() => this.directMessageService.messagesForUser(this.directUser()?.id ?? null));
  readonly groupedMessages = computed(() => this.groupMessages(this.messages()));
  readonly groupedDirectMessages = computed(() => this.groupMessages(this.directMessages()));
  readonly generalWelcomeVisible = computed(() => this.mode() === 'server' && this.channel().name === 'general');
  readonly hasChannelMessages = computed(() => this.messages().length > 0);
  readonly openMessageMenuId = signal<number | null>(null);
  readonly directFriendActionsOpen = signal(false);
  readonly messageMenuPosition = signal<MessageMenuPosition>({ top: 0, right: 0 });
  readonly deleteConfirmMessage = signal<MessageLike | null>(null);
  readonly attachMenuOpen = signal(false);
  readonly mediaPickerOpen = signal(false);
  readonly mediaPickerPosition = signal<MediaPickerPosition>('server');
  readonly mediaPickerTab = signal<MediaPickerTab>('gifs');
  readonly gifSearchQuery = signal('excited');
  readonly gifResults = signal<GifSearchResult[]>([]);
  readonly gifLoading = signal(false);
  readonly emojiSearchQuery = signal('');
  readonly stickerSearchQuery = signal('');
  readonly kaomojiSearchQuery = signal('');
  readonly stickerOptions = stickerOptions;
  readonly kaomojiOptions = kaomojiOptions;
  readonly mediaSearchValue = computed(() => {
    switch (this.mediaPickerTab()) {
      case 'gifs':
        return this.gifSearchQuery();
      case 'stickers':
        return this.stickerSearchQuery();
      case 'emoji':
        return this.emojiSearchQuery();
      case 'kaomoji':
        return this.kaomojiSearchQuery();
    }
  });
  readonly mediaSearchPlaceholder = computed(() => {
    switch (this.mediaPickerTab()) {
      case 'gifs':
        return 'Search GIPHY';
      case 'stickers':
        return 'Find the perfect sticker';
      case 'emoji':
        return 'Search emojis';
      case 'kaomoji':
        return 'Search kaomoji';
    }
  });
  readonly filteredStickerOptions = computed(() => {
    return this.filterEmojiItems(stickerOptions, this.stickerSearchQuery());
  });
  readonly filteredKaomojiGroups = computed(() => {
    const query = this.kaomojiSearchQuery().trim().toLowerCase();

    if (!query) {
      return kaomojiGroups;
    }

    return kaomojiGroups
      .map((group) => ({
        ...group,
        emojis: this.filterEmojiItems(group.emojis, query),
      }))
      .filter((group) => group.emojis.length > 0);
  });
  readonly filteredEmojiGroups = computed(() => {
    const query = this.emojiSearchQuery().trim().toLowerCase();

    if (!query) {
      return emojiGroups;
    }

    return emojiGroups
      .map((group) => ({
        ...group,
        emojis: group.emojis.filter((emoji) => {
          return emoji.name.includes(query) || emoji.symbol.includes(query);
        }),
      }))
      .filter((group) => group.emojis.length > 0);
  });
  readonly inputCharCount = signal(0);
  readonly nearCharLimit = computed(() => this.inputCharCount() >= 1800);
  readonly overCharLimit = computed(() => this.inputCharCount() > 2000);

  constructor() {
    effect(() => {
      const mode = this.mode();

      if (mode === 'server') {
        const serverId = this.serverId();
        const channelName = this.channel().name;
        const threadKey = `server:${serverId}:${channelName}`;

        if (this.loadedThreadKey === threadKey) {
          return;
        }

        this.loadedThreadKey = threadKey;
        this.messagePaneReady.set(false);
        untracked(() => {
          this.messageService.loadMessagesFromApi(serverId, channelName, () => {
            this.scrollMessagesToBottom('auto', true);
          });
        });
        return;
      }

      const directUserId = this.directUser()?.id;

      if (directUserId) {
        const threadKey = `dm:${directUserId}`;

        if (this.loadedThreadKey === threadKey) {
          return;
        }

        this.loadedThreadKey = threadKey;
        this.messagePaneReady.set(false);
        untracked(() => {
          this.directMessageService.loadMessagesFromApi(directUserId, () => {
            this.scrollMessagesToBottom('auto', true);
          });
        });
        return;
      }

      this.loadedThreadKey = null;
      this.messagePaneReady.set(true);
    });

    // Scroll to bottom when a new message arrives (from another user via SignalR),
    // but only if the user is already near the bottom of the scroll area.
    effect(() => {
      const mode = this.mode();
      const count = mode === 'server' ? this.messages().length : this.directMessages().length;

      untracked(() => {
        if (!this.messagePaneReady() || count === 0) return;
        const scrollArea = this.messageScrollArea()?.nativeElement;
        if (!scrollArea) return;
        const distanceFromBottom = scrollArea.scrollHeight - scrollArea.scrollTop - scrollArea.clientHeight;
        if (distanceFromBottom <= 150) {
          this.scrollMessagesToBottom('smooth');
        }
      });
    });
  }

  sendMessage(textarea: HTMLTextAreaElement) {
    if (this.overCharLimit()) {
      return;
    }

    const currentUser = this.currentUser();

    if (!currentUser) {
      return;
    }

    const didSend = this.mode() === 'server'
      ? this.messageService.addMessage(this.serverId(), this.channel().name, textarea.value, currentUser)
      : this.directMessageService.addMessage(this.directUser()?.id ?? null, textarea.value, currentUser);

    if (didSend) {
      textarea.value = '';
      textarea.style.height = 'auto';
      this.inputCharCount.set(0);
      this.scrollMessagesToBottom('auto');
    }
  }

  onMessageInput(event: Event) {
    const textarea = event.target as HTMLTextAreaElement;
    this.inputCharCount.set(textarea.value.length);
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 300)}px`;
  }

  handleMessageKeydown(event: KeyboardEvent, textarea: HTMLTextAreaElement) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage(textarea);
    }
  }

  handleMessageScroll() {
    const scrollArea = this.messageScrollArea()?.nativeElement;

    if (!scrollArea || scrollArea.scrollTop > 24) {
      return;
    }

    const previousScrollHeight = scrollArea.scrollHeight;
    const restoreScrollPosition = (loadedCount: number) => {
      if (loadedCount === 0) {
        return;
      }

      requestAnimationFrame(() => {
        scrollArea.scrollTop = scrollArea.scrollHeight - previousScrollHeight;
      });
    };

    if (this.mode() === 'server') {
      this.messageService.loadOlderMessagesFromApi(this.serverId(), this.channel().name, restoreScrollPosition);
      return;
    }

    const directUserId = this.directUser()?.id;

    if (directUserId) {
      this.directMessageService.loadOlderMessagesFromApi(directUserId, restoreScrollPosition);
    }
  }

  reactToMessage(messageId: number, emoji: string) {
    const currentUser = this.currentUser();

    if (!currentUser) {
      return;
    }

    if (this.mode() === 'server') {
      this.messageService.toggleReaction(messageId, emoji, currentUser.id);
      return;
    }

    this.directMessageService.toggleReaction(messageId, emoji, currentUser.id);
  }

  reactToMessageFromToolbar(event: MouseEvent, messageId: number, emoji: string) {
    this.reactToMessage(messageId, emoji);

    if (event.currentTarget instanceof HTMLElement) {
      event.currentTarget.blur();
    }
  }

  reactToMessageFromMenu(messageId: number, emoji: string) {
    this.reactToMessage(messageId, emoji);
    this.closeMessageMenu();
  }

  toggleMessageMenu(event: MouseEvent, messageId: number) {
    event.stopPropagation();
    const button = event.currentTarget as HTMLElement;

    if (this.openMessageMenuId() === messageId) {
      this.closeMessageMenu();
      return;
    }

    this.messageMenuPosition.set(this.calculateMessageMenuPosition(button, 552));
    this.openMessageMenuId.set(messageId);

    requestAnimationFrame(() => {
      const menu = document.querySelector<HTMLElement>(`[data-message-menu-id="${messageId}"]`);

      if (menu && this.openMessageMenuId() === messageId) {
        this.messageMenuPosition.set(this.calculateMessageMenuPosition(button, menu.offsetHeight));
      }
    });
  }

  closeMessageMenu() {
    this.openMessageMenuId.set(null);
  }

  toggleDirectFriendActions(event: MouseEvent) {
    event.stopPropagation();
    this.directFriendActionsOpen.update((open) => !open);
  }

  removeDirectFriend(event: MouseEvent, memberId: string) {
    event.stopPropagation();
    this.directFriendActionsOpen.set(false);
    this.friendRemoved.emit(memberId);
  }

  toggleAttachMenu(event: MouseEvent) {
    event.stopPropagation();
    this.closeMediaPicker();
    this.attachMenuOpen.update((open) => !open);
  }

  closeAttachMenu() {
    this.attachMenuOpen.set(false);
  }

  toggleGifPicker(event: MouseEvent, position: MediaPickerPosition) {
    this.toggleMediaPicker(event, position, 'gifs');
  }

  toggleEmojiPicker(event: MouseEvent, position: MediaPickerPosition) {
    this.toggleMediaPicker(event, position, 'emoji');
  }

  toggleStickerPicker(event: MouseEvent, position: MediaPickerPosition) {
    this.toggleMediaPicker(event, position, 'stickers');
  }

  toggleKaomojiPicker(event: MouseEvent, position: MediaPickerPosition) {
    this.toggleMediaPicker(event, position, 'kaomoji');
  }

  toggleMediaPicker(event: MouseEvent, position: MediaPickerPosition, tab: MediaPickerTab) {
    event.stopPropagation();
    const wasOpen = this.mediaPickerOpen();
    const previousPosition = this.mediaPickerPosition();
    const previousTab = this.mediaPickerTab();
    this.closeAttachMenu();
    this.mediaPickerPosition.set(position);
    this.mediaPickerTab.set(tab);
    this.mediaPickerOpen.set(!wasOpen || previousPosition !== position || previousTab !== tab);

    if (this.mediaPickerOpen() && tab === 'gifs' && this.gifResults().length === 0) {
      this.searchGifs();
    }
  }

  selectMediaPickerTab(tab: MediaPickerTab) {
    this.mediaPickerTab.set(tab);

    if (tab === 'gifs' && this.gifResults().length === 0) {
      this.searchGifs();
    }
  }

  closeMediaPicker() {
    this.mediaPickerOpen.set(false);
  }

  updateMediaSearch(event: Event) {
    const target = event.target;

    if (!(target instanceof HTMLInputElement)) {
      return;
    }

    switch (this.mediaPickerTab()) {
      case 'gifs':
        this.gifSearchQuery.set(target.value);
        return;
      case 'stickers':
        this.stickerSearchQuery.set(target.value);
        return;
      case 'emoji':
        this.emojiSearchQuery.set(target.value);
        return;
      case 'kaomoji':
        this.kaomojiSearchQuery.set(target.value);
        return;
    }
  }

  submitMediaSearch() {
    if (this.mediaPickerTab() === 'gifs') {
      this.searchGifs();
    }
  }

  updateEmojiSearch(event: Event) {
    const target = event.target;

    if (target instanceof HTMLInputElement) {
      this.emojiSearchQuery.set(target.value);
    }
  }

  insertEmoji(textarea: HTMLTextAreaElement, emoji: string) {
    const selectionStart = textarea.selectionStart ?? textarea.value.length;
    const selectionEnd = textarea.selectionEnd ?? textarea.value.length;
    textarea.setRangeText(emoji, selectionStart, selectionEnd, 'end');
    this.updateTextareaState(textarea);
    textarea.focus();
  }

  insertSticker(textarea: HTMLTextAreaElement, sticker: string) {
    this.insertEmoji(textarea, sticker);
  }

  updateGifSearch(event: Event) {
    const target = event.target;

    if (target instanceof HTMLInputElement) {
      this.gifSearchQuery.set(target.value);
    }
  }

  searchGifs() {
    const query = this.gifSearchQuery().trim() || 'excited';
    this.gifLoading.set(true);

    this.gifService.search(query).subscribe({
      next: (results) => {
        this.gifResults.set(results);
        this.gifLoading.set(false);
      },
      error: () => {
        this.gifResults.set([]);
        this.gifLoading.set(false);
      },
    });
  }

  sendGif(gif: GifSearchResult) {
    const currentUser = this.currentUser();

    if (!currentUser) {
      return;
    }

    const text = this.gifMessageText(gif);
    const didSend = this.mode() === 'server'
      ? this.messageService.addMessage(this.serverId(), this.channel().name, text, currentUser)
      : this.directMessageService.addMessage(this.directUser()?.id ?? null, text, currentUser);

    if (didSend) {
      this.closeMediaPicker();
      this.scrollMessagesToBottom('auto');
    }
  }

  deleteMessage(event: MouseEvent, messageId: number) {
    this.closeMessageMenu();

    if (event.shiftKey) {
      this.performDelete(messageId);
      return;
    }

    const message = this.mode() === 'server'
      ? this.messages().find((m) => m.id === messageId)
      : this.directMessages().find((m) => m.id === messageId);

    if (message) {
      this.deleteConfirmMessage.set(message);
    }
  }

  confirmDelete() {
    const message = this.deleteConfirmMessage();

    if (message) {
      this.performDelete(message.id);
      this.deleteConfirmMessage.set(null);
    }
  }

  cancelDelete() {
    this.deleteConfirmMessage.set(null);
  }

  private performDelete(messageId: number) {
    if (this.mode() === 'server') {
      this.messageService.deleteMessage(messageId);
    } else {
      this.directMessageService.deleteMessage(messageId);
    }
  }

  copyMessageText(text: string) {
    void navigator.clipboard?.writeText(text);
    this.closeMessageMenu();
  }

  displayMessageText(text: string | null | undefined) {
    if (this.gifPreview(text)) {
      return '';
    }

    return this.safeMessageText(text).replace(/\n::server-invite:[^:\n]+:[^:\n]+::\s*$/u, '');
  }

  gifPreview(text: string | null | undefined): GifPreview | null {
    const match = this.safeMessageText(text).match(/^::gif:([^:\n]+):([^:\n]+):([^:\n]+)::\s*$/u);

    if (!match) {
      return null;
    }

    try {
      return {
        gifUrl: decodeURIComponent(match[1]),
        previewUrl: decodeURIComponent(match[2]),
        title: decodeURIComponent(match[3]),
      };
    } catch {
      return null;
    }
  }

  serverInvitePreview(text: string | null | undefined): ServerInvitePreview | null {
    const messageText = this.safeMessageText(text);
    const linkMatch = messageText.match(/https:\/\/discord\.gg\/[A-Za-z0-9]+/u);
    const inviteMatch = messageText.match(/\n::server-invite:([^:\n]+):([^:\n]+)(?::(\d+))?::\s*$/u);

    if (!linkMatch || !inviteMatch) {
      return null;
    }

    try {
      const serverName = decodeURIComponent(inviteMatch[2]);

      return {
        link: linkMatch[0],
        serverId: decodeURIComponent(inviteMatch[1]),
        serverName,
        memberCount: Number(inviteMatch[3] ?? 1),
        initials: this.serverInitials(serverName),
      };
    } catch {
      return null;
    }
  }

  @HostListener('document:click')
  closeMenusFromDocument() {
    this.closeMessageMenu();
    this.directFriendActionsOpen.set(false);
    this.closeAttachMenu();
    this.closeMediaPicker();
  }

  @HostListener('window:resize')
  closeMessageMenuFromResize() {
    this.closeMessageMenu();
  }

  @HostListener('document:keydown.escape')
  closeDeleteConfirmFromEscape() {
    this.cancelDelete();
    this.closeMediaPicker();
  }

  openProfile(event: MouseEvent, memberId: string) {
    this.profileOpened.emit({
      memberId,
      anchor: (event.currentTarget as HTMLElement).getBoundingClientRect(),
    });
  }

  // Returns just the clock portion of a stored time string (e.g. "9:42 AM").
  formatCompactTime(time: string): string {
    const safeTime = time ?? '';
    const match = safeTime.match(/(\d{1,2}:\d{2}(?:\s*[AP]M)?)\s*$/i);
    return match ? match[1] : safeTime;
  }

  // Returns a Discord-style display time: "Today at 9:42 AM", "Yesterday at 9:42 AM", or the original string.
  formatDisplayTime(time: string): string {
    const safeTime = time ?? '';
    const parsed = this.parseMessageTime(time);

    if (!parsed?.dateKey) {
      return safeTime;
    }

    const label = this.formatDateLabel(parsed.dateKey);

    if (label === 'Today' || label === 'Yesterday') {
      const clockMatch = safeTime.match(/(\d{1,2}:\d{2}(?:\s*[AP]M)?)\s*$/i);
      const clock = clockMatch ? clockMatch[1] : '';
      return clock ? `${label} at ${clock}` : label;
    }

    return safeTime;
  }

  formatDateLabel(dateKey: string): string {
    if (!dateKey) return '';
    if (dateKey === 'Today' || dateKey === 'Yesterday') return dateKey;

    const match = dateKey.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (!match) return dateKey;

    const [, monthStr, dayStr, yearStr] = match;
    let year = parseInt(yearStr);
    if (year < 100) year += 2000;

    const msgDate = new Date(year, parseInt(monthStr) - 1, parseInt(dayStr));
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);

    if (msgDate.getTime() === today.getTime()) return 'Today';
    if (msgDate.getTime() === yesterday.getTime()) return 'Yesterday';
    return msgDate.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' });
  }

  messageAuthorName(authorId: string) {
    return this.memberService.memberById(authorId)?.name ?? this.currentUserName(authorId) ?? 'Unknown User';
  }

  messageAuthorInitials(authorId: string) {
    const member = this.memberService.memberById(authorId);

    if (member) {
      return this.memberInitials(member);
    }

    return this.initialsFromName(this.currentUserName(authorId)) || '?';
  }

  messageAuthorAvatarClass(authorId: string) {
    const member = this.memberService.memberById(authorId);

    if (member) {
      return this.memberAvatarClass(member);
    }

    return this.currentUser()?.id === authorId ? 'bg-indigo-400' : 'bg-zinc-500';
  }

  hasReacted(reaction: MessageReaction) {
    const currentUser = this.currentUser();
    return currentUser ? (reaction.userIds ?? []).includes(currentUser.id) : false;
  }

  memberInitials(member: MemberItem | null | undefined) {
    return this.initialsFromName(member?.name) || '?';
  }

  private currentUserName(authorId: string) {
    const currentUser = this.currentUser();
    return currentUser?.id === authorId ? currentUser.name : null;
  }

  private initialsFromName(name: string | null | undefined) {
    return name
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') ?? '';
  }

  memberAvatarClass(member: MemberItem | null | undefined) {
    if (!member) {
      return 'bg-zinc-500';
    }

    const avatarClasses = ['bg-yellow-400', 'bg-indigo-400', 'bg-amber-400', 'bg-zinc-500', 'bg-rose-400'];
    const charTotal = [...member.id].reduce((total, char) => total + char.charCodeAt(0), 0);

    return avatarClasses[charTotal % avatarClasses.length];
  }

  private scrollMessagesToBottom(behavior: ScrollBehavior, revealAfterScroll = false) {
    requestAnimationFrame(() => {
      const scrollArea = this.messageScrollArea()?.nativeElement;

      if (scrollArea && behavior === 'auto') {
        scrollArea.scrollTop = scrollArea.scrollHeight;
      } else {
        scrollArea?.scrollTo({
          top: scrollArea.scrollHeight,
          behavior,
        });
      }

      if (revealAfterScroll) {
        this.messagePaneReady.set(true);
      }
    });
  }

  private calculateMessageMenuPosition(button: HTMLElement, menuHeight: number): MessageMenuPosition {
    const buttonRect = button.getBoundingClientRect();
    const scrollAreaRect = this.messageScrollArea()?.nativeElement.getBoundingClientRect();
    const topLimit = (scrollAreaRect?.top ?? 0) + 8;
    const bottomLimit = (scrollAreaRect?.bottom ?? window.innerHeight) - 8;
    const menuWidth = 224;
    const menuGap = 6;
    const viewportPadding = 8;
    const naturalTop = buttonRect.top - 4;
    const top = naturalTop + menuHeight > bottomLimit
      ? Math.max(topLimit, bottomLimit - menuHeight)
      : Math.max(topLimit, naturalTop);
    const naturalRight = window.innerWidth - buttonRect.left + menuGap;
    const naturalLeft = window.innerWidth - naturalRight - menuWidth;
    const right = naturalLeft < viewportPadding
      ? Math.max(viewportPadding, window.innerWidth - menuWidth - viewportPadding)
      : naturalRight;

    return { top, right };
  }

  private serverInitials(serverName: string) {
    const words = serverName
      .split(/\s+/)
      .map((word) => word.replace(/[^a-zA-Z0-9]/g, ''))
      .filter(Boolean);

    if (words.length === 0) {
      return 's';
    }

    if (words.length === 1) {
      return words[0].slice(0, 2).toLowerCase();
    }

    return words.slice(0, 2).map((word) => word[0]).join('').toLowerCase();
  }

  private groupMessages<TMessage extends MessageLike>(messages: TMessage[]): GroupedMessage<TMessage>[] {
    return messages.map((message, index) => {
      const previousMessage = messages[index - 1];
      const currentTime = this.parseMessageTime(message.time);
      const previousTime = previousMessage ? this.parseMessageTime(previousMessage.time) : null;
      const isDifferentDay = !!(
        currentTime?.dateKey &&
        previousTime?.dateKey &&
        currentTime.dateKey !== previousTime.dateKey
      );
      return {
        message,
        compact: this.shouldGroupWithPreviousMessage(message, previousMessage),
        showDateDivider: index === 0 || (index > 0 && isDifferentDay),
        dateLabel: currentTime?.dateKey ?? '',
      };
    });
  }

  private shouldGroupWithPreviousMessage(message: MessageLike, previousMessage: MessageLike | undefined) {
    if (!previousMessage || previousMessage.authorId !== message.authorId) {
      return false;
    }

    const currentTime = this.parseMessageTime(message.time);
    const previousTime = this.parseMessageTime(previousMessage.time);

    if (!currentTime || !previousTime) {
      return false;
    }

    const sameKnownDate = currentTime.dateKey === previousTime.dateKey;
    const oneTimeHasNoDate = !currentTime.dateKey || !previousTime.dateKey;

    if (!sameKnownDate && !oneTimeHasNoDate) {
      return false;
    }

    const minutesBetweenMessages = currentTime.minutes - previousTime.minutes;
    return minutesBetweenMessages >= 0 && minutesBetweenMessages <= 5;
  }

  private parseMessageTime(time: string | null | undefined): ParsedMessageTime | null {
    const match = (time ?? '').match(/(?:(Today|Yesterday|\d{1,2}\/\d{1,2}\/\d{2,4}),?\s*(?:at\s*)?)?(\d{1,2}):(\d{2})(?:\s*([AP]M))?/i);

    if (!match) {
      return null;
    }

    const [, dateKey = '', hourText, minuteText, meridiem] = match;
    let hour = Number(hourText);
    const minute = Number(minuteText);

    if (Number.isNaN(hour) || Number.isNaN(minute)) {
      return null;
    }

    if (meridiem) {
      const normalizedMeridiem = meridiem.toUpperCase();
      hour = hour % 12;

      if (normalizedMeridiem === 'PM') {
        hour += 12;
      }
    }

    return {
      dateKey,
      minutes: hour * 60 + minute,
    };
  }

  private gifMessageText(gif: GifSearchResult) {
    return `::gif:${encodeURIComponent(gif.gifUrl)}:${encodeURIComponent(gif.previewUrl)}:${encodeURIComponent(gif.title || 'GIF')}::`;
  }

  private filterEmojiItems(items: EmojiItem[], query: string) {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return items;
    }

    return items.filter((item) => {
      return item.name.includes(normalizedQuery) || item.symbol.includes(normalizedQuery);
    });
  }

  private updateTextareaState(textarea: HTMLTextAreaElement) {
    this.inputCharCount.set(textarea.value.length);
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 300)}px`;
  }

  private safeMessageText(text: string | null | undefined) {
    return typeof text === 'string' ? text : '';
  }
}
