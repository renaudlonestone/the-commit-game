import { useSyncExternalStore } from 'react'

const PROGRESS_KEY = 'commit-game:progress:v1'
const DRAFT_KEY_PREFIX = 'commit-game:draft:'

export interface CompletedLevel {
  message: string
  completedAt: string
}

export type Progress = Record<string, CompletedLevel>

const EMPTY: Progress = {}
const listeners = new Set<() => void>()
let cache: Progress | null = null

function read(): Progress {
  if (cache) return cache
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}')
    cache = parsed && typeof parsed === 'object' ? (parsed as Progress) : EMPTY
  } catch {
    cache = EMPTY
  }
  return cache
}

function write(progress: Progress) {
  cache = progress
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== PROGRESS_KEY) return
    cache = null
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, read, () => EMPTY)
}

export function markLevelCompleted(levelId: string, message: string) {
  write({ ...read(), [levelId]: { message, completedAt: new Date().toISOString() } })
}

export function resetProgress() {
  write({})
}

export function loadDraft(levelId: string): string {
  return localStorage.getItem(DRAFT_KEY_PREFIX + levelId) ?? ''
}

export function saveDraft(levelId: string, message: string) {
  localStorage.setItem(DRAFT_KEY_PREFIX + levelId, message)
}
