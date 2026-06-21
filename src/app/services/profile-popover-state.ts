import { Injectable, signal } from '@angular/core';

export type ProfilePopoverSource = 'footer' | 'member-list' | 'floating';

export type FloatingProfilePosition = {
  left: number;
  top: number;
};

@Injectable({
  providedIn: 'root',
})
export class ProfilePopoverState {
  readonly selectedMemberId = signal<string | null>(null);
  readonly source = signal<ProfilePopoverSource>('footer');
  readonly floatingPosition = signal<FloatingProfilePosition | null>(null);
  readonly memberListPosition = signal<FloatingProfilePosition | null>(null);

  open(memberId: string, source: ProfilePopoverSource = 'member-list', currentUserId?: string | null) {
    if (memberId === currentUserId && source === 'floating') {
      source = 'footer';
    }

    if (source !== 'floating') {
      this.floatingPosition.set(null);
    }

    if (source !== 'member-list') {
      this.memberListPosition.set(null);
    }

    this.source.set(source);
    this.selectedMemberId.set(memberId);
  }

  openFloating(memberId: string, anchor: DOMRect, currentUserId?: string | null) {
    this.open(memberId, 'floating', currentUserId);
    this.floatingPosition.set(this.floatingPositionFor(anchor));
  }

  openMemberList(memberId: string, anchor: DOMRect) {
    this.open(memberId, 'member-list');
    this.memberListPosition.set(this.memberListPositionFor(anchor));
  }

  toggleFooter(memberId: string) {
    if (this.selectedMemberId() === memberId && this.source() === 'footer') {
      this.close();
      return;
    }

    this.open(memberId, 'footer');
  }

  close() {
    this.selectedMemberId.set(null);
    this.floatingPosition.set(null);
    this.memberListPosition.set(null);
  }

  private floatingPositionFor(anchor: DOMRect): FloatingProfilePosition {
    const popoverWidth = 302;
    const popoverHeight = 514;
    const gap = 12;
    const padding = 8;
    const maxLeft = Math.max(padding, window.innerWidth - popoverWidth - padding);
    const maxTop = Math.max(padding, window.innerHeight - popoverHeight - padding);
    const preferredLeft = anchor.right + gap;
    const fallbackLeft = anchor.left - popoverWidth - gap;
    const left = this.clamp(preferredLeft <= maxLeft ? preferredLeft : fallbackLeft, padding, maxLeft);
    const top = this.clamp(anchor.top - 32, padding, maxTop);

    return { left, top };
  }

  private memberListPositionFor(anchor: DOMRect): FloatingProfilePosition {
    const popoverWidth = 302;
    const popoverHeight = 514;
    const gap = 16;
    const padding = 8;
    const maxLeft = Math.max(padding, window.innerWidth - popoverWidth - padding);
    const maxTop = Math.max(padding, window.innerHeight - popoverHeight - padding);
    const left = this.clamp(anchor.left - popoverWidth - gap, padding, maxLeft);
    const top = this.clamp(anchor.top, padding, maxTop);

    return { left, top };
  }

  private clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max);
  }
}
