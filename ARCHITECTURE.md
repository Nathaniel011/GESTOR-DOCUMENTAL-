# Frontend GEDOC — estructura

Angular 21 standalone organizado por capas (estilo feature-based senior).

```
src/app/
  core/                 # Singleton app-wide
    auth/               # Keycloak PKCE, guards
    http/               # interceptors
    layout/             # shell navegación
    theme/              # PrimeNG preset
  data-access/          # APIs HTTP + modelos por dominio
    cases/
    citizen/
    catalog/
    workflow/
    operations/
  shared/ui/            # Componentes presentacionales reutilizables
  features/             # Rutas lazy por portal
    public/             # landing + seguimiento
    citizen/
    internal/
  app.config.ts
  app.routes.ts         # compone *_ROUTES de cada feature
```

## Convenciones

- Páginas: `*.page.ts` + `*.page.html` + `*.page.scss`
- Rutas de feature: `*.routes.ts` con `loadComponent`
- Sin “god services”: un API por dominio en `data-access/`
- Tokens SCSS en `packages/ui-tokens` (raíz del repo)
- Contratos OpenAPI en `packages/api-client`

## Arranque

```powershell
npm install
npm start
```

Puerto `4300`. API: `http://localhost:8090/api/v1`.
