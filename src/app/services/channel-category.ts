import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChannelCategoryItem, ChannelCategoryKind } from '../models/channel-category.model';
import { apiBaseUrl } from './api-url';
import { ChatHubService } from './chat-hub';

@Injectable({
  providedIn: 'root',
})
export class ChannelCategory {
  private readonly http = inject(HttpClient);
  private readonly chatHub = inject(ChatHubService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly apiBaseUrl = apiBaseUrl();
  private readonly categoriesByServerState = signal<Record<string, ChannelCategoryItem[]>>({});

  readonly categoriesByServer = this.categoriesByServerState.asReadonly();

  constructor() {
    this.chatHub.serverChannelsChanged$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((serverId) => {
        this.loadCategoriesForServer(serverId);
      });
  }

  categoriesForServer(serverId: string) {
    return this.categoriesByServer()[serverId] ?? [];
  }

  categoriesLoadedForServer(serverId: string) {
    return this.categoriesByServer()[serverId] !== undefined;
  }

  categoryForKind(serverId: string, kind: ChannelCategoryKind) {
    return this.categoriesForServer(serverId).find((category) => category.kind === kind);
  }

  loadCategoriesForServer(serverId: string) {
    this.http
      .get<ChannelCategoryItem[]>(`${this.apiBaseUrl}/api/servers/${serverId}/channel-categories`, { withCredentials: true })
      .subscribe({
        next: (categories) => {
          this.categoriesByServerState.update((categoriesByServer) => ({
            ...categoriesByServer,
            [serverId]: categories,
          }));
        },
        error: () => undefined,
      });
  }

  updateCategory(serverId: string, categoryId: number, name: string, afterUpdate?: () => void) {
    this.http
      .put<ChannelCategoryItem>(
        `${this.apiBaseUrl}/api/servers/${serverId}/channel-categories/${categoryId}`,
        { name },
        { withCredentials: true },
      )
      .subscribe({
        next: (category) => {
          this.categoriesByServerState.update((categoriesByServer) => ({
            ...categoriesByServer,
            [serverId]: (categoriesByServer[serverId] ?? []).map((existing) =>
              existing.id === category.id ? category : existing,
            ),
          }));
          afterUpdate?.();
        },
        error: () => undefined,
      });
  }

  deleteCategory(serverId: string, categoryId: number, afterDelete?: () => void) {
    this.http
      .delete(`${this.apiBaseUrl}/api/servers/${serverId}/channel-categories/${categoryId}`, { withCredentials: true })
      .subscribe({
        next: () => {
          this.categoriesByServerState.update((categoriesByServer) => ({
            ...categoriesByServer,
            [serverId]: (categoriesByServer[serverId] ?? []).filter((category) => category.id !== categoryId),
          }));
          afterDelete?.();
        },
        error: () => undefined,
      });
  }
}
