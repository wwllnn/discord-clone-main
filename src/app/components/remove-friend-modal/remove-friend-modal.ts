import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideX } from '@lucide/angular';
import { MemberItem } from '../../models/member.model';

@Component({
  selector: 'app-remove-friend-modal',
  imports: [LucideX],
  templateUrl: './remove-friend-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RemoveFriendModal {
  readonly friend = input<MemberItem | null | undefined>(null);
  readonly closed = output<void>();
  readonly confirmed = output<void>();
}
