export const environment = {
  production: true,
  apiUrl: '/api/v1',
  keycloak: {
    url: '/auth',
    realm: 'gedoc',
    citizenClientId: 'gedoc-citizen',
    internalClientId: 'gedoc-internal',
  },
}
