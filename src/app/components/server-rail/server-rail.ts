import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { LucideCompass, LucideDownload, LucideGamepad2, LucidePlus } from '@lucide/angular';
import { MemberItem } from '../../models/member.model';
import { Server } from '../../models/server.model';
import { memberAvatarClass, memberInitials, serverInitials } from '../../utils/display-helpers';

type RailTooltipEvent = {
  // Pass the DOM event upward so the parent can position the tooltip.
  event: Event;
  label: string;
};
type DropPosition = 'before' | 'after';

@Component({
  selector: 'app-server-rail',
  imports: [NgClass, LucideCompass, LucideDownload, LucideGamepad2, LucidePlus],
  templateUrl: './server-rail.html',
  // The inner rail should be the real grid/flex item, not the custom component tag.
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerRail {
  // Inputs are data passed down from the parent app component.
  readonly servers = input.required<Server[]>();
  readonly mainView = input.required<'server' | 'friends' | 'dm' | 'discover' | 'events'>();
  readonly selectedServerId = input.required<string>();
  readonly createServerModalVisible = input(false);
  readonly downloadModalVisible = input(false);
  readonly pendingFriendRequestCount = input(0);
  readonly unreadDirectMessageSender = input<MemberItem | null>(null);
  readonly unreadDirectMessageCount = input(0);

  // Outputs are events this child sends back up to the parent.
  readonly friendsOpened = output<void>();
  readonly unreadDirectMessageOpened = output<string>();
  readonly discoveryOpened = output<void>();
  readonly serverSelected = output<string>();
  readonly serversReordered = output<{ draggedServerId: string; targetServerId: string; position: DropPosition }>();
  readonly createServerOpened = output<void>();
  readonly downloadOpened = output<void>();
  readonly tooltipShown = output<RailTooltipEvent>();
  readonly tooltipHidden = output<void>();
  readonly draggedServerId = signal<string | null>(null);
  readonly dropIndicatorTargetId = signal<string | null>(null);
  readonly dropIndicatorPosition = signal<DropPosition>('after');

  showTooltip(event: Event, label: string) {
    // The parent owns tooltip state, so this component only emits the request.
    this.tooltipShown.emit({ event, label });
  }

  serverInitials(serverName: string) {
    return serverInitials(serverName);
  }

  memberInitials(member: MemberItem | null | undefined) {
    return memberInitials(member);
  }

  memberAvatarClass(member: MemberItem | null | undefined) {
    return memberAvatarClass(member);
  }

  startServerDrag(event: DragEvent, serverId: string) {
    this.draggedServerId.set(serverId);
    event.dataTransfer?.setData('text/plain', serverId);
    event.dataTransfer?.setDragImage(event.currentTarget as Element, 20, 20);
  }

  showDropAfterIndicator(event: DragEvent, targetServerId: string) {
    event.preventDefault();
    const draggedServerId = this.draggedServerId();

    if (!draggedServerId || draggedServerId === targetServerId) {
      this.dropIndicatorTargetId.set(null);
      return;
    }

    this.dropIndicatorPosition.set(this.dropPositionForEvent(event));
    this.dropIndicatorTargetId.set(targetServerId);
  }

  dropServer(event: DragEvent, targetServerId: string) {
    event.preventDefault();
    const draggedServerId = event.dataTransfer?.getData('text/plain') || this.draggedServerId();

    if (draggedServerId) {
      this.serversReordered.emit({
        draggedServerId,
        targetServerId,
        position: this.dropPositionForEvent(event),
      });
    }

    this.clearServerDragState();
  }

  clearServerDragState() {
    this.draggedServerId.set(null);
    this.dropIndicatorTargetId.set(null);
    this.dropIndicatorPosition.set('after');
  }

  private dropPositionForEvent(event: DragEvent): DropPosition {
    const target = event.currentTarget;

    if (!(target instanceof HTMLElement)) {
      return 'after';
    }

    const rect = target.getBoundingClientRect();
    return event.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
  }
}
