import { HttpClient } from '@angular/common/http'
import { Injectable, inject } from '@angular/core'
import { Observable } from 'rxjs'
import { environment } from '../../../environments/environment'
import { CaseFileSummary } from './case-file.model'

@Injectable({ providedIn: 'root' })
export class CaseFileApi {
  private readonly http = inject(HttpClient)
  private readonly base = `${environment.apiUrl}/cases`

  list(): Observable<CaseFileSummary[]> {
    return this.http.get<CaseFileSummary[]>(this.base)
  }

  getById(id: string): Observable<CaseFileSummary> {
    return this.http.get<CaseFileSummary>(`${this.base}/${id}`)
  }
}
