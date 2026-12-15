import { useSyncExternalStore } from 'react'

let version = 0
const subs = new Set<() => void>()
const bump = () => { version++; subs.forEach((f) => f()) }
if (typeof document !== 'undefined') {
  document.fonts.addEventListener('loadingdone', bump)
  document.fonts.ready.then(bump)
}
export function useFontsVersion() {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb) }, () => version)
}
