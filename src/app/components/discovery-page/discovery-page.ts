import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LucideCheck } from '@lucide/angular';
import { discoveryContent, DiscoveryView } from '../../data/discovery';

@Component({
  selector: 'app-discovery-page',
  imports: [NgClass, LucideCheck],
  templateUrl: './discovery-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiscoveryPage {
  readonly view = input.required<DiscoveryView>();
  readonly content = computed(() => discoveryContent(this.view()));
}
