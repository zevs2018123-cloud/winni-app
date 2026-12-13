import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useStore, tokensWord, go, plural } from './store.jsx'

// ---------- Иконки (обводка, без эмодзи) ----------
const P = {
  camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  slides: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4M7 9h6M7 12h10" /></>,
  pen: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13 7 4 4" /></>,
  eraser: <><path d="m7 21-4-4L14 6l6 6-9 9z" /><path d="M7 21h13M10 10l6 6" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  leaf: <><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15" /><path d="M5 19 13 11" /></>,
  home: <path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" />,
  home2: <><path d="M4 21V9l8-5 8 5v12" /><path d="M9 21v-6h6v6M9 10h.01M15 10h.01" /></>,
  phone: <><rect x="7" y="2" width="10" height="20" rx="2.5" /><path d="M11 18h2" /></>,
  film: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m10 9 5 3-5 3z" /></>,
  image: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-8 8" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>,
  chat: <><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" /></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  grid: <><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>,
  folder: <path d="M3 6h7l2 2h9v11H3z" />,
  help: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></>,
  right: <path d="m9 6 6 6-6 6" />,
  left: <path d="m15 6-6 6 6 6" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12 5 5 9-10" />,
  play: <path d="M8 5v14l11-7z" />,
  pause: <path d="M8 5v14M16 5v14" />,
  download: <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
  share: <><path d="M21 4 3 11l7 2 2 7z" /><path d="m10 13 4-4" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>,
  gallery: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-8 8" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  gift: <><rect x="3" y="9" width="18" height="12" rx="2" /><path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1 0 1.5 2 1 6 1zM12 9c2-4 6-4 6-1 0 1.5-2 1-6 1z" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  wallet: <><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M3 10h18M16 15h2" /></>,
  text: <><path d="M4 7V5h10v2M9 5v14M7 19h4" /><path d="M14 12v-1h7v1M17.5 11v8M16 19h3" /></>,
  logout: <><path d="M15 4h4v16h-4" /><path d="M10 8l-4 4 4 4M6 12h10" /></>,
  lesson: <><circle cx="12" cy="12" r="9" /><path d="m10 8 6 4-6 4z" /></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V4H4v12h4" /></>,
  refresh: <><path d="M4 12a8 8 0 0 1 14-5.3L20 9" /><path d="M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15" /><path d="M4 20v-5h5" /></>,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
  down: <path d="M12 5v14M6 13l6 6 6-6" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></>,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.5" /></>,
  link: <path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" />,
  full: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  cc: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M10 10a2 2 0 1 0 0 4M17 10a2 2 0 1 0 0 4" /></>,
  arrows: <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  send: <path d="M4 12 20 4l-6 16-3-7z" />,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></>,
  team: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.5 3.3-5.5 6.5-5.5s5.7 2 6.5 5.5" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.6c2.8.2 4.7 2 5.4 5.4" /></>,
  bolt: <path d="M13 3 4 14h7l-1 7 9-11h-7z" />,
  shield: <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" />,
  upload: <path d="M12 16V5M7 10l5-5 5 5M5 20h14" />,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>
}

export function Icon({ name, size = 24, stroke = 2.2, className, style, label }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={className} style={style} aria-hidden={label ? undefined : true} role={label ? 'img' : undefined} aria-label={label}>
      {P[name] || P.info}
    </svg>
  )
}

// ---------- Тосты ----------
const ToastCtx = createContext(() => {})
export function ToastProvider({ children }) {
  const [list, setList] = useState([])
  const push = useCallback((text, icon = 'check') => {
    const id = Math.random()
    setList((l) => [...l, { id, text, icon }])
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 3200)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {list.map((t) => <div key={t.id} className="toast"><Icon name={t.icon} /><span>{t.text}</span></div>)}
      </div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)

// ---------- Модальное окно ----------
export function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null)
  useEffect(() => {
    const prev = document.activeElement
    ref.current?.focus()
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.() }
  }, [onClose])
  return (
    <div className="modal-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.() }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined} tabIndex={-1} ref={ref} style={wide ? { maxWidth: 820 } : undefined}>
        <div className="modal-head">
          {typeof title === 'string' ? <h2>{title}</h2> : title}
          {onClose && <button className="close" onClick={onClose} aria-label="Закрыть"><Icon name="x" /></button>}
        </div>
        {children}
      </div>
    </div>
  )
}

