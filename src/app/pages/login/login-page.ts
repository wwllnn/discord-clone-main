import { Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { LucideGamepad2, LucideInfo } from '@lucide/angular';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login-page',
  imports: [NgClass, RouterLink, LucideGamepad2, LucideInfo],
  templateUrl: './login-page.html',
})
export class LoginPage {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  protected readonly authError = this.auth.authError;
  protected readonly isLoading = this.auth.isLoading;
  protected readonly demoAccounts = [
    {
      email: 'will@example.com',
      password: 'password',
      name: 'will',
      role: 'Owner',
      initial: 'W',
      avatarClass: 'bg-indigo-500',
      roleClass: 'bg-yellow-400/15 text-yellow-200 ring-yellow-300/25',
    },
    {
      email: 'maya@example.com',
      password: 'password',
      name: 'maya',
      role: 'Admin',
      initial: 'M',
      avatarClass: 'bg-rose-500',
      roleClass: 'bg-violet-400/15 text-violet-100 ring-violet-300/25',
    },
    {
      email: 'sam@example.com',
      password: 'password',
      name: 'Sam',
      role: 'Member',
      initial: 'S',
      avatarClass: 'bg-emerald-500',
      roleClass: 'bg-zinc-400/15 text-zinc-100 ring-zinc-300/25',
    },
  ];

  protected login(emailInput: HTMLInputElement, passwordInput: HTMLInputElement) {
    const didStartLogin = this.auth.login(emailInput.value, passwordInput.value, () => {
      passwordInput.value = '';
      this.router.navigateByUrl('/channels/gaming/general');
    });

    if (!didStartLogin) {
      passwordInput.focus();
    }
  }

  protected quickLogin(email: string) {
    this.auth.login(email, 'password', () => {
      this.router.navigateByUrl('/channels/gaming/general');
    });
  }
}
