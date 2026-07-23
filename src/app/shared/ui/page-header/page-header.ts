import { Component, input } from '@angular/core'

@Component({
  selector: 'gedoc-page-header',
  standalone: true,
  templateUrl: './page-header.html',
  styleUrl: './page-header.scss',
})
export class PageHeaderComponent {
  readonly context = input('')
  readonly title = input.required<string>()
  readonly description = input('')
}
