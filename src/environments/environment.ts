export const environment = {
  production: false,
  apiUrl: 'http://localhost:8090/api/v1',
  keycloak: {
    url: 'http://localhost:8180',
    realm: 'gedoc',
    citizenClientId: 'gedoc-citizen',
    internalClientId: 'gedoc-internal',
  },
}