// ---------- Шапка внутри функции: назад + шаги ----------
export function FlowTop({ back = '/home', onBack, step, total, title, sub }) {
  const { state, dispatch } = useStore()
  const obj = (state.objects || []).find((o) => o.id === state.activeObject)
  return (
    <div className="flowtop">
      <div className="row-between">
        {onBack ? <button className="back" onClick={onBack}><Icon name="left" />Назад</button> : <a className="back" href={'#' + back}><Icon name="left" />Назад</a>}
      </div>
      {obj && (title || total) && (
        <div className="objchip" role="note">
          <Icon name="home2" size={18} /><span className="grow">Сохраним в объект: <b>{obj.address}</b></span>
          <button type="button" onClick={() => dispatch({ type: 'activeObject', id: null })} aria-label="Не сохранять в объект">Без объекта</button>
        </div>
      )}
      {total > 1 && (
        <div className="stack-s">
          <span className="stepline">Шаг {step} из {total}</span>
          <div className="progress" aria-hidden="true">{Array.from({ length: total }, (_, i) => <span key={i} className={i < step ? 'on' : ''} />)}</div>
        </div>
      )}
      {title && <h1>{title}</h1>}
      {sub && <p className="big muted">{sub}</p>}
    </div>
  )
}

// ---------- Цена перед запуском ----------
export function CostLine({ q }) {
  const { state } = useStore()
  if (q.tokens === 0 && q.gift) return <p className="cost"><b>Бесплатно.</b> Осталось бесплатных: {q.giftLeft - q.giftCount}.</p>
  if (q.tokens === 0) return <p className="cost"><b>Бесплатно</b></p>
  if (state.plan.id === 'none') return <p className="cost"><b>Открывается с подпиской.</b> Первый месяц тарифа Стандарт стоит 1 ₽.</p>
  if (!q.enough) return <p className="cost error-text">Нужно {tokensWord(q.tokens)}, а на балансе {tokensWord(q.left + q.tokens)}.</p>
  return <p className="cost">Спишется <b>{tokensWord(q.tokens)}</b>{q.gift ? ` (${q.giftCount} бесплатно)` : ''}. Останется {tokensWord(q.left)}.</p>
}

// ---------- Не хватает токенов или нет подписки ----------
export function NoTokens({ need, onClose }) {
  const { state } = useStore()
  if (state.plan.id === 'none') return (
    <Modal title="Нужна подписка" onClose={onClose}>
      <div className="stack">
        <p className="big">Эта функция работает с тарифом Стандарт. Посмотрите видео о WINNI, и первый месяц будет стоить 1 ₽: все функции и 250 токенов.</p>
        <p className="soft">Всё, что вы заполнили на этой странице, сохранится.</p>
        <a className="btn btn-gold btn-xl" href="#/home?to=gift" onClick={onClose}>Получить месяц за 1 ₽</a>
        <button className="btn btn-line" onClick={onClose}>Не сейчас</button>
      </div>
    </Modal>
  )
  return (
    <Modal title="Не хватает токенов" onClose={onClose}>
      <div className="stack">
        <p className="big">Для запуска нужно {tokensWord(need)}, а на балансе {tokensWord(state.tokens)}.</p>
        <p className="soft">Всё, что вы заполнили на этой странице, сохранится. Пополните баланс и вернитесь.</p>
        <a className="btn btn-gold btn-xl" href="#/cabinet?tab=topup" onClick={onClose}>Докупить токены</a>
        <a className="btn btn-line" href="#/cabinet?tab=plans" onClick={onClose}>Выбрать тариф побольше</a>
      </div>
    </Modal>
  )
}

