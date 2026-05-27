import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LucideChevronDown, LucideGamepad2 } from '@lucide/angular';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-register-page',
  imports: [RouterLink, LucideChevronDown, LucideGamepad2],
  templateUrl: './register-page.html',
})
export class RegisterPage {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  protected readonly authError = this.auth.authError;
  protected readonly isLoading = this.auth.isLoading;

  protected readonly months = ['Month', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  protected readonly days = ['Day', ...Array.from({ length: 31 }, (_, index) => String(index + 1))];
  protected readonly years = ['Year', ...Array.from({ length: 90 }, (_, index) => String(new Date().getFullYear() - 13 - index))];
  protected readonly selectedMonth = signal('Month');
  protected readonly selectedDay = signal('Day');
  protected readonly selectedYear = signal('Year');
  protected readonly birthDateComplete = computed(() => {
    return this.selectedMonth() !== 'Month' && this.selectedDay() !== 'Day' && this.selectedYear() !== 'Year';
  });

  protected updateMonth(value: string) {
    this.selectedMonth.set(value);
  }

  protected updateDay(value: string) {
    this.selectedDay.set(value);
  }

  protected updateYear(value: string) {
    this.selectedYear.set(value);
  }

  protected register(emailInput: HTMLInputElement, displayNameInput: HTMLInputElement, usernameInput: HTMLInputElement, passwordInput: HTMLInputElement) {
    const email = emailInput.value.trim();
    const displayName = displayNameInput.value.trim() || usernameInput.value.trim();
    const username = usernameInput.value.trim();
    const didStartRegister = this.auth.register(email, passwordInput.value, displayName, username, () => {
      passwordInput.value = '';
      this.router.navigateByUrl('/channels/gaming/general');
    });

    if (!didStartRegister) {
      passwordInput.focus();
    }
  }
}
