export interface PreRegistration {
  id: string
  procedureCode: string
  subject: string
  status: string
  trackingCode?: string
  createdAt?: string
}

export interface CreatePreRegistrationRequest {
  procedureCode: string
  subject: string
  description?: string
}