// ---------- Сравнение до / после ----------
export function BeforeAfter({ before, after, start = 50, ratio = '4 / 3', hint = true, labels = ['ДО', 'ПОСЛЕ'] }) {
  const [pos, setPos] = useState(start)
  const [touched, setTouched] = useState(false)
  return (
    <div>
      <div className="ba" style={{ aspectRatio: ratio }}>
        <img src={after} alt="После обработки" />
        <img src={before} alt="До обработки" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
        <span className="tag l">{labels[0]}</span>
        <span className="tag r">{labels[1]}</span>
        <span className="line" style={{ left: pos + '%' }} />
        <span className={'knob' + (touched ? '' : ' nudge')} style={{ left: pos + '%' }}><Icon name="arrows" size={30} stroke={2.6} /></span>
        <input type="range" min="0" max="100" value={pos} aria-label="Сравнить фото до и после" onChange={(e) => { setPos(Number(e.target.value)); setTouched(true) }} />
      </div>
      {hint && <p className="ba-hint"><Icon name="arrows" size={22} />Двигайте белую линию пальцем или мышкой</p>}
    </div>
  )
}

// ---------- Экран ожидания ----------
// Одна строка, которая по кругу меняет текст, пока идёт работа: без списка с галочками,
// чтобы не было ощущения, что всё сделано и зависло на последнем шаге
export function Cycler({ items, ms = 1700, className = '' }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (items.length < 2) return
    const t = setInterval(() => setI((x) => (x + 1) % items.length), ms)
    return () => clearInterval(t)
  }, [items.length, ms])
  return <span className={'cycler ' + className} role="status" aria-live="polite"><span key={i} className="cycler-t">{items[i]}</span></span>
}

export function Processing({ title, sub, steps, ms = 1500, onDone, note = true }) {
  useEffect(() => {
    const t = setTimeout(() => onDone?.(), steps.length * ms + 500)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className="stack-l" style={{ alignItems: 'stretch' }}>
      <div className="stack center" style={{ alignItems: 'center', paddingTop: '1rem' }}>
        <div className="spinner" role="progressbar" aria-label="Идёт работа" />
        <h1>{title}</h1>
        {sub && <p className="big muted">{sub}</p>}
        <Cycler items={steps} ms={Math.max(1200, ms)} className="big" />
        <span className="shimmer" aria-hidden="true" />
      </div>
      {note && <div className="card card-cream big">Можно закрыть эту страницу. Готовое пришлём в Telegram и сохраним в «Мои работы».</div>}
    </div>
  )
}

// ---------- Голосовой ввод ----------
export function VoiceButton({ onText, label = 'Сказать голосом' }) {
  const [on, setOn] = useState(false)
  const toast = useToast()
  const recRef = useRef(null)
  const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
  const start = () => {
    if (!SR) { toast('Голосовой ввод работает в Chrome и на Android. Можно напечатать текст.', 'info'); return }
    if (on) { recRef.current?.stop(); return }
    const r = new SR()
    r.lang = 'ru-RU'; r.interimResults = false; r.continuous = false
    r.onresult = (e) => { const t = Array.from(e.results).map((x) => x[0].transcript).join(' '); onText(t) }
    r.onerror = () => { setOn(false); toast('Не расслышал. Попробуйте ещё раз, ближе к телефону.', 'info') }
    r.onend = () => setOn(false)
    recRef.current = r; r.start(); setOn(true)
  }
  return (
    <button type="button" className={'btn ' + (on ? 'btn-dark' : 'btn-line')} onClick={start} aria-pressed={on}>
      <Icon name="mic" />{on ? 'Слушаю… нажмите, чтобы закончить' : label}
    </button>
  )
}

// ---------- Пометка о демо ----------
export function DemoNote({ children }) {
  return <div className="demo-note"><Icon name="info" size={20} style={{ flex: 'none', marginTop: 2 }} /><span>{children}</span></div>
}

// ---------- Выбор файлов ----------
export function PhotoPicker({ files, setFiles, max = 10, title = 'Загрузите фото объекта', single, sample }) {
  const inputRef = useRef(null)
  const camRef = useRef(null)
  const [over, setOver] = useState(false)
  const add = (list) => {
    const arr = Array.from(list || []).filter((f) => f.type.startsWith('image/'))
    if (!arr.length) return
    Promise.all(arr.map((f) => new Promise((res) => { const r = new FileReader(); r.onload = () => res({ id: Math.random().toString(36).slice(2), name: f.name, url: r.result }); r.readAsDataURL(f) })))
      .then((items) => setFiles((old) => (single ? items.slice(0, 1) : [...old, ...items].slice(0, max))))
  }
  return (
    <div className="stack">
      {files.length > 0 && (
        <div className="thumbs">
          {files.map((f, i) => (
            <div className="thumb" key={f.id}>
              <img src={f.url} alt={'Фото ' + (i + 1)} />
              <span className="n">{i + 1}</span>
              <button className="x" aria-label={'Убрать фото ' + (i + 1)} onClick={() => setFiles((o) => o.filter((x) => x.id !== f.id))}><Icon name="x" size={18} stroke={2.6} /></button>
            </div>
          ))}
        </div>
      )}
      {(!single || files.length === 0) && files.length < max && (
        <div className={'drop' + (over ? ' over' : '')} onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files) }}>
          {files.length === 0 && <span className="circle"><Icon name="camera" size={36} stroke={2} /></span>}
          {files.length === 0 && <b className="big">{title}</b>}
          <button className="btn btn-gold btn-block btn-xl" onClick={() => inputRef.current.click()}><Icon name="gallery" />{files.length ? 'Добавить ещё фото' : 'Выбрать из галереи'}</button>
          <button className="btn btn-line btn-block" onClick={() => camRef.current.click()}><Icon name="camera" />Сфотографировать сейчас</button>
          {sample && files.length === 0 && <button className="btn btn-ghost" onClick={sample}>Нет фото под рукой? Попробовать на примере</button>}
          <span className="hint">Можно перетащить файлы сюда. JPG, PNG, до 50 МБ.</span>
          <input ref={inputRef} type="file" accept="image/*" multiple={!single} hidden onChange={(e) => { add(e.target.files); e.target.value = '' }} />
          <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { add(e.target.files); e.target.value = '' }} />
        </div>
      )}
    </div>
  )
}

