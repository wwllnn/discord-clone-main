import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LucideCheck } from '@lucide/angular';
import { discoveryContent, DiscoveryView } from '../../data/discovery';

@Component({
  selector: 'app-discovery-page',
  imports: [NgClass, LucideCheck],
  templateUrl: './discovery-page.html',
  host: {
    class: 'flex min-h-0 flex-1',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiscoveryPage {
  readonly view = input.required<DiscoveryView>();
  readonly category = input.required<string>();
  readonly content = computed(() => discoveryContent(this.view(), this.category()));
}
