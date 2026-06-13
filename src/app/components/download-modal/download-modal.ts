import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { LucideApple, LucideChevronDown, LucideX } from '@lucide/angular';

@Component({
  selector: 'app-download-modal',
  imports: [
    LucideApple,
    LucideChevronDown,
    LucideX,
  ],
  templateUrl: './download-modal.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DownloadModal {
  readonly closed = output<void>();
}
