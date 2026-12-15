import { useCallback, useSyncExternalStore } from 'react'

/*
 * Favoritos do estoque, salvos no navegador. Qualquer card que mudar a lista
 * avisa os outros (mesma aba via evento próprio, outras abas via "storage").
 */
const KEY = 'edinho:favoritos'
const EVENT = 'edinho:favoritos'
const EMPTY = []
let cache = null

function read() {
  if (cache) return cache
  try {
    const list = JSON.parse(localStorage.getItem(KEY))
    cache = Array.isArray(list) ? list.filter((s) => typeof s === 'string') : EMPTY
  } catch {
    cache = EMPTY
  }
  return cache
}

function write(list) {
  cache = list
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // sem storage (modo privado restrito): vale só até recarregar a página
  }
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(onChange) {
  const onStorage = (e) => {
    if (e.key === KEY) {
      cache = null
      onChange()
    }
  }
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}

export function useFavorites() {
  const list = useSyncExternalStore(subscribe, read, () => EMPTY)
  const toggle = useCallback((slug) => {
    const current = read()
    write(current.includes(slug) ? current.filter((s) => s !== slug) : [slug, ...current])
  }, [])
  return { favorites: list, isFavorite: (slug) => list.includes(slug), toggle }
}
