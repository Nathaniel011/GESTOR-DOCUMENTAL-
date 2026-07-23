import { Component, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { Button } from 'primeng/button'
import { InputText } from 'primeng/inputtext'
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header'
import { LiveRouteComponent } from '../../../shared/ui/live-route/live-route'

@Component({
  selector: 'gedoc-tracking-page',
  standalone: true,
  imports: [FormsModule, Button, InputText, PageHeaderComponent, LiveRouteComponent],
  templateUrl: './tracking.page.html',
  styleUrl: './tracking.page.scss',
})
export class TrackingPage {
  code = ''
  readonly found = signal(false)
  readonly active = signal(1)

  lookup() {
    if (!this.code.trim()) {
      this.found.set(false)
      return
    }
    this.found.set(true)
    this.active.set(Math.min(5, Math.max(0, this.code.trim().length % 6)))
  }
}
