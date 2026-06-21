import { computed, Injectable, inject } from '@angular/core';
import { MemberItem } from '../models/member.model';
import { Auth } from './auth';
import { Member } from './member';
import { Presence } from './presence';
import { ServerService } from './server';
import { UserControls } from './user-controls';

@Injectable({
  providedIn: 'root',
})
export class ServerMemberState {
  private readonly authService = inject(Auth);
  private readonly memberService = inject(Member);
  private readonly presenceService = inject(Presence);
  private readonly serverService = inject(ServerService);
  private readonly userControls = inject(UserControls);

  readonly members = this.memberService.members;
  readonly serverMembers = computed(() => {
    const currentUserId = this.authService.currentUser()?.id;

    return this.memberService
      .membersForServer(this.serverService.selectedServerId(), currentUserId)
      .map((member) => {
        if (member.id === currentUserId) {
          return { ...member, status: this.userControls.currentMemberStatus() };
        }

        return {
          ...member,
          status: this.onlineStatusFor(member.id),
        };
      });
  });
  readonly currentServerMember = computed(() => {
    const currentUserId = this.authService.currentUser()?.id;

    return this.serverMembers().find((member) => member.id === currentUserId) ?? null;
  });
  readonly currentUserCanManageChannels = computed(() => {
    const member = this.currentServerMember();

    return member?.isOwner === true || member?.role === 'Admin';
  });

  addAdminRole(memberId: string) {
    this.memberService.addAdminRole(this.serverService.selectedServerId(), memberId);
  }

  removeAdminRole(memberId: string) {
    this.memberService.removeAdminRole(this.serverService.selectedServerId(), memberId);
  }

  private onlineStatusFor(memberId: string): MemberItem['status'] {
    return this.presenceService.onlineUserIds().has(memberId) ? 'online' : 'offline';
  }
}
