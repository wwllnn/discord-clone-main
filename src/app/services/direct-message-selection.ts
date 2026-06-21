import { Injectable, inject, signal } from '@angular/core';
import { AppNavigation } from './app-navigation';
import { DirectMessageService } from './direct-message';

@Injectable({
  providedIn: 'root',
})
export class DirectMessageSelection {
  private readonly appNavigation = inject(AppNavigation);
  private readonly directMessageService = inject(DirectMessageService);

  readonly selectedMemberId = signal<string | null>(null);
  readonly selectedUserId = this.selectedMemberId;

  open(memberId: string) {
    this.directMessageService.clearUnreadForUser(memberId);
    this.selectedMemberId.set(memberId);
    this.appNavigation.openDirectMessage();
  }

  clear() {
    this.directMessageService.clearActiveConversation();
    this.selectedMemberId.set(null);
  }

  clearSelectionOnly() {
    this.selectedMemberId.set(null);
  }
}
