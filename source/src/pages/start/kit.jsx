import { useEffect, useRef, useState } from 'react'
import { useStore, uid } from '../../store.jsx'
import { Icon, BeforeAfter, Modal, DemoNote, useToast } from '../../ui.jsx'
import { VideoPlayer, VideoModal } from '../Learn.jsx'
import { LESSONS } from '../../data.js'
import { FnIcon } from '../landing/fnIcons.jsx'
import { enhance, thumbOf } from '../../lib.js'

// Общие детали стартовых страниц: первая работа, видео за бонус, подписка за 1 ₽, путь новичка.

export function greet() {
  const h = new Date().getHours()
  if (h < 5) return 'Доброй ночи'
  if (h < 12) return 'Доброе утро'
  if (h < 18) return 'Добрый день'
  return 'Добрый вечер'
}

export const SAMPLES = [
  { id: 'room', title: 'Тёмная комната', before: './img/flow/room-before.webp', after: './img/flow/room-after.webp' },
  { id: 'mark', title: 'Водяной знак', before: './img/flow/kitchen-before.webp', after: './img/flow/kitchen-after.webp' },
  { id: 'sky', title: 'Пасмурное небо', before: './img/flow/facade-before.webp', after: './img/flow/facade-after.webp' }
]

// Шаги пути новичка. Анализ цены добавляется только там, где он есть в маршруте
export function useJourney(withPrice = false) {
  const { state } = useStore()
  const o = state.onb || {}
  const steps = [
    { id: 'account', title: 'Вход в WINNI', sub: 'Аккаунт создан', done: true },
    { id: 'photo', title: 'Улучшите первое фото', sub: 'Бесплатно', done: !!o.photo },
    ...(withPrice ? [{ id: 'price', title: 'Сделайте конкурентный анализ', sub: 'Бесплатно', done: !!o.price }] : []),
    { id: 'video', title: 'Посмотрите видео о WINNI', sub: 'Откроет месяц Стандарта за 1 ₽', done: !!o.video },
    { id: 'trial', title: 'Подключите Стандарт за 1 ₽', sub: 'Все функции и 250 токенов на месяц', done: o.trial === 'active' }
  ]
  const n = steps.filter((s) => s.done).length
  return { steps, n, total: steps.length, next: steps.find((s) => !s.done) }
}

export function FileButton({ children, className = 'st-btn st-btn-gold', onFile }) {
  const ref = useRef(null)
  const pick = (list) => {
    const f = Array.from(list || []).find((x) => x.type.startsWith('image/'))
    if (!f) return
    const r = new FileReader(); r.onload = () => onFile({ url: r.result, name: f.name }); r.readAsDataURL(f)
  }
  return (
    <>
      <button type="button" className={className} onClick={() => ref.current.click()}>{children}</button>
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files); e.target.value = '' }} />
    </>
  )
}

const PHOTO_STEPS = ['Выравниваю свет', 'Убираю лишнее', 'Проверяю цвета']
const PRICE_STEPS = ['Ищу похожие квартиры рядом', 'Сравниваю цены и площадь', 'Собираю отчёт']

// Экран работы: фото под золотой линией и строки того, что делает WINNI
export function Working({ img, steps, done }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (i >= steps.length) return
    const t = setTimeout(() => setI((x) => x + 1), 900)
    return () => clearTimeout(t)
  }, [i])
  useEffect(() => { if (i >= steps.length) done?.() }, [i])
  return (
    <div className="st-working" role="status" aria-live="polite">
      {img && <div className="st-scan"><img src={img} alt="" /><i /></div>}
      <ul className="st-wsteps">
        {steps.map((s, k) => <li key={s} className={k < i ? 'done' : k === i ? 'now' : ''}><span>{k < i ? <Icon name="check" size={14} stroke={3} /> : null}</span>{s}</li>)}
      </ul>
    </div>
  )
}

