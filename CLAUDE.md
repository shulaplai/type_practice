# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start              # Dev server on port 9090 (mode=local, API → localhost:8002)
npm run build-dev      # Production build (mode=dev)
npm run build-prod     # Production build (mode=prod)
```

## Architecture

這是一個結合文化學習（詩詞）與語言技能（廣東話拼音）的實用網站。不論是用於廣東話教學，還是讓想練習粵拼（Jyutping）的人自我提升，都很有價值。為了實現你的需求，我們可以將網站設計成兩個核心模式：「練習模式（Follow Mode）」與「測驗模式（Task Mode）」。

**Stack:** React 18, Redux Toolkit + Redux Thunk, MUI 5, React Router 6, Webpack 5, i18next, FullCalendar, ECharts, Axios, @react-pdf/renderer

### Entry and rendering

`index.js` → `src/App.jsx` → `<Provider store={store}>` → `<ThemeWrapper>` (MUI theme from server-settable colors) → `<SnackbarProvider>` → `<Router>`.

All views in `Router.jsx` are `React.lazy()` loaded. Authenticated routes are wrapped in `<AuthMiddleware>` which checks `state.admin.token` in Redux and redirects to `/auth/login` if absent.

### State management (Redux)

Three slices: `global`, `admin`, `address` — registered in `src/store/index.js` under `configureStore`.

Each domain follows the same pattern under `src/store/<domain>/`:
- `action.js` — thunk action creators. Every async action returns `{ error, data }`. On success, dispatches a type from `src/store/types.js` to update the reducer.
- `reducer.js` — handles dispatched type → state mutation.

Action type constants are defined in `src/store/types.js`.

### API layer

All API calls go through `src/services/<domain>.js` files, which use the shared Axios instance from `src/services/base.js`.

The base Axios instance:
- Reads `baseURL` from `src/assets/config.js` — in local mode it points to `http://localhost:8002/api/erp`; in dev/prod it derives the API host from `window.location.origin` (`<subdomain>-api.<domain>.<tld>/api/erp`).
- Attaches `Bearer <token>` from Redux state on every request.
- On 401/403 response, dispatches `ADMIN_LOGOUT` and redirects to `/auth/login`.
- Standardizes response shape to `{ status, response }`.

### Routing

All routes are defined in `src/Router.jsx`. Public routes: `/auth/login`, `/client-form`, `/form/:qrcode`, `/booking-form/:qrcode`, and receipt download routes. Everything else requires auth.

### i18n

English (`en`) and Traditional Chinese (`tc`) with fallback to `tc`. Locale persisted in `localStorage['locale']`. Translation files in `src/assets/translation/`.

### Views

Each view lives in its own directory under `src/views/<ViewName>/`. Shared/reusable components are in `src/components/`.

### Environment modes

The app uses three Webpack build modes: `local`, `dev`, `prod`. Mode is injected at build time via `webpack.DefinePlugin` as `process.env.MODE`. This controls the API URL (`src/assets/config.js`) and production optimizations (minification, content hashing).

### Deployment

`deployment/` contains Docker and Kubernetes configs for three environments:
- `dev/` — local development (docker-compose)
- `uat/demo/` — UAT demo environment (Docker + K8s)
- `prod/fulalash/` and `prod/saas/` — production deployments (Docker + K8s)

The nginx config proxies API requests and serves the static SPA with `try_files` for client-side routing.
