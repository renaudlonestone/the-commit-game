import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router'
import type { ReactNode } from 'react'
import type { Route } from './+types/root'
import './app.css'

export const links: Route.LinksFunction = () => [
  { rel: 'icon', type: 'image/svg+xml', href: `${import.meta.env.BASE_URL}favicon.svg` },
]

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>The Commit Game</title>
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  return <Outlet />
}

export function HydrateFallback() {
  return (
    <div className="grid h-dvh place-items-center font-mono text-sm text-ide-muted">
      Loading repository…
    </div>
  )
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const title = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : 'Oops'
  const details = error instanceof Error ? error.message : 'An unexpected error occurred.'

  return (
    <main className="mx-auto max-w-3xl p-8 font-mono">
      <h1 className="mb-4 text-xl text-git-deleted">{title}</h1>
      <pre className="overflow-x-auto rounded-md bg-ide-panel p-4 text-sm whitespace-pre-wrap">
        {details}
      </pre>
      <a
        href={import.meta.env.BASE_URL}
        className="mt-6 inline-block text-ide-accent hover:underline"
      >
        ← Back to levels
      </a>
    </main>
  )
}
