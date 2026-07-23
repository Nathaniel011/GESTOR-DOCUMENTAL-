import { Component, OnInit, inject, signal } from '@angular/core'
import { Button } from 'primeng/button'
import { TableModule } from 'primeng/table'
import { WorkflowApi } from '../../../../data-access/workflow/workflow.api'
import { WorkflowTask } from '../../../../data-access/workflow/workflow.model'
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header'

@Component({
  selector: 'gedoc-inbox-page',
  standalone: true,
  imports: [Button, TableModule, PageHeaderComponent],
  templateUrl: './inbox.page.html',
  styleUrl: './inbox.page.scss',
})
export class InboxPage implements OnInit {
  private readonly workflowApi = inject(WorkflowApi)
  readonly tasks = signal<WorkflowTask[]>([])

  ngOnInit() {
    this.reload()
  }

  reload() {
    this.workflowApi.listTasks().subscribe({
      next: (tasks) => this.tasks.set(tasks),
      error: () => this.tasks.set([]),
    })
  }

  claim(id: string) {
    this.workflowApi.claimTask(id).subscribe({ next: () => this.reload() })
  }

  complete(id: string) {
    this.workflowApi.completeTask(id).subscribe({ next: () => this.reload() })
  }
}
