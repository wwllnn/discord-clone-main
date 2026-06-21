import { computed, Injectable, inject, signal } from '@angular/core';
import { defaultDiscoveryCategory, discoveryContent } from '../data/discovery';
import { AppNavigation } from './app-navigation';

@Injectable({
  providedIn: 'root',
})
export class DiscoveryState {
  private readonly appNavigation = inject(AppNavigation);
  private readonly selectedCategoryState = signal(defaultDiscoveryCategory(this.appNavigation.discoveryView()));

  readonly view = this.appNavigation.discoveryView;
  readonly selectedCategory = this.selectedCategoryState.asReadonly();
  readonly content = computed(() => discoveryContent(this.view(), this.selectedCategory()));
  readonly categories = computed(() => this.content().categories);
  readonly enabledCategories = computed(() => this.content().enabledCategories);
  readonly title = computed(() => this.content().title);

  setCategory(category: string) {
    if (!this.enabledCategories().includes(category)) {
      return;
    }

    this.selectedCategoryState.set(category);
  }

  resetCategory() {
    this.selectedCategoryState.set(defaultDiscoveryCategory(this.view()));
  }
}