// Первая работа: улучшение фото. Своё фото тратит бесплатную попытку, пример не тратит
export function FirstPhoto({ next, compact, initial, onDone, quiet }) {
  const { state, dispatch } = useStore()
  const [phase, setPhase] = useState(initial ? 'work' : 'pick')
  const [src, setSrc] = useState(initial || null)
  const [ready, setReady] = useState(null)
  const [anim, setAnim] = useState(false)
  const left = state.gifts.photo

  const start = (item) => { setSrc(item); setPhase('work'); setReady(null); setAnim(false) }
  useEffect(() => {
    if (phase !== 'work' || !src) return
    let off = false
    if (src.sample) { setReady({ before: src.before, after: src.after, sample: true }); return }
    enhance(src.url, 'smart').then((after) => { if (!off) setReady({ before: src.url, after, sample: false }) })
    return () => { off = true }
  }, [phase, src])
  useEffect(() => {
    if (!(anim && ready)) return
    dispatch({ type: 'onb', value: { photo: true } })
    if (!ready.sample) {
      dispatch({ type: 'spend', tokens: 0, gift: 'photo', giftCount: 1 })
      Promise.all([thumbOf(ready.after), thumbOf(ready.before, 900), thumbOf(ready.after, 900)]).then(([thumb, b, a]) => {
        dispatch({ type: 'addWork', work: { id: uid(), type: 'photo', title: 'Фото объекта', date: Date.now(), thumb, data: { before: b, after: a } } })
      })
    }
    setPhase('done')
    onDone?.(ready)
  }, [anim, ready])

  if (phase === 'pick') return (
    <div className={'st-pick' + (compact ? ' compact' : '')}>
      <FileButton onFile={(f) => start(f)}><Icon name="gallery" />Загрузить фото объекта</FileButton>
      <p className="st-muted">{left > 0 ? `Бесплатно ещё ${left} ${left === 1 ? 'фото' : 'фото'}. Подойдёт обычный снимок с телефона.` : 'Бесплатные фото закончились, дальше по подписке.'}</p>
      <div className="st-samples">
        <span className="st-label">Нет фото под рукой? Возьмите пример:</span>
        <div className="st-sample-row">
          {SAMPLES.map((m) => (
            <button key={m.id} type="button" className="st-sample" onClick={() => start({ ...m, sample: true })}>
              <img src={m.before} alt="" /><span>{m.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
  if (phase === 'work') return <Working img={src.sample ? src.before : src.url} steps={PHOTO_STEPS} done={() => setAnim(true)} />
  return (
    <div className="st-result">
      <BeforeAfter before={ready.before} after={ready.after} ratio="4 / 3" />
      {!quiet && <p className="st-ok"><Icon name="check" size={18} stroke={3} />{ready.sample ? 'Так WINNI работает с обычным фото. Пример не тратит бесплатные попытки.' : 'Готово. Фото сохранено в «Мои работы».'}</p>}
      {typeof next === 'function' ? next({ sample: ready.sample, again: () => setPhase('pick') }) : next}
    </div>
  )
}

// Первая работа: конкурентный анализ. Данные в отчёте демо-версии условные
const EXAMPLE_ADDR = 'Москва, Профсоюзная ул., 54 м²'
export function PriceFirst({ next }) {
  const { state, dispatch } = useStore()
  const [phase, setPhase] = useState('form')
  const [addr, setAddr] = useState('')
  const [err, setErr] = useState('')
  const run = (e) => {
    e?.preventDefault()
    if (addr.trim().length < 6) { setErr('Напишите адрес с городом и площадь квартиры'); return }
    setErr(''); setPhase('work')
  }
  const finish = () => {
    dispatch({ type: 'onb', value: { price: true } })
    dispatch({ type: 'spend', tokens: 0, gift: 'price', giftCount: 1 })
    dispatch({ type: 'addWork', work: { id: uid(), type: 'price', title: 'Конкурентный анализ, ' + addr.split(',').slice(0, 2).join(','), date: Date.now(), data: { city: 'Москва', address: addr, area: 54, floor: 7, price: 14300000 } } })
    setPhase('done')
  }
  if (phase === 'form') return (
    <form className="st-pick" onSubmit={run}>
      <label className="st-field">
        <span>Адрес и площадь квартиры</span>
        <input value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="Город, улица, дом, площадь" autoComplete="street-address" />
      </label>
      {err && <span className="st-err">{err}</span>}
      <button type="button" className="st-chip" onClick={() => setAddr(EXAMPLE_ADDR)}><Icon name="plus" size={16} />Подставить пример: {EXAMPLE_ADDR}</button>
      <button type="submit" className="st-btn st-btn-gold"><FnIcon to="/price" size={20} />Сделать анализ</button>
      <p className="st-muted">{state.gifts.price > 0 ? `Бесплатно ещё ${state.gifts.price}. Этаж и свою цену можно не указывать.` : 'Бесплатные анализы закончились, дальше по подписке.'}</p>
    </form>
  )
  if (phase === 'work') return <Working steps={PRICE_STEPS} done={finish} />
  return (
    <div className="st-result">
      <ReportCard addr={addr} />
      <p className="st-ok"><Icon name="check" size={18} stroke={3} />Готово. Отчёт сохранён в «Мои работы».</p>
      {next}
    </div>
  )
}

export function ReportCard({ addr }) {
  const rows = [['13,2 млн ₽', '55 м²', 'Дешевле всех', 'g', 0.874], ['14,3 млн ₽', '56 м²', null, '', 0.947], ['15,1 млн ₽', '57 м²', 'Дороже всех', 'r', 1], ['13,8 млн ₽', '53 м²', 'Чаще смотрят', 'b', 0.914]]
  return (
    <div className="st-sheet">
      <div className="st-sheet-head"><span>Конкурентный анализ</span><span>пример, цифры условные</span></div>
      <b className="st-sheet-title">{addr || EXAMPLE_ADDR}</b>
      <div className="st-sheet-rows">
        {rows.map(([p, a, tag, tone, w]) => (
          <div key={p}><div className="l"><b>{p}</b><span>{a}</span>{tag && <em className={'t-' + tone}>{tag}</em>}</div><i><i style={{ width: w * 100 + '%' }} /></i></div>
        ))}
      </div>
      <div className="st-files"><span><b>PDF</b>Отчёт для собственника</span><span><b className="x">XLS</b>Таблица для объявлений</span></div>
    </div>
  )
}

// Видео о WINNI: после просмотра открывается подписка за 1 ₽ (как на рабочем сайте)
export function VideoBonus({ title = 'Посмотрите видео о WINNI', compact }) {
  const { state, dispatch } = useStore()
  const [open, setOpen] = useState(false)
  const done = !!state.onb?.video
  const lesson = { ...LESSONS[0], title: 'Что умеет WINNI' }
  const finish = () => dispatch({ type: 'onb', value: { video: true, trial: state.onb?.trial === 'active' ? 'active' : 'open' } })
  if (done) return <div className="st-done-line"><Icon name="check" size={18} stroke={3} />Видео просмотрено. Подписка за 1 ₽ открыта.</div>
  if (open) return (
    <div className="st-video">
      <VideoPlayer lesson={lesson} onEnded={finish} />
      <DemoNote>В демо стоит временный ролик. <button type="button" className="st-link" onClick={finish}>Засчитать просмотр</button></DemoNote>
    </div>
  )
  return (
    <div className={'st-vbonus' + (compact ? ' compact' : '')}>
      <button type="button" className="st-poster" onClick={() => setOpen(true)} aria-label="Смотреть видео о WINNI">
        <img src="./img/poster.webp" alt="" /><span className="st-play"><Icon name="play" size={28} /></span>
      </button>
      <div className="st-vbonus-txt">
        <b>{title}</b>
        <p>После просмотра первый месяц тарифа Стандарт будет стоить 1 ₽ вместо 399 ₽.</p>
        <button type="button" className="st-btn st-btn-gold" onClick={() => setOpen(true)}><Icon name="play" size={18} />Смотреть видео</button>
      </div>
    </div>
  )
}

// Подписка за 1 ₽: закрыта до видео, открыта после, подключена
export function TrialCard({ compact }) {
  const { state } = useStore()
  const [buy, setBuy] = useState(false)
  const t = state.onb?.trial || 'locked'
  if (t === 'active') return (
    <div className="st-trial active">
      <span className="st-badge-ok"><Icon name="check" size={16} stroke={3} />Стандарт подключён</span>
      <p>На балансе {state.tokens} токенов. Открыты все функции WINNI.</p>
    </div>
  )
  return (
    <div className={'st-trial' + (t === 'locked' ? ' locked' : '') + (compact ? ' compact' : '')}>
      <div className="st-trial-top">
        <span className="st-promo">Промо</span>
        {t === 'locked' && <span className="st-lock"><Icon name="lock" size={14} />Откроется после видео</span>}
      </div>
      <b className="st-trial-h">Подписка за 1 ₽</b>
      <div className="st-price"><s>399 ₽</s><b>1 ₽</b><span>за первый месяц Стандарта</span></div>
      <ul className="st-ticks"><li>Все функции WINNI</li><li>250 токенов на месяц</li><li>Далее 399 ₽ в месяц, автопродление можно отключить</li></ul>
      <button type="button" className="st-btn st-btn-gold" disabled={t === 'locked'} onClick={() => setBuy(true)}>Подключить за 1 ₽</button>
      {buy && <TrialModal onClose={() => setBuy(false)} />}
    </div>
  )
}

export function TrialModal({ onClose }) {
  const { dispatch } = useStore()
  const toast = useToast()
  const pay = () => { dispatch({ type: 'trial' }); toast('Стандарт подключён. На балансе 250 токенов'); onClose() }
  return (
    <Modal title="Стандарт на месяц за 1 ₽" onClose={onClose}>
      <div className="stack">
        <ul className="st-ticks big"><li>Все функции WINNI</li><li>250 токенов на месяц</li><li>Через месяц 399 ₽, автопродление отключается в Кабинете</li></ul>
        <DemoNote>Демо-версия: оплата проходит сразу.</DemoNote>
        <button className="btn btn-gold btn-xl" onClick={pay}>Оплатить 1 ₽</button>
        <button className="btn btn-ghost" onClick={onClose}>Не сейчас</button>
      </div>
    </Modal>
  )
}

export const NEXT_FN = [
  { to: '/pres', title: 'Презентация объекта', sub: 'PDF по ссылке на ЦИАН или Авито' },
  { to: '/house', title: 'Описание объекта', sub: 'Дом и окружение по адресу' },
  { to: '/post', title: 'Пост для соцсетей', sub: 'Из голосового или идеи' },
  { to: '/portraits', title: 'Личная AI-фотосессия', sub: 'Деловые портреты из селфи' }
]
export const KEY_FN = [
  { to: '/photo', title: 'Улучшение фото', free: 'photo' },
  { to: '/price', title: 'Конкурентный анализ', free: 'price' },
  { to: '/house', title: 'Описание объекта' },
  { to: '/pres', title: 'Презентация объекта' },
  { to: '/post', title: 'Пост для соцсетей' }
]

export function FnList({ items = NEXT_FN, cols }) {
  const { state } = useStore()
  return (
    <div className={'st-fns' + (cols ? ' c' + cols : '')}>
      {items.map((f) => (
        <a key={f.to} href={'#' + f.to} className="st-fn">
          <span className="ico"><FnIcon to={f.to} size={22} /></span>
          <span className="t"><b>{f.title}</b>{f.sub && <em>{f.sub}</em>}{f.free && state.gifts[f.free] > 0 && <em className="free">Бесплатно: {state.gifts[f.free]}</em>}</span>
          <Icon name="right" size={18} />
        </a>
      ))}
    </div>
  )
}

export function LessonLink({ id, label = 'Как это работает' }) {
  const [open, setOpen] = useState(false)
  const l = LESSONS.find((x) => x.id === id)
  if (!l) return null
  return (
    <>
      <button type="button" className="st-link" onClick={() => setOpen(true)}><Icon name="play" size={14} />{label}</button>
      {open && <VideoModal lesson={l} onClose={() => setOpen(false)} />}
    </>
  )
}

// Полоса прогресса пути: точки с подписями
export function Steps({ withPrice, dense }) {
  const { steps, n, total } = useJourney(withPrice)
  return (
    <div className={'st-steps' + (dense ? ' dense' : '')} aria-label={`Старт: ${n} из ${total}`}>
      {steps.map((s, k) => (
        <div key={s.id} className={'st-stepdot' + (s.done ? ' done' : steps.findIndex((x) => !x.done) === k ? ' now' : '')}>
          <span>{s.done ? <Icon name="check" size={13} stroke={3.2} /> : k + 1}</span><em>{s.title}</em>
        </div>
      ))}
    </div>
  )
}

// Полноэкранный режим первого запуска поверх кабинета
export function Focus({ children, onClose, closeLabel = 'Пропустить' }) {
  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = '' } }, [])
  return (
    <div className="st st-focus" role="dialog" aria-modal="true" aria-label="Первый запуск WINNI">
      <div className="st-focus-top">
        <span className="st-brand"><img src="./img/logo.png" alt="" />WINNI</span>
        {onClose && <button type="button" className="st-link" onClick={onClose}>{closeLabel}</button>}
      </div>
      <div className="st-focus-in">{children}</div>
    </div>
  )
}
