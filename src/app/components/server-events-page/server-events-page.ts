import { NgClass, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, output, signal, untracked } from '@angular/core';
import {
  LucideCalendarDays,
  LucideClock,
  LucideExternalLink,
  LucideMapPin,
  LucidePlus,
  LucideUsers,
  LucideVolume2,
} from '@lucide/angular';
import { ServerEventInterestedUser, ServerEventItem } from '../../models/server-event.model';
import { ServerEventService } from '../../services/server-event';

@Component({
  selector: 'app-server-events-page',
  imports: [
    NgClass,
    NgTemplateOutlet,
    LucideCalendarDays,
    LucideClock,
    LucideExternalLink,
    LucideMapPin,
    LucidePlus,
    LucideUsers,
    LucideVolume2,
  ],
  templateUrl: './server-events-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerEventsPage {
  private readonly serverEventService = inject(ServerEventService);
  private readonly destroyRef = inject(DestroyRef);

  readonly serverId = input.required<string>();
  readonly serverName = input.required<string>();
  readonly canManageEvents = input(false);

  readonly createEventOpened = output<void>();
  readonly eventEdited = output<ServerEventItem>();

  protected readonly now = signal(new Date());
  protected readonly isLoading = this.serverEventService.isLoading;
  protected readonly error = this.serverEventService.error;
  protected readonly events = computed(() => this.uniqueEvents(this.serverEventService.eventsForServer(this.serverId())));
  protected readonly upcomingEvents = computed(() => {
    const now = this.now().getTime();
    return this.events().filter((event) => this.eventFinishedAt(event) >= now);
  });
  protected readonly pastEvents = computed(() => {
    const now = this.now().getTime();
    return this.events()
      .filter((event) => this.eventFinishedAt(event) < now)
      .sort((left, right) => this.eventFinishedAt(right) - this.eventFinishedAt(left));
  });

  constructor() {
    const nowInterval = setInterval(() => this.now.set(new Date()), 30_000);
    this.destroyRef.onDestroy(() => clearInterval(nowInterval));

    effect(() => {
      const serverId = this.serverId();

      untracked(() => {
        this.serverEventService.loadEvents(serverId);
      });
    });
  }

  protected toggleRsvp(event: ServerEventItem) {
    this.serverEventService.toggleRsvp(this.serverId(), event);
  }

  protected deleteEvent(eventId: number) {
    this.serverEventService.deleteEvent(this.serverId(), eventId);
  }

  protected editEvent(event: ServerEventItem) {
    this.eventEdited.emit(event);
  }

  protected eventTrackId(event: ServerEventItem, index: number) {
    return `${event.id}-${event.startsAt}-${index}`;
  }

  protected formatDate(value: string) {
    return new Date(value).toLocaleDateString([], {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }

  protected formatTime(value: string) {
    return new Date(value).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  protected eventLocation(event: ServerEventItem) {
    if (event.eventType === 'Voice') {
      return event.voiceChannelName ?? 'Voice channel';
    }

    return event.eventType === 'External'
      ? event.externalUrl ?? 'External link'
      : event.physicalLocation ?? 'Location';
  }

  private eventFinishedAt(event: ServerEventItem) {
    return new Date(event.endsAt ?? event.startsAt).getTime();
  }

  private uniqueEvents(events: ServerEventItem[]) {
    return [...new Map(events.map((event) => [event.id, event])).values()];
  }

  protected eventInitials(title: string) {
    const words = title
      .split(/\s+/)
      .map((word) => word.replace(/[^a-zA-Z0-9]/g, ''))
      .filter(Boolean);

    if (words.length === 0) return 'ev';
    if (words.length === 1) return words[0].slice(0, 2).toLowerCase();
    return words.slice(0, 2).map((word) => word[0]).join('').toLowerCase();
  }

  protected visibleInterestedUsers(event: ServerEventItem) {
    return event.interestedUsers.slice(0, 5);
  }

  protected remainingInterestedCount(event: ServerEventItem) {
    return Math.max(0, event.interestedUsers.length - this.visibleInterestedUsers(event).length);
  }

  protected interestedUserInitials(user: ServerEventInterestedUser) {
    const words = user.name
      .split(/\s+/)
      .map((word) => word.replace(/[^a-zA-Z0-9]/g, ''))
      .filter(Boolean);

    if (words.length === 0) return user.username.slice(0, 2).toLowerCase();
    if (words.length === 1) return words[0].slice(0, 2).toLowerCase();
    return words.slice(0, 2).map((word) => word[0]).join('').toLowerCase();
  }
}
