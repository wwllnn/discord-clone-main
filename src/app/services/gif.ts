import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { GifSearchResult } from '../models/gif.model';
import { apiBaseUrl } from './api-url';

@Injectable({
  providedIn: 'root',
})
export class GifService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = apiBaseUrl();

  search(query: string) {
    return this.http.get<GifSearchResult[]>(
      `${this.apiBaseUrl}/api/gifs/search?q=${encodeURIComponent(query)}`,
      { withCredentials: true },
    );
  }
}
