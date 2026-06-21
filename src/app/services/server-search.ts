import { computed, Injectable, signal } from '@angular/core';
import { ChatMessage } from '../models/message.model';
import { MemberItem } from '../models/member.model';
import { ChannelItem } from '../models/channel.model';
import { Message } from './message';
import { inject } from '@angular/core';

export type ServerSearchSortDirection = 'desc' | 'asc';

export type ParsedServerSearch = {
  channelName: string | null;
  authorQuery: string | null;
  text: string;
};

@Injectable({
  providedIn: 'root',
})
export class ServerSearch {
  private readonly messageService = inject(Message);
  private fromDebounce: ReturnType<typeof setTimeout> | null = null;

  readonly term = signal('');
  readonly open = signal(false);
  readonly panelVisible = signal(false);
  readonly loading = signal(false);
  readonly results = signal<ChatMessage[]>([]);
  readonly error = signal('');
  readonly history = signal<string[]>([]);
  readonly sortDirection = signal<ServerSearchSortDirection>('desc');
  readonly sortOpen = signal(false);
  readonly debouncedFromQuery = signal('');
  readonly selectedAuthorId = signal<string | null>(null);

  readonly parsed = computed<ParsedServerSearch>(() => this.parseTerm(this.term()));
  readonly activeInFilterText = computed(() => {
    const match = this.term().match(/(?:^|\s)in:\s*#?([^\s]*)$/i);
    return match ? match[1].toLowerCase() : null;
  });
  readonly activeFromFilterText = computed(() => {
    if (/(?:^|\s)from:\s*$/i.test(this.term())) {
      return '';
    }

    return this.parsed().authorQuery?.toLowerCase() ?? null;
  });
  readonly resultGroups = computed(() => {
    const groups = new Map<string, ChatMessage[]>();
    const sortedMessages = [...this.results()].sort((left, right) => {
      return this.sortDirection() === 'asc'
        ? left.id - right.id
        : right.id - left.id;
    });

    for (const message of sortedMessages) {
      groups.set(message.channelName, [...(groups.get(message.channelName) ?? []), message]);
    }

    return [...groups.entries()].map(([channelName, messages]) => ({ channelName, messages }));
  });
  readonly filterCount = computed(() => {
    const parsed = this.parsed();
    return Number(Boolean(parsed.channelName)) + Number(Boolean(parsed.authorQuery));
  });
  readonly sortLabel = computed(() => {
    return this.sortDirection() === 'asc' ? 'Oldest first' : 'Newest first';
  });
  readonly resultCountLabel = computed(() => {
    const count = this.results().length;
    return `${count} ${count === 1 ? 'Result' : 'Results'}`;
  });

  openDropdown() {
    this.open.set(true);
  }

  closeDropdown() {
    this.open.set(false);
  }

  reset() {
    this.term.set('');
    this.debouncedFromQuery.set('');
    this.selectedAuthorId.set(null);
    this.open.set(false);
    this.panelVisible.set(false);
    this.results.set([]);
    this.error.set('');
    this.loading.set(false);
    this.sortOpen.set(false);
  }

  clear() {
    this.term.set('');
    this.debouncedFromQuery.set('');
    this.selectedAuthorId.set(null);
    this.panelVisible.set(false);
    this.results.set([]);
    this.error.set('');
    this.open.set(false);
    this.sortOpen.set(false);
  }

  updateTerm(value: string, members: MemberItem[]) {
    this.term.set(value);
    this.syncSelectedAuthor(members);
    this.updateDebouncedFromQuery();
    this.open.set(true);
  }

  insertFilter(insert: string, input?: HTMLInputElement) {
    if (!insert) {
      return;
    }

    this.term.set(insert);
    this.selectedAuthorId.set(null);
    this.updateDebouncedFromQuery(0);
    this.open.set(true);
    this.focusInput(input);
  }

  selectChannel(channel: ChannelItem, input?: HTMLInputElement) {
    const nextTerm = this.term()
      .replace(/(?:^|\s)in:\s*#?[^\s]*$/i, '')
      .trim();
    this.term.set(`${nextTerm ? `${nextTerm} ` : ''}in: ${channel.name} `);
    this.open.set(false);
    this.focusInput(input);
  }

  selectAuthor(member: MemberItem, serverId: string, members: MemberItem[]) {
    const nextTerm = this.term()
      .replace(/(?:^|\s)from:\s*#?[^\s]*$/i, '')
      .trim();
    this.term.set(`${nextTerm ? `${nextTerm} ` : ''}from: ${member.username} `);
    this.selectedAuthorId.set(member.id);
    this.debouncedFromQuery.set('');
    this.open.set(false);
    this.run(serverId, members);
  }

  handleKeydown(event: KeyboardEvent, serverId: string, members: MemberItem[]) {
    if (event.key === 'Escape') {
      this.closeDropdown();
      return;
    }

    if (event.key === 'Enter') {
      this.run(serverId, members);
    }
  }

  run(serverId: string, members: MemberItem[]) {
    const searchTerm = this.term().trim();
    const parsed = this.parsed();
    const authorId = this.selectedAuthorId() ?? this.resolveAuthorId(parsed.authorQuery, members);

    if (parsed.authorQuery && !authorId) {
      this.open.set(false);
      this.sortOpen.set(false);
      this.panelVisible.set(true);
      this.results.set([]);
      this.error.set(`No member found for from: ${parsed.authorQuery}`);
      this.loading.set(false);
      this.addHistory(searchTerm);
      return;
    }

    if (!parsed.text && !parsed.channelName && !authorId) {
      this.open.set(false);
      this.panelVisible.set(false);
      this.results.set([]);
      this.error.set('');
      this.loading.set(false);
      return;
    }

    this.open.set(false);
    this.sortOpen.set(false);
    this.panelVisible.set(true);
    this.loading.set(true);
    this.error.set('');
    this.addHistory(searchTerm);

    this.messageService.searchMessages(serverId, parsed.text, parsed.channelName, authorId).subscribe({
      next: (messages) => {
        this.results.set(authorId ? messages.filter((message) => message.authorId === authorId) : messages);
        this.loading.set(false);
      },
      error: () => {
        this.results.set([]);
        this.error.set('Search failed. Try again in a moment.');
        this.loading.set(false);
      },
    });
  }

  selectHistory(term: string, serverId: string, members: MemberItem[]) {
    this.term.set(term);
    this.run(serverId, members);
  }

  clearHistory() {
    this.history.set([]);
  }

  toggleSort() {
    this.sortOpen.update((open) => !open);
  }

  selectSort(direction: ServerSearchSortDirection) {
    this.sortDirection.set(direction);
    this.sortOpen.set(false);
  }

  channelSuggestions(channels: ChannelItem[]) {
    const filterText = this.activeInFilterText();

    if (filterText === null) {
      return [];
    }

    return channels
      .filter((channel) => channel.name.toLowerCase().includes(filterText))
      .slice(0, 8);
  }

  userSuggestions(members: MemberItem[]) {
    const filterText = this.activeFromFilterText();

    if (filterText === null) {
      return [];
    }

    const debouncedFilterText = this.debouncedFromQuery().trim().toLowerCase();
    const owner = members.find((member) => member.isOwner);

    if (!debouncedFilterText) {
      return owner ? [owner] : members.slice(0, 1);
    }

    return members
      .map((member) => {
        const name = member.name.toLowerCase();
        const username = member.username.toLowerCase();
        const startsWithQuery = name.startsWith(debouncedFilterText) || username.startsWith(debouncedFilterText);
        const includesQuery = name.includes(debouncedFilterText) || username.includes(debouncedFilterText);

        return { member, startsWithQuery, includesQuery };
      })
      .filter((result) => result.includesQuery)
      .sort((left, right) => {
        if (left.startsWithQuery !== right.startsWithQuery) {
          return left.startsWithQuery ? -1 : 1;
        }

        return left.member.name.localeCompare(right.member.name);
      })
      .map((result) => result.member)
      .slice(0, 8);
  }

  historyChannel(term: string) {
    return this.parseTerm(term).channelName;
  }

  historyText(term: string) {
    return this.parseTerm(term).text;
  }

  highlightedParts(text: string | null | undefined) {
    const messageText = this.displayText(text);
    const query = this.parsed().text.trim();

    if (!query) {
      return [{ text: messageText, match: false }];
    }

    const index = messageText.toLowerCase().indexOf(query.toLowerCase());

    if (index < 0) {
      return [{ text: messageText, match: false }];
    }

    return [
      { text: messageText.slice(0, index), match: false },
      { text: messageText.slice(index, index + query.length), match: true },
      { text: messageText.slice(index + query.length), match: false },
    ].filter((part) => part.text.length > 0);
  }

  displayText(text: string | null | undefined) {
    if (this.gifPreview(text)) {
      return '';
    }

    return this.safeText(text).replace(/\n::server-invite:[^:\n]+:[^:\n]+(?::\d+)?::\s*$/u, '');
  }

  gifPreview(text: string | null | undefined) {
    const match = this.safeText(text).match(/^::gif:([^:\n]+):([^:\n]+):([^:\n]+)::\s*$/u);

    if (!match) {
      return null;
    }

    try {
      return {
        gifUrl: decodeURIComponent(match[1]),
        title: decodeURIComponent(match[3]),
      };
    } catch {
      return null;
    }
  }

  private updateDebouncedFromQuery(delay = 180) {
    const fromFilterText = this.activeFromFilterText() ?? '';

    if (this.fromDebounce) {
      clearTimeout(this.fromDebounce);
    }

    this.fromDebounce = setTimeout(() => {
      this.debouncedFromQuery.set(fromFilterText);
    }, delay);
  }

  private syncSelectedAuthor(members: MemberItem[]) {
    const authorQuery = this.parsed().authorQuery;
    const selectedAuthorId = this.selectedAuthorId();

    if (!authorQuery || !selectedAuthorId) {
      this.selectedAuthorId.set(null);
      return;
    }

    const selectedMember = members.find((member) => member.id === selectedAuthorId);
    const normalizedQuery = this.normalize(authorQuery);
    const stillSelected =
      this.normalize(selectedMember?.username) === normalizedQuery ||
      this.normalize(selectedMember?.name) === normalizedQuery;

    if (!stillSelected) {
      this.selectedAuthorId.set(null);
    }
  }

  private resolveAuthorId(authorQuery: string | null, members: MemberItem[]) {
    const normalizedQuery = this.normalize(authorQuery);

    if (!normalizedQuery) {
      return null;
    }

    const exactMatch = members.find((member) => {
      return this.normalize(member.username) === normalizedQuery ||
        this.normalize(member.name) === normalizedQuery;
    });

    if (exactMatch) {
      return exactMatch.id;
    }

    const prefixMatches = members.filter((member) => {
      return this.normalize(member.username).startsWith(normalizedQuery) ||
        this.normalize(member.name).startsWith(normalizedQuery);
    });

    return prefixMatches.length === 1 ? prefixMatches[0].id : null;
  }

  private addHistory(term: string) {
    if (!term) {
      return;
    }

    this.history.set([
      term,
      ...this.history().filter((historyTerm) => historyTerm !== term),
    ].slice(0, 5));
  }

  private parseTerm(term: string): ParsedServerSearch {
    const trimmed = term.trim();
    const channelMatch = trimmed.match(/(?:^|\s)in:\s*#?([^\s]+)/i);
    const authorMatch = trimmed.match(/(?:^|\s)from:\s*(.*?)(?=\s+in:\s*#?[^\s]+|$)/i);
    const channelName = channelMatch?.[1] ?? null;
    const authorQuery = authorMatch?.[1]?.trim() || null;
    const text = trimmed
      .replace(channelMatch?.[0] ?? '', ' ')
      .replace(authorMatch?.[0] ?? '', ' ')
      .replace(/\s+/g, ' ')
      .trim();

    return { channelName, authorQuery, text };
  }

  private normalize(value: string | null | undefined) {
    return value?.trim().toLowerCase().replace(/\s+/g, ' ') ?? '';
  }

  private safeText(text: string | null | undefined) {
    return text ?? '';
  }

  private focusInput(input?: HTMLInputElement) {
    queueMicrotask(() => {
      input?.focus();
      input?.setSelectionRange(input.value.length, input.value.length);
    });
  }
}
