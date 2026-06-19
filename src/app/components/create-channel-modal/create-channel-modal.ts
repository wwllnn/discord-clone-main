import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, input, output, signal } from '@angular/core';
import {
  LucideHash,
  LucideLock,
  LucideMessageCircle,
  LucideSmile,
  LucideVolume2,
  LucideX,
} from '@lucide/angular';

export type CreateChannelType = 'text' | 'voice' | 'forum';
type CreateChannelMode = 'create' | 'edit';

export type CreateChannelRequest = {
  type: CreateChannelType;
  name: string;
};

@Component({
  selector: 'app-create-channel-modal',
  imports: [
    NgClass,
    LucideHash,
    LucideLock,
    LucideMessageCircle,
    LucideSmile,
    LucideVolume2,
    LucideX,
  ],
  templateUrl: './create-channel-modal.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateChannelModal implements OnInit {
  readonly mode = input<CreateChannelMode>('create');
  readonly initialType = input<CreateChannelType>('text');
  readonly sectionLabel = input('Text Channels');
  readonly initialName = input('');

  readonly closed = output<void>();
  readonly channelCreated = output<CreateChannelRequest>();
  readonly channelUpdated = output<string>();

  readonly selectedType = signal<CreateChannelType>('text');
  readonly channelName = signal('');
  readonly privateChannel = signal(false);

  ngOnInit() {
    this.selectedType.set(this.initialType());
    this.channelName.set(this.initialName());
  }

  selectType(type: CreateChannelType) {
    this.selectedType.set(type);
  }

  updateName(event: Event) {
    const target = event.target;

    if (target instanceof HTMLInputElement) {
      this.channelName.set(target.value);
    }
  }

  togglePrivateChannel() {
    this.privateChannel.update((enabled) => !enabled);
  }

  createChannel() {
    const name = this.channelName().trim();

    if (!name || this.selectedType() === 'forum') {
      return;
    }

    if (this.mode() === 'edit') {
      this.channelUpdated.emit(name);
      return;
    }

    this.channelCreated.emit({
      type: this.selectedType(),
      name,
    });
  }
}
