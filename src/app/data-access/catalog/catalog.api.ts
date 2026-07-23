import { HttpClient } from '@angular/common/http'
import { Injectable, inject } from '@angular/core'
import { Observable } from 'rxjs'
import { environment } from '../../../environments/environment'
import { ProcedureCatalog } from './catalog.model'

@Injectable({ providedIn: 'root' })
export class CatalogApi {
  private readonly http = inject(HttpClient)

  listProcedures(): Observable<ProcedureCatalog[]> {
    return this.http.get<ProcedureCatalog[]>(`${environment.apiUrl}/catalogs/procedures`)
  }
}
