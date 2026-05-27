import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { LucideCompass, LucideDownload, LucideGamepad2, LucidePlus } from '@lucide/angular';
import { Server } from '../../models/server.model';

type RailTooltipEvent = {
  // Pass the DOM event upward so the parent can position the tooltip.
  event: Event;
  label: string;
};

@Component({
  selector: 'app-server-rail',
  imports: [LucideCompass, LucideDownload, LucideGamepad2, LucidePlus],
  templateUrl: './server-rail.html',
  // The inner rail should be the real grid/flex item, not the custom component tag.
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerRail {
  // Inputs are data passed down from the parent app component.
  readonly servers = input.required<Server[]>();
  readonly mainView = input.required<'server' | 'friends' | 'dm'>();
  readonly selectedServerId = input.required<string>();
  readonly createServerModalVisible = input(false);
  readonly downloadModalVisible = input(false);

  // Outputs are events this child sends back up to the parent.
  readonly friendsOpened = output<void>();
  readonly serverSelected = output<string>();
  readonly serversReordered = output<{ draggedServerId: string; targetServerId: string }>();
  readonly createServerOpened = output<void>();
  readonly downloadOpened = output<void>();
  readonly tooltipShown = output<RailTooltipEvent>();
  readonly tooltipHidden = output<void>();
  readonly draggedServerId = signal<string | null>(null);
  readonly dropIndicatorTargetId = signal<string | null>(null);

  showTooltip(event: Event, label: string) {
    // The parent owns tooltip state, so this component only emits the request.
    this.tooltipShown.emit({ event, label });
  }

  serverInitials(serverName: string) {
    // Server initials are just an avatar fallback when there is no icon.
    const words = serverName
      .split(/\s+/)
      .map((word) => word.replace(/[^a-zA-Z0-9]/g, ''))
      .filter(Boolean);

    if (words.length === 0) {
      return 's';
    }

    if (words.length === 1) {
      return words[0].slice(0, 2);
    }

    return words.slice(0, 2).map((word) => word[0]).join('');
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

    this.dropIndicatorTargetId.set(targetServerId);
  }

  dropServer(event: DragEvent, targetServerId: string) {
    event.preventDefault();
    const draggedServerId = event.dataTransfer?.getData('text/plain') || this.draggedServerId();

    if (draggedServerId) {
      this.serversReordered.emit({ draggedServerId, targetServerId });
    }

    this.clearServerDragState();
  }

  clearServerDragState() {
    this.draggedServerId.set(null);
    this.dropIndicatorTargetId.set(null);
  }
}
