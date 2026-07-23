import { Component, input } from '@angular/core'

@Component({
  selector: 'gedoc-status-chip',
  standalone: true,
  template: `<span class="status" [attr.data-tone]="tone()">{{ value() }}</span>`,
  styles: `
    .status {
      font-family: var(--gedoc-mono);
      font-size: 0.8rem;
      border: 1px solid var(--gedoc-line);
      padding: 0.15rem 0.45rem;
      border-radius: 0.35rem;
      white-space: nowrap;
    }
    .status[data-tone='ok'] { border-color: var(--gedoc-ok); color: var(--gedoc-ok); }
    .status[data-tone='warn'] { border-color: var(--gedoc-warn); color: var(--gedoc-warn); }
    .status[data-tone='danger'] { border-color: var(--gedoc-danger); color: var(--gedoc-danger); }
    .status[data-tone='active'] { border-color: var(--gedoc-active); color: var(--gedoc-active); }
  `,
})
export class StatusChipComponent {
  readonly value = input.required<string>()
  readonly tone = input<'default' | 'ok' | 'warn' | 'danger' | 'active'>('default')
}
