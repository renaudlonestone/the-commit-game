import { index, route } from '@react-router/dev/routes'
import type { RouteConfig } from '@react-router/dev/routes'

export default [
  index('features/home/home-page.tsx'),
  route('levels/:levelId', 'features/game/game-page.tsx'),
] satisfies RouteConfig
