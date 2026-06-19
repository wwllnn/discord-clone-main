import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, input, output, signal } from '@angular/core';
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
import { resizeImageToDataUrl } from '../../utils/image-data-url';

type CreateServerStep = 'template' | 'audience' | 'customize';
type CreateServerMode = 'create' | 'edit';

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
export class CreateServerModal implements OnInit {
  readonly mode = input<CreateServerMode>('create');
  readonly defaultName = input("will's server");
  readonly initialName = input('');
  readonly initialIconDataUrl = input<string | null>(null);

  readonly closed = output();
  readonly serverCreated = output<CreateServerRequest>();
  readonly serverUpdated = output<Omit<CreateServerRequest, 'templateId'>>();

  readonly step = signal<CreateServerStep>('template');
  readonly templateId = signal<ServerTemplateId>('create-my-own');
  readonly serverName = signal('');
  readonly iconDataUrl = signal<string | null>(null);
  readonly canCreateServer = computed(() => this.serverName().trim().length > 0);

  ngOnInit() {
    this.serverName.set(this.mode() === 'edit' ? this.initialName() : this.defaultName());
    this.iconDataUrl.set(this.mode() === 'edit' ? this.initialIconDataUrl() : null);
    this.step.set(this.mode() === 'edit' ? 'customize' : 'template');
  }

  openAudienceStep(templateId: ServerTemplateId) {
    this.templateId.set(templateId);
    this.step.set('audience');
  }

  openCustomizeStep() {
    this.step.set('customize');
  }

  backStep() {
    if (this.mode() === 'edit') {
      this.closed.emit();
      return;
    }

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

    void resizeImageToDataUrl(file).then((dataUrl) => {
      this.iconDataUrl.set(dataUrl);
    });
  }

  createServer() {
    if (!this.canCreateServer()) {
      return;
    }

    if (this.mode() === 'edit') {
      this.serverUpdated.emit({
        name: this.serverName(),
        iconDataUrl: this.iconDataUrl(),
      });
      return;
    }

    this.serverCreated.emit({
      name: this.serverName(),
      iconDataUrl: this.iconDataUrl(),
      templateId: this.templateId(),
    });
  }

}
