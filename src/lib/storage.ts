const KEY = 'golden-plan-editorial-demo:v1'

export function loadState<T extends object>(fallback: T): T {
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? { ...fallback, ...(JSON.parse(raw) as Partial<T>) } : fallback
  } catch {
    return fallback
  }
}

export function saveState<T>(state: T): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage may be full or blocked (private mode): the demo keeps working in memory.
  }
}
