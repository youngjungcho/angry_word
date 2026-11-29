const KEY = 'aw_relief'

export function readRelief(): number {
  try {
    return Number(localStorage.getItem(KEY) ?? 0) || 0
  } catch {
    return 0
  }
}

export function addRelief(): number {
  const n = readRelief() + 1
  try {
    localStorage.setItem(KEY, String(n))
  } catch {}
  return n
}
