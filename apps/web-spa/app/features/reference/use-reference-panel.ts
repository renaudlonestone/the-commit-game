import { useState } from 'react'

const STORAGE_KEY = 'commit-game:reference-open'

/** Open/folded state of the reference panel, remembered across levels and visits. */
export function useReferencePanel() {
  const [open, setOpen] = useState(() => localStorage.getItem(STORAGE_KEY) === 'true')

  const toggle = () =>
    setOpen((previous) => {
      localStorage.setItem(STORAGE_KEY, String(!previous))
      return !previous
    })

  return { open, toggle }
}
