import { HttpClient } from '@angular/common/http'
import { Injectable, inject } from '@angular/core'
import { Observable } from 'rxjs'
import { environment } from '../../../environments/environment'
import { WorkflowTask } from './workflow.model'

@Injectable({ providedIn: 'root' })
export class WorkflowApi {
  private readonly http = inject(HttpClient)
  private readonly base = `${environment.apiUrl}/workflow`

  listTasks(): Observable<WorkflowTask[]> {
    return this.http.get<WorkflowTask[]>(`${this.base}/tasks`)
  }

  claimTask(taskId: string): Observable<void> {
    return this.http.post<void>(`${this.base}/tasks/${taskId}/claim`, {})
  }

  completeTask(taskId: string, variables: Record<string, unknown> = {}): Observable<void> {
    return this.http.post<void>(`${this.base}/tasks/${taskId}/complete`, variables)
  }
}
