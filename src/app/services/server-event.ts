import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { ServerEventItem, ServerEventRequest } from '../models/server-event.model';
import { apiBaseUrl } from './api-url';
import { ChatHubService } from './chat-hub';

@Injectable({
  providedIn: 'root',
})
export class ServerEventService {
  private readonly http = inject(HttpClient);
  private readonly chatHub = inject(ChatHubService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly apiBaseUrl = apiBaseUrl();
  private readonly eventsByServerId = signal<Record<string, ServerEventItem[]>>({});
  private readonly loadVersionsByServerId = new Map<string, number>();

  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  private subscription = this.chatHub.serverEventsChanged$
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe((serverId) => {
      this.loadEvents(serverId);
    });

  eventsForServer(serverId: string) {
    return this.eventsByServerId()[serverId] ?? [];
  }

  loadEvents(serverId: string) {
    if (!serverId) {
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);
    const loadVersion = (this.loadVersionsByServerId.get(serverId) ?? 0) + 1;
    this.loadVersionsByServerId.set(serverId, loadVersion);

    this.http
      .get<ServerEventItem[]>(`${this.apiBaseUrl}/api/servers/${serverId}/events`, { withCredentials: true })
      .subscribe({
        next: (events) => {
          if (this.loadVersionsByServerId.get(serverId) !== loadVersion) {
            return;
          }

          this.eventsByServerId.update((eventsByServerId) => ({
            ...eventsByServerId,
            [serverId]: this.normalizeEvents(events),
          }));
          this.isLoading.set(false);
        },
        error: () => {
          this.error.set('Could not load events.');
          this.isLoading.set(false);
        },
      });
  }

  createEvent(serverId: string, request: ServerEventRequest, afterCreate?: () => void) {
    this.error.set(null);

    this.http
      .post<ServerEventItem>(`${this.apiBaseUrl}/api/servers/${serverId}/events`, request, { withCredentials: true })
      .subscribe({
        next: (event) => {
          this.eventsByServerId.update((eventsByServerId) => ({
            ...eventsByServerId,
            [serverId]: this.normalizeEvents([...(eventsByServerId[serverId] ?? []), event]),
          }));
          this.loadEvents(serverId);
          afterCreate?.();
        },
        error: () => this.error.set('Could not create event.'),
      });
  }

  updateEvent(serverId: string, eventId: number, request: ServerEventRequest, afterUpdate?: () => void) {
    this.error.set(null);

    this.http
      .put<ServerEventItem>(`${this.apiBaseUrl}/api/servers/${serverId}/events/${eventId}`, request, { withCredentials: true })
      .subscribe({
        next: (event) => {
          this.eventsByServerId.update((eventsByServerId) => ({
            ...eventsByServerId,
            [serverId]: this.normalizeEvents((eventsByServerId[serverId] ?? [])
              .map((existingEvent) => existingEvent.id === event.id ? event : existingEvent)),
          }));
          this.loadEvents(serverId);
          afterUpdate?.();
        },
        error: () => this.error.set('Could not update event.'),
      });
  }

  deleteEvent(serverId: string, eventId: number) {
    this.eventsByServerId.update((eventsByServerId) => ({
      ...eventsByServerId,
      [serverId]: (eventsByServerId[serverId] ?? []).filter((event) => event.id !== eventId),
    }));

    this.http
      .delete(`${this.apiBaseUrl}/api/servers/${serverId}/events/${eventId}`, { withCredentials: true })
      .subscribe({
        next: () => this.loadEvents(serverId),
        error: () => this.loadEvents(serverId),
      });
  }

  toggleRsvp(serverId: string, event: ServerEventItem) {
    const nextEvent = {
      ...event,
      currentUserRsvped: !event.currentUserRsvped,
      rsvpCount: Math.max(0, event.rsvpCount + (event.currentUserRsvped ? -1 : 1)),
    };

    this.eventsByServerId.update((eventsByServerId) => ({
      ...eventsByServerId,
      [serverId]: this.normalizeEvents((eventsByServerId[serverId] ?? [])
        .map((existingEvent) => existingEvent.id === event.id ? nextEvent : existingEvent)),
    }));

    const request = event.currentUserRsvped
      ? this.http.delete(`${this.apiBaseUrl}/api/servers/${serverId}/events/${event.id}/rsvp`, { withCredentials: true })
      : this.http.post(`${this.apiBaseUrl}/api/servers/${serverId}/events/${event.id}/rsvp`, {}, { withCredentials: true });

    request.subscribe({
      next: () => this.loadEvents(serverId),
      error: () => this.loadEvents(serverId),
    });
  }

  private sortEvents(left: ServerEventItem, right: ServerEventItem) {
    return new Date(left.startsAt).getTime() - new Date(right.startsAt).getTime();
  }

  private normalizeEvents(events: ServerEventItem[]) {
    return [...new Map(events.map((event) => [event.id, event])).values()]
      .sort(this.sortEvents);
  }
}
