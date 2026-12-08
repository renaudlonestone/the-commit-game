import type { Config } from '@react-router/dev/config'
import { basePath } from './base-path.ts'

export default {
  // Static SPA: the build only emits client assets + index.html, no server needed.
  ssr: false,
  basename: basePath,
} satisfies Config
