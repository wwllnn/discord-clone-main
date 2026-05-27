import { Injectable } from '@angular/core';
import { AuthUser } from '../models/auth.model';
import { loadFromLocalStorage, saveToLocalStorage } from './local-storage';

@Injectable({
  providedIn: 'root',
})
export class AuthSessionRepository {
  // One storage key keeps auth data separate from messages and servers.
  private readonly storageKey = 'discord-clone.auth-session.v1';

  loadSession() {
    return loadFromLocalStorage<AuthUser | null>(this.storageKey, null);
  }

  saveSession(user: AuthUser) {
    saveToLocalStorage(this.storageKey, user);
  }

  clearSession() {
    saveToLocalStorage<AuthUser | null>(this.storageKey, null);
  }
}
