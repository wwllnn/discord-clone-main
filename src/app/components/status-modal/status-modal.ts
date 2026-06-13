import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  LucideGamepad2,
  LucidePlus,
  LucideSmile,
  LucideX,
} from '@lucide/angular';
import { presenceDotClass, presenceIcon, UserPresence } from '../../models/presence.model';

@Component({
  selector: 'app-status-modal',
  imports: [
    NgClass,
    LucideGamepad2,
    LucidePlus,
    LucideSmile,
    LucideX,
  ],
  templateUrl: './status-modal.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusModal {
  readonly statusDraft = input('');
  readonly statusPreviewText = input('');
  readonly thoughtBubblePrompt = input('');
  readonly currentPresence = input<UserPresence>('online');
  readonly footerUserName = input('');
  readonly footerUserTag = input('');

  readonly closed = output<void>();
  readonly draftChanged = output<string>();
  readonly draftCleared = output<void>();
  readonly saved = output<void>();

  updateDraft(event: Event) {
    const target = event.target;

    if (target instanceof HTMLInputElement) {
      this.draftChanged.emit(target.value);
    }
  }

  presenceDotClass(presence: UserPresence) {
    return presenceDotClass(presence);
  }

  presenceIcon(presence: UserPresence) {
    return presenceIcon(presence);
  }
}
