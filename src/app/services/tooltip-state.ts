import { Injectable, signal } from '@angular/core';

export type RailTooltip = {
  label: string;
  top: number;
};

export type ToolbarTooltip = {
  label: string;
  left: number;
  top: number;
  placement: 'top' | 'bottom';
};

@Injectable({
  providedIn: 'root',
})
export class TooltipState {
  readonly railTooltip = signal<RailTooltip | null>(null);
  readonly toolbarTooltip = signal<ToolbarTooltip | null>(null);

  showRailTooltip(event: Event, label: string) {
    const button = event.currentTarget;

    if (!(button instanceof HTMLElement)) {
      return;
    }

    const rect = button.getBoundingClientRect();
    this.railTooltip.set({
      label,
      top: rect.top + rect.height / 2,
    });
  }

  hideRailTooltip() {
    this.railTooltip.set(null);
  }

  showToolbarTooltip(event: Event, label: string, placement: 'top' | 'bottom' = 'bottom') {
    const button = event.currentTarget;

    if (!(button instanceof HTMLElement)) {
      return;
    }

    const rect = button.getBoundingClientRect();
    this.toolbarTooltip.set({
      label,
      left: rect.left + rect.width / 2,
      top: placement === 'top' ? rect.top - 48 : rect.bottom + 8,
      placement,
    });
  }

  hideToolbarTooltip() {
    this.toolbarTooltip.set(null);
  }
}
