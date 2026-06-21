import { computed, Injectable, inject, signal } from '@angular/core';
import { Auth } from './auth';
import { DirectMessageService } from './direct-message';
import { FriendState } from './friend-state';
import { Member } from './member';
import { ServerService } from './server';

@Injectable({
  providedIn: 'root',
})
export class InviteState {
  private readonly authService = inject(Auth);
  private readonly directMessageService = inject(DirectMessageService);
  private readonly friendState = inject(FriendState);
  private readonly memberService = inject(Member);
  private readonly serverService = inject(ServerService);

  readonly visible = signal(false);
  readonly searchTerm = signal('');
  readonly linkCopied = signal(false);
  readonly invitedFriendIds = signal<Set<string>>(new Set());
  readonly link = 'https://discord.gg/';
  readonly friendRows = computed(() => {
    const searchTerm = this.searchTerm().trim().toLowerCase();
    const currentUserId = this.authService.currentUser()?.id;
    const serverMemberIds = new Set(
      this.memberService.membersForServer(this.serverService.selectedServerId(), currentUserId).map((member) => member.id),
    );

    return this.friendState.friends().filter((friend) => {
      if (serverMemberIds.has(friend.id)) return false;
      if (!searchTerm) return true;

      return (
        friend.name.toLowerCase().includes(searchTerm) ||
        friend.username.toLowerCase().includes(searchTerm)
      );
    });
  });

  open() {
    this.searchTerm.set('');
    this.linkCopied.set(false);
    this.invitedFriendIds.set(new Set());
    this.visible.set(true);
  }

  close() {
    this.visible.set(false);
  }

  updateSearch(value: string) {
    this.searchTerm.set(value);
  }

  inviteFriend(friendId: string) {
    const currentUser = this.authService.currentUser();

    if (!currentUser) {
      return;
    }

    const server = this.serverService.selectedServer();
    const memberCount = this.memberService.membersForServer(this.serverService.selectedServerId(), currentUser.id).length;
    const inviteText = [
      this.link,
      `::server-invite:${encodeURIComponent(server.id)}:${encodeURIComponent(server.name)}:${memberCount}::`,
    ].join('\n');

    this.directMessageService.addMessage(friendId, inviteText, currentUser);
    this.invitedFriendIds.update((ids) => new Set([...ids, friendId]));
  }

  copyLink() {
    void navigator.clipboard?.writeText(this.link).catch(() => undefined);
    this.linkCopied.set(true);
  }
}
