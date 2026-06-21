import { Injectable, inject, signal } from '@angular/core';
import { Auth } from './auth';
import { ProfilePopoverSource, ProfilePopoverState } from './profile-popover-state';
import { UserStatus } from './user-status';

export type AnchoredProfileRequest = {
  memberId: string;
  anchor: DOMRect;
};

@Injectable({
  providedIn: 'root',
})
export class ProfileActions {
  private readonly authService = inject(Auth);
  private readonly profilePopoverState = inject(ProfilePopoverState);
  private readonly userStatusService = inject(UserStatus);

  readonly statusModalVisible = signal(false);
  readonly selectedMemberId = this.profilePopoverState.selectedMemberId;
  readonly source = this.profilePopoverState.source;
  readonly floatingPosition = this.profilePopoverState.floatingPosition;
  readonly memberListPosition = this.profilePopoverState.memberListPosition;
  readonly thoughtBubblePrompt = this.userStatusService.thoughtBubblePrompt;
  readonly customStatusText = this.userStatusService.customStatusText;
  readonly thoughtBubbleText = this.userStatusService.thoughtBubbleText;
  readonly hasCustomStatus = this.userStatusService.hasCustomStatus;
  readonly statusDraft = this.userStatusService.statusDraft;
  readonly statusPreviewText = this.userStatusService.statusPreviewText;

  openProfile(memberId: string, source: ProfilePopoverSource = 'member-list') {
    this.randomizePromptIfNoCustomStatus();
    this.profilePopoverState.open(memberId, source, this.currentUserId());
  }

  openFloatingProfile(request: AnchoredProfileRequest) {
    this.randomizePromptIfNoCustomStatus();
    this.profilePopoverState.openFloating(request.memberId, request.anchor, this.currentUserId());
  }

  openMemberListProfile(request: AnchoredProfileRequest) {
    this.randomizePromptIfNoCustomStatus();
    this.profilePopoverState.openMemberList(request.memberId, request.anchor);
  }

  toggleCurrentUserProfile(userId: string) {
    if (this.selectedMemberId() === userId) {
      this.closeProfile();
      return;
    }

    this.openProfile(userId, 'footer');
  }

  closeProfile() {
    this.profilePopoverState.close();
  }

  openStatusModal() {
    this.userStatusService.startEditingStatus();
    this.statusModalVisible.set(true);
  }

  closeStatusModal() {
    this.statusModalVisible.set(false);
  }

  updateStatusDraft(value: string) {
    this.userStatusService.updateDraft(value);
  }

  clearStatusDraft() {
    this.userStatusService.clearDraft();
  }

  saveCustomStatus() {
    this.userStatusService.saveDraft();
    this.closeStatusModal();
  }

  deleteCustomStatus() {
    this.userStatusService.deleteCustomStatus();
  }

  private randomizePromptIfNoCustomStatus() {
    this.userStatusService.randomizePromptIfNoCustomStatus();
  }

  private currentUserId() {
    return this.authService.currentUser()?.id;
  }
}
