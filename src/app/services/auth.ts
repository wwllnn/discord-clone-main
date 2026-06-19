import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { AuthUser } from '../models/auth.model';
import { AuthSessionRepository } from '../repositories/auth-session.repository';
import { apiBaseUrl } from './api-url';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  // The auth service owns login/logout state for the whole app.
  private readonly repository = inject(AuthSessionRepository);
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = apiBaseUrl();

  // Start locked until the backend confirms whether the Identity cookie is valid.
  readonly currentUser = signal<AuthUser | null>(null);
  readonly authError = signal<string | null>(null);
  readonly isLoading = signal(false);
  readonly sessionChecked = signal(false);

  constructor() {
    this.loadCurrentUser();
  }

  loadCurrentUser() {
    this.http
      .get<AuthUser>(`${this.apiBaseUrl}/api/auth/me`, { withCredentials: true })
      .subscribe({
        next: (user) => {
          this.saveUser(user);
          this.sessionChecked.set(true);
        },
        error: () => {
          this.currentUser.set(null);
          this.repository.clearSession();
          this.sessionChecked.set(true);
        },
      });
  }

  login(emailOrUsername: string, password: string, afterLogin?: () => void) {
    // Trim user input so spaces do not count as a real email/name.
    const trimmedLogin = emailOrUsername.trim();
    const trimmedPassword = password.trim();

    if (!trimmedLogin || !trimmedPassword) {
      this.authError.set('Enter your email/username and password.');
      return false;
    }

    this.isLoading.set(true);
    this.authError.set(null);

    this.http
      .post<AuthUser>(
        `${this.apiBaseUrl}/api/auth/login`,
        {
          emailOrUsername: trimmedLogin,
          password: trimmedPassword,
        },
        { withCredentials: true },
      )
      .subscribe({
        next: (user) => {
          this.saveUser(user);
          this.sessionChecked.set(true);
          this.isLoading.set(false);
          afterLogin?.();
        },
        error: (error: HttpErrorResponse) => {
          this.isLoading.set(false);
          this.authError.set(this.errorMessage(error, 'Login failed. Check your credentials and try again.'));
        },
      });

    return true;
  }

  register(email: string, password: string, displayName: string, userName: string, afterRegister?: () => void) {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();
    const trimmedName = displayName.trim();
    const trimmedUserName = userName.trim();

    if (!trimmedEmail || !trimmedPassword || !trimmedName || !trimmedUserName) {
      this.authError.set('Email, display name, username, and password are required.');
      return false;
    }

    this.isLoading.set(true);
    this.authError.set(null);

    this.http
      .post<AuthUser>(
        `${this.apiBaseUrl}/api/auth/register`,
        {
          email: trimmedEmail,
          password: trimmedPassword,
          displayName: trimmedName,
          userName: trimmedUserName,
        },
        { withCredentials: true },
      )
      .subscribe({
        next: (user) => {
          this.saveUser(user);
          this.sessionChecked.set(true);
          this.isLoading.set(false);
          afterRegister?.();
        },
        error: (error: HttpErrorResponse) => {
          this.isLoading.set(false);
          this.authError.set(this.errorMessage(error, 'Registration failed. Try a different email or username.'));
        },
      });

    return true;
  }

  loginDemoUser() {
    this.login('will@example.com', 'password');
  }

  loginDemoMaya() {
    this.login('maya@example.com', 'password');
  }

  loginDemoSam() {
    this.login('sam@example.com', 'password');
  }

  updateAvatar(avatarDataUrl: string | null) {
    this.http
      .patch<AuthUser>(
        `${this.apiBaseUrl}/api/auth/avatar`,
        { avatarDataUrl },
        { withCredentials: true },
      )
      .subscribe({
        next: (user) => this.saveUser(user),
        error: () => undefined,
      });
  }

  logout() {
    this.currentUser.set(null);
    this.repository.clearSession();
    this.sessionChecked.set(true);
    this.http.post(`${this.apiBaseUrl}/api/auth/logout`, {}, { withCredentials: true }).subscribe({
      error: () => undefined,
    });
  }

  private saveUser(user: AuthUser) {
    this.currentUser.set(user);
    this.repository.saveSession(user);
  }

  private errorMessage(error: HttpErrorResponse, fallback: string) {
    const response = error.error as { errors?: string[] } | null;
    return response?.errors?.[0] ?? fallback;
  }
}
