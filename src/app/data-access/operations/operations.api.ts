import { HttpClient } from '@angular/common/http'
import { Injectable, inject } from '@angular/core'
import { Observable } from 'rxjs'
import { environment } from '../../../environments/environment'
import { OpsSummary } from './operations.model'

@Injectable({ providedIn: 'root' })
export class OperationsApi {
  private readonly http = inject(HttpClient)

  summary(): Observable<OpsSummary> {
    return this.http.get<OpsSummary>(`${environment.apiUrl}/operations/summary`)
  }
}
