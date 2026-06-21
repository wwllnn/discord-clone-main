import { Injectable, signal } from '@angular/core';
import { CreateChannelType } from '../components/create-channel-modal/create-channel-modal';

export type CreateChannelAction = {
  id: number;
  type: CreateChannelType;
};

@Injectable({
  providedIn: 'root',
})
export class ChannelSidebarActions {
  private readonly createChannelRequestState = signal<CreateChannelAction | null>(null);
  private readonly closeRequestState = signal(0);
  readonly createChannelRequest = this.createChannelRequestState.asReadonly();
  readonly closeRequest = this.closeRequestState.asReadonly();

  requestCreateChannel(type: CreateChannelType) {
    this.createChannelRequestState.set({
      id: Date.now(),
      type,
    });
  }

  requestClose() {
    this.closeRequestState.update((id) => id + 1);
  }
}
