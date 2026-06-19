import { computed, Injectable, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { DiscoveryView } from '../data/discovery';

export type MainView = 'server' | 'friends' | 'dm' | 'discover' | 'events';

@Injectable({ providedIn: 'root' })
export class AppNavigation {
  readonly currentPath = signal(window.location.pathname);
  readonly mainView = signal<MainView>('server');
  readonly discoveryView = signal<DiscoveryView>('servers');
  readonly authRouteVisible = computed(() => ['/login', '/register'].includes(this.currentPath()));

  constructor(private readonly router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.currentPath.set(event.urlAfterRedirects.split('?')[0]);
      }
    });

    this.syncViewFromPath(window.location.pathname);
  }

  openServer(serverId: string, channelName: string) {
    this.mainView.set('server');
    this.pushPath(`/channels/${serverId}/${channelName}`);
  }

  openChannel(serverId: string, channelName: string) {
    this.mainView.set('server');
    this.pushPath(`/channels/${serverId}/${channelName}`);
  }

  openFriends() {
    this.mainView.set('friends');
    this.pushPath('/channels/@me');
  }

  openDirectMessage() {
    this.mainView.set('dm');
  }

  openDiscovery(view: DiscoveryView = 'servers') {
    this.discoveryView.set(view);
    this.mainView.set('discover');
    this.pushPath(`/discovery/${view}`);
  }

  openEvents(serverId: string) {
    this.mainView.set('events');
    this.pushPath(`/channels/${serverId}/events`);
  }

  resetToServer() {
    this.mainView.set('server');
  }

  private syncViewFromPath(path: string) {
    if (path === '/discovery/apps') {
      this.discoveryView.set('apps');
      this.mainView.set('discover');
      return;
    }

    if (path === '/discovery/servers') {
      this.discoveryView.set('servers');
      this.mainView.set('discover');
      return;
    }

    if (path === '/channels/@me') {
      this.mainView.set('friends');
    }
  }

  private pushPath(path: string) {
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
      this.currentPath.set(path);
    }
  }
}
