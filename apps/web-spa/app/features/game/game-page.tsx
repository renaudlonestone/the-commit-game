import { data } from 'react-router'
import { getLevel, levels } from '@/features/levels/levels'
import type { Route } from './+types/game-page'
import { GameScreen } from './components/game-screen'

export function clientLoader({ params }: Route.ClientLoaderArgs) {
  const level = getLevel(params.levelId)
  if (!level) throw data(`No level "${params.levelId}"`, { status: 404, statusText: 'Not Found' })

  const index = levels.indexOf(level)
  return {
    levelId: level.id,
    previousId: levels[index - 1]?.id ?? null,
    nextId: levels[index + 1]?.id ?? null,
  }
}

export function meta({ loaderData }: Route.MetaArgs) {
  const level = getLevel(loaderData?.levelId)
  return [{ title: level ? `${level.title} · The Commit Game` : 'The Commit Game' }]
}

export default function GamePage({ loaderData }: Route.ComponentProps) {
  const level = getLevel(loaderData.levelId)!
  // `key` resets the whole screen state when navigating between levels.
  return (
    <GameScreen
      key={level.id}
      level={level}
      levelCount={levels.length}
      previousId={loaderData.previousId}
      nextId={loaderData.nextId}
    />
  )
}