export function Done({ title, sub }) {
  return (
    <div className="stack center" style={{ alignItems: 'center' }}>
      <div className="done-circle"><Icon name="check" size={56} stroke={3} /></div>
      <h1>{title}</h1>
      {sub && <p className="big muted">{sub}</p>}
    </div>
  )
}

export function copyText(text, toast) {
  const ok = () => toast('Скопировано. Вставьте, где нужно.')
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(ok, () => fallbackCopy(text) && ok())
  else if (fallbackCopy(text)) ok()
}
function fallbackCopy(text) {
  const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select()
  let ok = false; try { ok = document.execCommand('copy') } catch { /* */ }
  t.remove(); return ok
}

export function shareOrCopy({ title, text, url }, toast) {
  if (navigator.share) navigator.share({ title, text, url }).catch(() => {})
  else copyText([text, url].filter(Boolean).join('\n'), toast)
}

export function useOnce(id) {
  const { state, dispatch } = useStore()
  return [!state.hints[id], () => dispatch({ type: 'hint', id })]
}

export { plural, go }

// ---------- Декабрьская акция (реальная акция WINNI, до 1 января) ----------
export const PROMO_END = new Date('2027-01-01T00:00:00+03:00').getTime()
export function useCountdown(end = PROMO_END) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t) }, [])
  const ms = Math.max(0, end - now)
  const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4)
  return { ms, text: `${d} дн. ${String(h).padStart(2, '0')} ч ${String(m).padStart(2, '0')} мин` }
}
export function Promo({ onClose, to = '#/cabinet?tab=plans' }) {
  const c = useCountdown()
  if (c.ms <= 0) return null
  return (
    <div className="promo" role="region" aria-label="Акция">
      <div className="stack-s" style={{ gap: '.15rem' }}>
        <b className="big">Год по цене 8 месяцев</b>
        <span className="soft">Плюс месячный пакет токенов в подарок. Осталось <span className="timer">{c.text}</span></span>
      </div>
      <div className="row">
        <a className="btn btn-gold" href={to} style={{ minHeight: '2.9rem' }}>Подробнее</a>
        {onClose && <button className="close" style={{ width: '2.6rem', height: '2.6rem' }} onClick={onClose} aria-label="Скрыть акцию"><Icon name="x" size={18} /></button>}
      </div>
    </div>
  )
}
