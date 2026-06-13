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
  LucideGift,
  LucideLayoutGrid,
  LucideLink2,
  LucideMessageCircleMore,
  LucideMessageSquare,
  LucideMoreHorizontal,
  LucidePencil,
  LucidePin,
  LucidePlus,
  LucideReply,
  LucideSmile,
  LucideSparkles,
  LucideSticker,
  LucideTrash2,
  LucideUpload,
  LucideVolume2,
  LucideX,
} from '@lucide/angular';
import { AuthUser } from '../../models/auth.model';
import { ChannelItem } from '../../models/channel.model';
import { MemberItem } from '../../models/member.model';
import { ChatMessage, DirectMessage, MessageReaction } from '../../models/message.model';
import { DirectMessageService } from '../../services/direct-message';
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
export type ProfileOpenRequest = {
  memberId: string;
  anchor: DOMRect;
};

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
    LucideGift,
    LucideLayoutGrid,
    LucideLink2,
    LucideMessageCircleMore,
    LucideMessageSquare,
    LucideMoreHorizontal,
    LucidePencil,
    LucidePin,
    LucidePlus,
    LucideReply,
    LucideSmile,
    LucideSparkles,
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
  private readonly memberService = inject(Member);
  private readonly messageScrollArea = viewChild<ElementRef<HTMLElement>>('messageScrollArea');

  readonly mode = input.required<MessagePaneMode>();
  readonly serverId = input.required<string>();
  readonly serverName = input.required<string>();
  readonly channel = input.required<ChannelItem>();
  readonly directUser = input<MemberItem | null | undefined>(null);
  readonly currentUser = input<AuthUser | null>(null);
  readonly downloadAppStepCompleted = input(false);

  readonly inviteModalOpened = output<void>();
  readonly downloadModalOpened = output<void>();
  readonly profileOpened = output<ProfileOpenRequest>();
  readonly serverInviteJoined = output<{ serverId: string; serverName: string }>();

  readonly messagePaneReady = signal(false);
  readonly messages = computed(() => this.messageService.messagesForChannel(this.serverId(), this.channel().name));
  readonly directMessages = computed(() => this.directMessageService.messagesForUser(this.directUser()?.id ?? null));
  readonly groupedMessages = computed(() => this.groupMessages(this.messages()));
  readonly groupedDirectMessages = computed(() => this.groupMessages(this.directMessages()));
  readonly generalWelcomeVisible = computed(() => this.mode() === 'server' && this.channel().name === 'general');
  readonly hasChannelMessages = computed(() => this.messages().length > 0);
  readonly openMessageMenuId = signal<number | null>(null);
  readonly messageMenuPosition = signal<MessageMenuPosition>({ top: 0, right: 0 });
  readonly deleteConfirmMessage = signal<MessageLike | null>(null);
  readonly attachMenuOpen = signal(false);
  readonly inputCharCount = signal(0);
  readonly nearCharLimit = computed(() => this.inputCharCount() >= 1800);
  readonly overCharLimit = computed(() => this.inputCharCount() > 2000);

  constructor() {
    effect(() => {
      const mode = this.mode();

      if (mode === 'server') {
        const serverId = this.serverId();
        const channelName = this.channel().name;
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
        this.messagePaneReady.set(false);
        untracked(() => {
          this.directMessageService.loadMessagesFromApi(directUserId, () => {
            this.scrollMessagesToBottom('auto', true);
          });
        });
        return;
      }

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

  toggleAttachMenu(event: MouseEvent) {
    event.stopPropagation();
    this.attachMenuOpen.update((open) => !open);
  }

  closeAttachMenu() {
    this.attachMenuOpen.set(false);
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

  displayMessageText(text: string) {
    return text.replace(/\n::server-invite:[^:\n]+:[^:\n]+::\s*$/u, '');
  }

  serverInvitePreview(text: string): ServerInvitePreview | null {
    const linkMatch = text.match(/https:\/\/discord\.gg\/[A-Za-z0-9]+/u);
    const inviteMatch = text.match(/\n::server-invite:([^:\n]+):([^:\n]+)(?::(\d+))?::\s*$/u);

    if (!linkMatch || !inviteMatch) {
      return null;
    }

    const serverName = decodeURIComponent(inviteMatch[2]);

    return {
      link: linkMatch[0],
      serverId: decodeURIComponent(inviteMatch[1]),
      serverName,
      memberCount: Number(inviteMatch[3] ?? 1),
      initials: this.serverInitials(serverName),
    };
  }

  @HostListener('document:click')
  closeMenusFromDocument() {
    this.closeMessageMenu();
    this.closeAttachMenu();
  }

  @HostListener('window:resize')
  closeMessageMenuFromResize() {
    this.closeMessageMenu();
  }

  @HostListener('document:keydown.escape')
  closeDeleteConfirmFromEscape() {
    this.cancelDelete();
  }

  openProfile(event: MouseEvent, memberId: string) {
    this.profileOpened.emit({
      memberId,
      anchor: (event.currentTarget as HTMLElement).getBoundingClientRect(),
    });
  }

  // Returns just the clock portion of a stored time string (e.g. "9:42 AM").
  formatCompactTime(time: string): string {
    const match = time.match(/(\d{1,2}:\d{2}(?:\s*[AP]M)?)\s*$/i);
    return match ? match[1] : time;
  }

  // Returns a Discord-style display time: "Today at 9:42 AM", "Yesterday at 9:42 AM", or the original string.
  formatDisplayTime(time: string): string {
    const parsed = this.parseMessageTime(time);

    if (!parsed?.dateKey) {
      return time;
    }

    const label = this.formatDateLabel(parsed.dateKey);

    if (label === 'Today' || label === 'Yesterday') {
      const clockMatch = time.match(/(\d{1,2}:\d{2}(?:\s*[AP]M)?)\s*$/i);
      const clock = clockMatch ? clockMatch[1] : '';
      return clock ? `${label} at ${clock}` : label;
    }

    return time;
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
    return this.memberService.memberById(authorId)?.name ?? 'Unknown User';
  }

  messageAuthorInitials(authorId: string) {
    return this.memberInitials(this.memberService.memberById(authorId));
  }

  messageAuthorAvatarClass(authorId: string) {
    return this.memberAvatarClass(this.memberService.memberById(authorId));
  }

  hasReacted(reaction: MessageReaction) {
    const currentUser = this.currentUser();
    return currentUser ? reaction.userIds.includes(currentUser.id) : false;
  }

  memberInitials(member: MemberItem | null | undefined) {
    return member?.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?';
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

  private parseMessageTime(time: string): ParsedMessageTime | null {
    const match = time.match(/(?:(Today|Yesterday|\d{1,2}\/\d{1,2}\/\d{2,4}),?\s*(?:at\s*)?)?(\d{1,2}):(\d{2})(?:\s*([AP]M))?/i);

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
}
