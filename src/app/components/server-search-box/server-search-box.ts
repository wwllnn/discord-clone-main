import { NgClass } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import {
  LucideAtSign,
  LucideHash,
  LucidePaperclip,
  LucideSearch,
  LucideSlidersHorizontal,
  LucideTrash2,
  LucideUser,
  LucideX,
} from '@lucide/angular';
import { ChannelItem } from '../../models/channel.model';
import { MemberItem } from '../../models/member.model';
import { ServerSearch } from '../../services/server-search';

type ServerSearchFilter = {
  title: string;
  hint: string;
  icon: 'user' | 'hash' | 'paperclip' | 'at' | 'sliders';
  insert: string;
};

@Component({
  selector: 'app-server-search-box',
  imports: [
    NgClass,
    LucideAtSign,
    LucideHash,
    LucidePaperclip,
    LucideSearch,
    LucideSlidersHorizontal,
    LucideTrash2,
    LucideUser,
    LucideX,
  ],
  templateUrl: './server-search-box.html',
})
export class ServerSearchBox {
  readonly serverId = input.required<string>();
  readonly serverName = input.required<string>();
  readonly channels = input.required<ChannelItem[]>();
  readonly members = input.required<MemberItem[]>();

  protected readonly filters: ServerSearchFilter[] = [
    { title: 'From a specific user', hint: 'from: user', icon: 'user', insert: 'from: ' },
    { title: 'Sent in a specific channel', hint: 'in: channel', icon: 'hash', insert: 'in: ' },
    { title: 'Includes a specific type of data', hint: 'has: link, embed or file', icon: 'paperclip', insert: '' },
    { title: 'Mentions a specific user', hint: 'mentions: user', icon: 'at', insert: '' },
    { title: 'More filters', hint: 'dates, author type, and more', icon: 'sliders', insert: '' },
  ];
  protected readonly channelSuggestions = computed(() => this.search.channelSuggestions(this.channels()));
  protected readonly userSuggestions = computed(() => this.search.userSuggestions(this.members()));

  constructor(protected readonly search: ServerSearch) {}

  protected memberInitials(member: MemberItem | null | undefined) {
    return member?.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?';
  }

  protected memberAvatarClass(member: MemberItem | null | undefined) {
    if (!member) {
      return 'bg-zinc-500';
    }

    const avatarClasses = ['bg-yellow-400', 'bg-indigo-400', 'bg-amber-400', 'bg-zinc-500', 'bg-rose-400'];
    const charTotal = [...member.id].reduce((total, char) => total + char.charCodeAt(0), 0);

    return avatarClasses[charTotal % avatarClasses.length];
  }

  protected updateSearch(event: Event) {
    const target = event.target;

    if (target instanceof HTMLInputElement) {
      this.search.updateTerm(target.value, this.members());
    }
  }

  protected handleKeydown(event: KeyboardEvent) {
    this.search.handleKeydown(event, this.serverId(), this.members());
  }

  protected selectAuthor(member: MemberItem) {
    this.search.selectAuthor(member, this.serverId(), this.members());
  }

  protected selectHistory(term: string) {
    this.search.selectHistory(term, this.serverId(), this.members());
  }
}
