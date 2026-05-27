import { Injectable, computed, signal } from '@angular/core';
import { randomThoughtBubblePrompt } from '../data/thought-bubble-prompts';

@Injectable({
  providedIn: 'root',
})
export class UserStatus {
  // This service owns the custom profile status/thought bubble state.
  private readonly thoughtBubblePromptState = signal<string>(randomThoughtBubblePrompt());
  private readonly customStatusTextState = signal<string | null>(null);
  private readonly statusDraftState = signal('');

  readonly thoughtBubblePrompt = this.thoughtBubblePromptState.asReadonly();
  readonly customStatusText = this.customStatusTextState.asReadonly();
  readonly statusDraft = this.statusDraftState.asReadonly();
  readonly thoughtBubbleText = computed(() => this.customStatusText() ?? this.thoughtBubblePrompt());
  readonly hasCustomStatus = computed(() => this.customStatusText() !== null);
  readonly statusPreviewText = computed(() => this.statusDraft().trim() || this.thoughtBubblePrompt());

  randomizePromptIfNoCustomStatus() {
    if (!this.customStatusText()) {
      this.thoughtBubblePromptState.set(randomThoughtBubblePrompt());
    }
  }

  startEditingStatus() {
    // Existing custom status starts in the input so the user can edit it.
    this.statusDraftState.set(this.customStatusText() ?? '');
  }

  updateDraft(value: string) {
    this.statusDraftState.set(value);
  }

  clearDraft() {
    this.statusDraftState.set('');
  }

  saveDraft() {
    const nextStatus = this.statusDraft().trim();
    this.customStatusTextState.set(nextStatus || null);
  }

  deleteCustomStatus() {
    this.customStatusTextState.set(null);
    this.clearDraft();
    this.thoughtBubblePromptState.set(randomThoughtBubblePrompt());
  }
}
