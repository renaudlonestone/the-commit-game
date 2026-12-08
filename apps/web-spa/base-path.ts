// URL path the app is served under, e.g. `BASE_PATH=/the-commit-game pnpm build`.
// Defaults to `/`. Normalized with a leading and trailing slash, as Vite's `base`
// requires, and shared with React Router's `basename` so the two always match.
const trimmed = (process.env.BASE_PATH ?? '').replace(/^\/+|\/+$/g, '')

export const basePath = trimmed ? `/${trimmed}/` : '/'
