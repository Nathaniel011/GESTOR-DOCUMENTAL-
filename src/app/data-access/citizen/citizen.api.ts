import { HttpClient } from '@angular/common/http'
import { Injectable, inject } from '@angular/core'
import { Observable } from 'rxjs'
import { environment } from '../../../environments/environment'
import {
  CreatePreRegistrationRequest,
  PreRegistration,
} from './pre-registration.model'

@Injectable({ providedIn: 'root' })
export class CitizenApi {
  private readonly http = inject(HttpClient)
  private readonly base = `${environment.apiUrl}/citizen`

  listPreRegistrations(): Observable<PreRegistration[]> {
    return this.http.get<PreRegistration[]>(`${this.base}/pre-registrations`)
  }

  createPreRegistration(body: CreatePreRegistrationRequest): Observable<PreRegistration> {
    return this.http.post<PreRegistration>(`${this.base}/pre-registrations`, body)
  }

  submitPreRegistration(id: string): Observable<PreRegistration> {
    return this.http.post<PreRegistration>(`${this.base}/pre-registrations/${id}/submit`, {})
  }

  downloadReceipt(id: string): Observable<Blob> {
    return this.http.get(`${this.base}/pre-registrations/${id}/receipt`, {
      responseType: 'blob',
    })
  }
}
