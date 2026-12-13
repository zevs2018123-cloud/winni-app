import { createContext, useContext, useEffect, useMemo, useReducer, useState, useCallback } from 'react'
import { SERVICES } from './data.js'

const KEY = 'winni_demo_v1'

const SAMPLE_WORKS = [
  { id: 'w-sample-1', type: 'photo', title: 'Улучшение фото: гостиная', date: Date.now() - 864e5, data: { before: './img/before.webp', after: './img/after.webp', mode: 'smart' }, thumb: './img/after.webp' },
  { id: 'w-sample-2', type: 'price', title: 'Конкурентный анализ, ул. Лесная, 12', date: Date.now() - 2 * 864e5, data: { city: 'Москва', address: 'Москва, ул. Лесная, 12', area: 54, floor: 5, price: 14900000 } }
]

const initial = {
  user: null,
  plan: { id: 'standard', until: '2026-12-31', autopay: true },
  tokens: 250,
  gifts: { photo: 3, price: 3 },
  works: SAMPLE_WORKS,
  tour: 'new', // new | offered | done
  scale: 1,
  watched: {},
  hints: {},
  contacts: { name: '', phone: '' },
  startPick: 'new', // вариант стартовой страницы (демо)
  objects: [], // мои объекты: адрес, площадь, комнаты; работы привязываются через objectId
  activeObject: null, // объект, из карточки которого человек пошёл делать работу
  onb: {}
}

// Состояние нового пользователя сразу после регистрации: бесплатный старт, подписки ещё нет
const ONB0 = { task: null, photo: false, price: false, video: false, trial: 'locked', seen: false, chat: null }
export const freshUser = (s, user) => ({
  ...s, user: user || s.user, plan: { id: 'none', until: null, autopay: false }, tokens: 0, gifts: { photo: 3, price: 3 },
  works: [], objects: [], activeObject: null, watched: {}, hints: {}, tour: 'new', onb: { ...ONB0, k: Date.now() }
})

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return initial
    return { ...initial, ...JSON.parse(raw) }
  } catch { return initial }
}

function reducer(s, a) {
  switch (a.type) {
    case 'login': return freshUser(s, { name: '', method: a.method })
    case 'fresh': return freshUser(s)
    case 'userName': return { ...s, user: { ...s.user, name: a.name } }
    case 'onb': return { ...s, onb: { ...ONB0, ...s.onb, ...a.value } }
    case 'startV': return { ...s, startPick: a.value }
    case 'trial': return { ...s, plan: { id: 'standard', until: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10), autopay: true }, tokens: s.tokens + 250, onb: { ...ONB0, ...s.onb, trial: 'active' } }
    case 'logout': return { ...s, user: null }
    case 'reset': return { ...initial }
    case 'spend': return { ...s, tokens: s.tokens - (a.tokens || 0), gifts: a.gift ? { ...s.gifts, [a.gift]: Math.max(0, s.gifts[a.gift] - (a.giftCount || 1)) } : s.gifts }
    case 'refund': return { ...s, tokens: s.tokens + a.tokens }
    case 'addTokens': return { ...s, tokens: s.tokens + a.tokens }
    case 'plan': return { ...s, plan: { ...s.plan, ...a.plan }, tokens: a.tokens != null ? a.tokens : s.tokens }
    case 'addWork': {
      const objectId = a.work.objectId || s.activeObject || undefined
      return { ...s, works: [{ ...a.work, objectId }, ...s.works].slice(0, 40) }
    }
    case 'addObject': return { ...s, objects: [a.obj, ...(s.objects || [])] }
    case 'delObject': return { ...s, objects: (s.objects || []).filter((o) => o.id !== a.id), works: s.works.map((w) => (w.objectId === a.id ? { ...w, objectId: undefined } : w)) }
    case 'updObject': return { ...s, objects: (s.objects || []).map((o) => (o.id === a.id ? { ...o, ...a.value } : o)) }
    case 'activeObject': return { ...s, activeObject: a.id || null }
    case 'delWork': return { ...s, works: s.works.filter((w) => w.id !== a.id) }
    case 'tour': return { ...s, tour: a.value }
    case 'scale': return { ...s, scale: a.value }
    case 'watched': return { ...s, watched: { ...s.watched, [a.id]: true } }
    case 'hint': return { ...s, hints: { ...s.hints, [a.id]: true } }
    case 'contacts': return { ...s, contacts: { ...s.contacts, ...a.value } }
    default: return s
  }
}

const Ctx = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => {
    try {
      // картинки пользователя могут быть большими: при переполнении храним без них
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      try { localStorage.setItem(KEY, JSON.stringify({ ...state, works: state.works.map((w) => ({ ...w, thumb: w.thumb && w.thumb.length > 2000 ? null : w.thumb, data: {} })) })) } catch { /* ничего */ }
    }
  }, [state])
  useEffect(() => { document.documentElement.style.setProperty('--scale', state.scale) }, [state.scale])
  const value = useMemo(() => ({ state, dispatch }), [state])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

// ---------- Маршруты (через # — работает на GitHub Pages) ----------
export function useRoute() {
  const get = () => {
    const h = window.location.hash.replace(/^#/, '') || '/'
    const [path, q = ''] = h.split('?')
    return { path, query: Object.fromEntries(new URLSearchParams(q)) }
  }
  const [r, setR] = useState(get)
  useEffect(() => {
    const on = () => { setR(get()); window.scrollTo({ top: 0, behavior: 'instant' }) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return r
}
export const go = (to) => { window.location.hash = to }

// ---------- Подсчёты ----------
export function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, b = a % 10
  if (a > 10 && a < 20) return many
  if (b > 1 && b < 5) return few
  if (b === 1) return one
  return many
}
export const tokensWord = (n) => `${fmt(n)} ${plural(n, 'токен', 'токена', 'токенов')}`
export const fmt = (n) => Number(n).toLocaleString('ru-RU')
export const rub = (n) => `${fmt(Math.round(n))} ₽`
export const mln = (n) => `${(n / 1e6).toLocaleString('ru-RU', { maximumFractionDigits: 1 })} млн`

// На сколько дел хватит баланса
export function deeds(tokens) {
  return [
    { label: 'Улучшение фото', n: Math.floor(tokens / 8) },
    { label: 'Конкурентный анализ', n: Math.floor(tokens / 16) },
    { label: 'Презентация объекта', n: Math.floor(tokens / 55) },
    { label: 'Пост для соцсетей', n: Math.floor(tokens / 3) }
  ]
}
export const timesWord = (n) => `${fmt(n)} ${plural(n, 'раз', 'раза', 'раз')}`

// Стоимость запуска с учётом подарочных попыток
export function quote(state, serviceId, count = 1, tokensEach) {
  const svc = SERVICES.find((s) => s.id === serviceId)
  const each = tokensEach != null ? tokensEach : (svc ? svc.cost : 0)
  const giftKey = serviceId === 'photo' ? 'photo' : serviceId === 'price' ? 'price' : null
  const giftLeft = giftKey ? state.gifts[giftKey] : 0
  const giftUsed = Math.min(giftLeft, count)
  const tokens = each * (count - giftUsed)
  return { tokens, gift: giftUsed ? giftKey : null, giftCount: giftUsed, giftLeft, enough: tokens <= state.tokens, left: state.tokens - tokens, each }
}

export function useSpend() {
  const { state, dispatch } = useStore()
  return useCallback((q) => {
    if (!q.enough) return false
    dispatch({ type: 'spend', tokens: q.tokens, gift: q.gift, giftCount: q.giftCount })
    return true
  }, [state, dispatch])
}

export const uid = () => 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
