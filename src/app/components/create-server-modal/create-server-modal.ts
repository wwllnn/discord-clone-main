import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import {
  LucideCamera,
  LucideChevronRight,
  LucideCompass,
  LucideGamepad2,
  LucidePlus,
  LucideShield,
  LucideSparkles,
  LucideUsers,
  LucideX,
} from '@lucide/angular';
import { ServerTemplateId } from '../../data/server-templates';

type CreateServerStep = 'template' | 'audience' | 'customize';

export type CreateServerRequest = {
  name: string;
  iconDataUrl: string | null;
  templateId: ServerTemplateId;
};

@Component({
  selector: 'app-create-server-modal',
  imports: [
    NgClass,
    LucideCamera,
    LucideChevronRight,
    LucideCompass,
    LucideGamepad2,
    LucidePlus,
    LucideShield,
    LucideSparkles,
    LucideUsers,
    LucideX,
  ],
  templateUrl: './create-server-modal.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateServerModal {
  readonly defaultName = input("will's server");

  readonly closed = output();
  readonly serverCreated = output<CreateServerRequest>();

  readonly step = signal<CreateServerStep>('template');
  readonly templateId = signal<ServerTemplateId>('create-my-own');
  readonly serverName = signal(this.defaultName());
  readonly iconDataUrl = signal<string | null>(null);
  readonly canCreateServer = computed(() => this.serverName().trim().length > 0);

  openAudienceStep(templateId: ServerTemplateId) {
    this.templateId.set(templateId);
    this.step.set('audience');
  }

  openCustomizeStep() {
    this.step.set('customize');
  }

  backStep() {
    if (this.step() === 'customize') {
      this.step.set('audience');
      return;
    }

    if (this.step() === 'audience') {
      this.step.set('template');
    }
  }

  updateServerName(event: Event) {
    const target = event.target;

    if (target instanceof HTMLInputElement) {
      this.serverName.set(target.value);
    }
  }

  uploadServerIcon(event: Event) {
    const target = event.target;
    const file = target instanceof HTMLInputElement ? target.files?.[0] : null;

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      if (typeof reader.result === 'string') {
        this.iconDataUrl.set(reader.result);
      }
    });
    reader.readAsDataURL(file);
  }

  createServer() {
    if (!this.canCreateServer()) {
      return;
    }

    this.serverCreated.emit({
      name: this.serverName(),
      iconDataUrl: this.iconDataUrl(),
      templateId: this.templateId(),
    });
  }
}
