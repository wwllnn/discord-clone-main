import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LucideGamepad2 } from '@lucide/angular';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login-page',
  imports: [RouterLink, LucideGamepad2],
  templateUrl: './login-page.html',
})
export class LoginPage {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  protected readonly authError = this.auth.authError;
  protected readonly isLoading = this.auth.isLoading;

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
