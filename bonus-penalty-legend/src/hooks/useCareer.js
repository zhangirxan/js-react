import { useState } from 'react'

const KEY = 'penalty-legend-career'

const EMPTY = { tournaments: 0, trophies: 0, goals: 0, shots: 0, saves: 0, faced: 0, bestRun: null }

function load() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return EMPTY
  }
}

// career stats that survive closing the browser
export default function useCareer() {
  const [career, setCareer] = useState(load)

  function update(changes) {
    setCareer((prev) => {
      const next = { ...prev, ...changes(prev) }
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        // storage is full or blocked — stats just won't be saved
      }
      return next
    })
  }

  function reset() {
    update(() => EMPTY)
  }

  return { career, update, reset }
}
