import type { Config } from '@react-router/dev/config'

export default {
  // Static SPA: the build only emits client assets + index.html, no server needed.
  ssr: false,
} satisfies Config
