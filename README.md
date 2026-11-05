# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

## Product API

The catalog, product detail, and cart load products from `${VITE_API_URL}/products`.
Set `VITE_API_URL` in `.env.local` for local development or in the frontend
deployment environment. `.env.example` contains the deployed backend URL.

## PostHog feature flags

Set `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` in the frontend
environment. Components can use `useFeatureFlagEnabled('flag-key')` from
`src/providers/FeatureFlagsProvider.tsx`. It returns `undefined` until the flag
has loaded. PostHog event capture, autocapture, pageview capture, and session
recording are disabled.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
