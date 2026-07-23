import { Component, input } from '@angular/core'

const STAGES = [
  'Recepción',
  'Asignación',
  'Revisión',
  'Aprobación',
  'Despacho',
  'Cierre',
] as const

@Component({
  selector: 'gedoc-live-route',
  standalone: true,
  template: `
    <ol class="live-route" aria-label="Ruta del trámite">
      @for (stage of stages; track stage; let i = $index) {
        <li
          [class.is-done]="i < activeIndex()"
          [class.is-active]="i === activeIndex()"
        >
          <span class="marker" aria-hidden="true">
            @if (i < activeIndex()) { ✓ } @else { {{ i + 1 }} }
          </span>
          <span class="label">{{ stage }}</span>
        </li>
      }
    </ol>
  `,
  styles: `
    .live-route {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 0.5rem;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    li {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      align-items: flex-start;
      border-top: 2px solid var(--gedoc-line);
      padding-top: 0.6rem;
      color: #5a6673;
      font-size: 0.85rem;
    }
    .marker {
      font-family: var(--gedoc-mono);
      width: 1.6rem;
      height: 1.6rem;
      border: 1px solid var(--gedoc-line);
      border-radius: 999px;
      display: grid;
      place-items: center;
      background: var(--gedoc-paper);
    }
    .is-done {
      border-top-color: var(--gedoc-ok);
      color: var(--gedoc-ink);
    }
    .is-done .marker {
      border-color: var(--gedoc-ok);
      color: var(--gedoc-ok);
    }
    .is-active {
      border-top-color: var(--gedoc-active);
      color: var(--gedoc-ink);
    }
    .is-active .marker {
      border-color: var(--gedoc-active);
      animation: pulse 1.6s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.08); }
    }
    @media (prefers-reduced-motion: reduce) {
      .is-active .marker { animation: none; }
    }
    @media (max-width: 800px) {
      .live-route { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }
  `,
})
export class LiveRouteComponent {
  readonly stages = STAGES
  readonly activeIndex = input(0)
}
