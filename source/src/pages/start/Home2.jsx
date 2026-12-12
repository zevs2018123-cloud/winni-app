import { Fragment, useEffect, useRef, useState } from 'react'
import { useStore, uid, go } from '../../store.jsx'
import { Icon, BeforeAfter, Cycler, DemoNote } from '../../ui.jsx'
import { LESSONS, HERO_VIDEO } from '../../data.js'
import { enhance, thumbOf } from '../../lib.js'
import HeroCity from '../landing/HeroCity.jsx'
import { FnIcon } from '../landing/fnIcons.jsx'
import { ReportVis, DescVis, PresVis, PostVis, useLessonModal } from '../landing/common.jsx'
import { PriceMotion, DescMotion, PhotoMotion, PresMotion, PostMotion } from '../landing/motion.jsx'
import { greet, SAMPLES, ReportCard, TrialModal } from './kit.jsx'

// Главная кабинета в языке лендинга. Первый экран тот же: район на фоне и строка задач.
// Новый пользователь делает первую работу прямо в строке задач, ниже путь до подписки за 1 ₽.

const ACTIONS = [
  { id: 'photo', to: '/photo', label: 'Улучшение фото', cta: 'Улучшить фото', free: 'photo',
    ph: 'Что поправить на фото, можно не писать', hint: 'Загрузите фото объекта, своё или собственника. Нет фото под рукой? Попробуйте на примере.',
    examples: ['Сделайте комнату светлее', 'Уберите водяной знак', 'Замените небо на ясное'],
    files: [[null, 'Фото, на котором объект выглядит лучше'], [null, 'Исходное фото остаётся у вас']] },
  { id: 'price', to: '/price', label: 'Конкурентный анализ', cta: 'Сделать анализ', free: 'price',
    ph: 'Адрес и площадь квартиры или ссылка на ЦИАН', hint: 'Этаж и свою цену можно не указывать.',
    examples: ['Москва, Профсоюзная ул., 54 м²', 'https://www.cian.ru/sale/flat/…'],
    files: [['PDF', 'Отчёт для собственника'], ['XLS', 'Таблица Excel для работы с объявлениями']] },
  { id: 'desc', to: '/house', label: 'Описание объекта', cta: 'Сделать описание',
    ph: 'Адрес дома: город, улица, дом', hint: 'WINNI проверит дом и окружение по адресу: транспорт, школы, магазины, парки.',
    examples: ['Москва, ул. Лесная, 12', 'Москва, Профсоюзная ул., 54'],
    files: [[null, 'Сведения о доме и окружении'], [null, 'Текст для объявления и презентации']] },
  { id: 'pres', to: '/pres', label: 'Презентация объекта', cta: 'Собрать презентацию',
    ph: 'Ссылка на объявление ЦИАН или Авито', hint: 'WINNI соберёт фотографии и подготовит текст. Можно и из своих фото.',
    examples: ['https://www.cian.ru/sale/flat/…', 'https://www.avito.ru/moskva/kvartiry/…'],
    files: [['PDF', 'Презентация объекта для клиента']] },
  { id: 'post', to: '/post', label: 'Пост для соцсетей', cta: 'Написать пост',
    ph: 'Идея поста или ссылка на статью', hint: 'Можно надиктовать голосом. Если идей нет, WINNI напишет пост по новости рынка.',
    examples: ['Как подготовить квартиру к показу', 'https://… ссылка на новость рынка'],
    files: [[null, 'Готовый текст поста для личного бренда']] }
]
const PHOTO_STEPS = ['Выравниваю свет', 'Убираю лишнее', 'Проверяю цвета', 'Подтягиваю резкость', 'Сохраняю результат']
const PRICE_STEPS = ['Ищу похожие квартиры рядом', 'Сравниваю цены и площадь', 'Смотрю, что чаще открывают', 'Собираю отчёт']
const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

function useTyping(list, on) {
  const [text, setText] = useState('')
  useEffect(() => {
    setText('')
    if (!on || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    let i = 0, n = 0, back = false, t
    const tick = () => {
      const w = list[i]
      if (!back) { n += 1; setText(w.slice(0, n)); if (n >= w.length) { back = true; t = setTimeout(tick, 1800); return } t = setTimeout(tick, 42) }
      else { n -= 1; setText(w.slice(0, n)); if (n <= 0) { back = false; i = (i + 1) % list.length; t = setTimeout(tick, 400); return } t = setTimeout(tick, 18) }
    }
    t = setTimeout(tick, 700)
    return () => clearTimeout(t)
  }, [list, on])
  return text
}

// ---------- Строка задач с первой работой на месте ----------
function Bench({ onLesson }) {
  const { state, dispatch } = useStore()
  const [act, setAct] = useState(0)
  const [text, setText] = useState('')
  const [focus, setFocus] = useState(false)
  const [ex, setEx] = useState('room')
  const [own, setOwn] = useState(null)
  const [run, setRun] = useState(null) // { kind, phase: work | done, ... }
  const fileRef = useRef(null)
  const a = ACTIONS[act]
  const typed = useTyping(a.examples, !focus && !text)
  const active = state.plan.id !== 'none'
  const sample = SAMPLES.find((s) => s.id === ex)
  const giftsLeft = a.free ? state.gifts[a.free] : 0
  const locked = !a.free && !active

  const pick = (i) => { setAct(i); setText(''); setRun(null) }
  const takeFile = (list) => {
    const f = Array.from(list || []).find((x) => x.type.startsWith('image/'))
    if (!f) return
    const r = new FileReader(); r.onload = () => { setOwn({ url: r.result, name: f.name }); setRun(null); if (act !== 0) setAct(0) }; r.readAsDataURL(f)
  }
  const photoRun = (src) => {
    if (!src.sample && !active && state.gifts.photo < 1) { scrollToId('gift'); return }
    const job = { kind: 'photo', phase: 'work', before: src.url || src.before, sample: !!src.sample, t0: Date.now() }
    setRun(job)
    const ready = src.sample ? Promise.resolve(src.after) : enhance(src.url, 'smart')
    const minWait = new Promise((r) => setTimeout(r, 3200))
    Promise.all([ready, minWait]).then(async ([after]) => {
      setRun((cur) => (cur && cur.t0 === job.t0 ? { ...job, phase: 'done', after } : cur))
      dispatch({ type: 'onb', value: { photo: true } })
      if (!src.sample) {
        if (!active) dispatch({ type: 'spend', tokens: 0, gift: 'photo', giftCount: 1 })
        else dispatch({ type: 'spend', tokens: 8 })
        const [thumb, b, af] = await Promise.all([thumbOf(after), thumbOf(src.url, 900), thumbOf(after, 900)])
        dispatch({ type: 'addWork', work: { id: uid(), type: 'photo', title: 'Фото объекта', date: Date.now(), thumb, data: { before: b, after: af } } })
      }
    })
  }
  const priceRun = (addr) => {
    if (!active && state.gifts.price < 1) { scrollToId('gift'); return }
    const job = { kind: 'price', phase: 'work', addr, t0: Date.now() }
    setRun(job)
    setTimeout(() => {
      setRun((cur) => (cur && cur.t0 === job.t0 ? { ...job, phase: 'done' } : cur))
      dispatch({ type: 'onb', value: { price: true } })
      if (!active) dispatch({ type: 'spend', tokens: 0, gift: 'price', giftCount: 1 })
      else dispatch({ type: 'spend', tokens: 16 })
      dispatch({ type: 'addWork', work: { id: uid(), type: 'price', title: 'Конкурентный анализ, ' + addr.split(',').slice(0, 2).join(','), date: Date.now(), data: { city: 'Москва', address: addr, area: 54, floor: 7, price: 14300000 } } })
    }, 3800)
  }
  const submit = (e) => {
    e.preventDefault()
    if (a.id === 'photo') { own ? photoRun(own) : fileRef.current.click(); return }
    if (a.id === 'price') { priceRun(text.trim().length > 5 ? text.trim() : a.examples[0]); return }
    if (locked) { scrollToId('gift'); return }
    go(a.to)
  }

  return (
    <div className="vd-bench">
      <div className="vd-tabs" role="tablist" aria-label="Что сделать">
        {ACTIONS.map((x, i) => (
          <button key={x.id} role="tab" aria-selected={i === act} className={i === act ? 'on' : ''} onClick={() => pick(i)}>
            <FnIcon to={x.to} size={18} />{x.label}
          </button>
        ))}
      </div>
      <div className="vd-panel">
        <form className="vd-box" onSubmit={submit}>
          {a.id === 'photo'
            ? <button type="button" className="vd-attach" onClick={() => fileRef.current.click()} aria-label="Загрузить фото"><Icon name="upload" size={20} /></button>
            : <span className="vd-box-ico"><FnIcon to={a.to} size={22} /></span>}
          <input value={text} onChange={(e) => setText(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} placeholder={focus ? a.ph : (typed || a.ph)} aria-label={a.ph} />
          <button className="vd-btn vd-btn-gold vd-go" type="submit">{locked ? 'Открыть за 1 ₽' : a.id === 'photo' && !own ? 'Загрузить фото' : a.cta}</button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { takeFile(e.target.files); e.target.value = '' }} />
        </form>
        <p className="vd-hint">{locked ? 'Эта функция открывается с подпиской. Первый месяц тарифа Стандарт стоит 1 ₽ после видео о WINNI.' : a.hint}</p>
        <div className="vd-out" key={a.id}>
          <div className="vd-out-side">
            <h2 className="vd-out-h">Что вы получите</h2>
            <ul className="vd-files">
              {a.files.map(([ext, t]) => <li key={t}>{ext ? <span className="vd-ext">{ext}</span> : <span className="vd-ext vd-ext-ico"><Icon name="check" size={16} stroke={2.6} /></span>}{t}</li>)}
            </ul>
            {a.free && !active && <p className="ap-left">{giftsLeft > 0 ? `Бесплатно ещё ${giftsLeft}` : 'Бесплатные попытки закончились'}</p>}
            {a.id === 'photo' && (
              <div className="vd-ex-chips" role="group" aria-label="Пример фото">
                {SAMPLES.map((m) => <button key={m.id} type="button" className={!own && m.id === ex ? 'on' : ''} aria-pressed={!own && m.id === ex} onClick={() => { setOwn(null); setEx(m.id); setRun(null) }}>{m.title}</button>)}
              </div>
            )}
            {(a.id === 'photo' || a.id === 'price' || a.id === 'pres' || a.id === 'post') && (
              <button type="button" className="vd-link" onClick={() => onLesson(LESSONS.find((l) => l.id === a.id))}><Icon name="play" size={14} />Смотреть, как это работает</button>
            )}
          </div>
          <Stage a={a} run={run} own={own} sample={sample} locked={locked}
            onSample={() => photoRun({ ...sample, sample: true })} onOwn={() => photoRun(own)} onPick={() => fileRef.current.click()}
            onAgain={() => { setRun(null); setOwn(null) }} />
        </div>
      </div>
    </div>
  )
}

// Правая часть строки задач: пример, работа с бегущей строкой, результат
function Stage({ a, run, own, sample, locked, onSample, onOwn, onPick, onAgain }) {
  if (a.id === 'photo') {
    if (run?.kind === 'photo' && run.phase === 'done') return (
      <div className="ap-stage">
        <BeforeAfter before={run.before} after={run.after} ratio="16 / 10" hint={false} />
        <div className="ap-stage-foot">
          <span className="ap-ok">{run.sample ? 'Пример не тратит бесплатные попытки' : 'Готово, фото в «Мои работы»'}</span>
          <div className="ap-stage-btns">
            {run.sample ? <button type="button" className="vd-btn vd-btn-gold" onClick={onPick}><Icon name="gallery" size={16} />Своё фото</button> : <a className="vd-btn vd-btn-line" href="#/works">Мои работы</a>}
            <button type="button" className="vd-btn vd-btn-line" onClick={onAgain}>Ещё фото</button>
          </div>
        </div>
      </div>
    )
    const img = run?.kind === 'photo' ? run.before : own ? own.url : sample.before
    const working = run?.kind === 'photo' && run.phase === 'work'
    return (
      <div className="ap-stage">
        <div className={'ap-photo' + (working ? ' working' : '')}>
          <img src={img} alt={own ? 'Ваше фото' : 'Пример: ' + sample.title} />
          {!working && <span className="ap-tag">{own ? 'Ваше фото' : 'Пример · ' + sample.title}</span>}
          {working && <><i className="ap-scan" /><span className="ap-cycle"><span className="ap-spin" /><Cycler items={PHOTO_STEPS} ms={1300} /></span></>}
          {!working && (
            <button type="button" className="vd-btn vd-btn-gold vd-btn-xl ap-float" onClick={own ? onOwn : onSample}>
              <FnIcon to="/photo" size={20} />{own ? 'Улучшить моё фото' : 'Улучшить этот пример'}
            </button>
          )}
        </div>
      </div>
    )
  }
  if (a.id === 'price') {
    if (run?.kind === 'price' && run.phase === 'work') return (
      <div className="ap-stage"><div className="vd-vis ap-wait"><div className="vd-vis-doc ap-ghost"><ReportVis /></div><span className="ap-cycle"><span className="ap-spin" /><Cycler items={PRICE_STEPS} ms={1300} /></span></div></div>
    )
    if (run?.kind === 'price' && run.phase === 'done') return <div className="ap-stage ap-report"><ReportCard addr={run.addr} /></div>
    return <div className="ap-stage"><div className="vd-vis"><div className="vd-vis-doc"><ReportVis /></div><span className="ap-tag ap-tag-doc">Пример отчёта</span></div></div>
  }
  const doc = a.id === 'desc' ? <DescVis /> : a.id === 'pres' ? <PresVis /> : <PostVis />
  return (
    <div className="ap-stage">
      <div className="vd-vis"><div className="vd-vis-doc">{doc}</div>{locked && <span className="ap-tag ap-tag-doc"><Icon name="lock" size={14} />С подпиской</span>}</div>
    </div>
  )
}

// ---------- Путь до подписки ----------
function Rail() {
  const { state } = useStore()
  const o = state.onb || {}
  const first = !!(o.photo || o.price)
  const steps = [
    { n: '01', title: 'Первая работа', text: 'Улучшение фото или конкурентный анализ, бесплатно', done: first, btn: ['Сделать', () => scrollToId('bench')] },
    { n: '02', title: 'Видео о WINNI', text: 'После просмотра откроется подписка за 1 ₽', done: !!o.video, btn: ['Смотреть видео', () => scrollToId('gift')] },
    { n: '03', title: 'Стандарт за 1 ₽', text: 'Все функции и 250 токенов на первый месяц', done: o.trial === 'active', btn: ['Подключить', () => scrollToId('gift')] }
  ]
  const cur = steps.findIndex((s) => !s.done)
  const pct = cur < 0 ? 100 : (cur / (steps.length - 1)) * 100
  return (
    <section className="vd-wrap ap-railsec" aria-label="Путь до подписки за 1 ₽">
      <div className="ap-rail">
        <div className="ap-track" aria-hidden="true"><i style={{ width: `calc(${pct}% * .667)` }} /></div>
        {steps.map((s, k) => (
          <div key={s.n} className={'ap-step' + (s.done ? ' done' : '') + (k === cur ? ' now' : '')}>
            <span className="ap-n">{s.n}</span>
            <b>{s.title}</b>
            <p>{s.text}</p>
            {s.done ? <span className="ap-state">Готово</span> : k === cur ? <button type="button" className="vd-btn vd-btn-gold" onClick={s.btn[1]}>{s.btn[0]}</button> : <span className="ap-state muted">Дальше</span>}
          </div>
        ))}
      </div>
    </section>
  )
}

// ---------- Видео о WINNI и промо-купон ----------
function GiftVideo() {
  const { state, dispatch } = useStore()
  const [play, setPlay] = useState(false)
  const done = () => dispatch({ type: 'onb', value: { video: true, trial: state.onb?.trial === 'active' ? 'active' : 'open' } })
  if (play) return (
    <div className="vd-video-main">
      <div className="l-video"><video src={HERO_VIDEO.src} poster={HERO_VIDEO.poster} controls autoPlay playsInline onEnded={done}>{HERO_VIDEO.vtt && <track kind="subtitles" srcLang="ru" label="Русский" src={HERO_VIDEO.vtt} default />}</video></div>
      {!state.onb?.video && <DemoNote>В демо стоит временный ролик. <button type="button" className="st-link" onClick={done}>Засчитать просмотр</button></DemoNote>}
    </div>
  )
  return (
    <div className="vd-video-main">
      <button className="l-video" onClick={() => setPlay(true)} aria-label="Смотреть видео: как работает WINNI">
        <img src={HERO_VIDEO.poster} alt="" />
        <span className="l-video-label"><span className="l-play"><Icon name="play" size={20} /></span>Как работает WINNI</span>
      </button>
      <p className="vd-cap">Николай Винидиктов, основатель WINNI</p>
    </div>
  )
}

function Gift() {
  const { state } = useStore()
  const [buy, setBuy] = useState(false)
  const t = state.onb?.trial || 'locked'
  const open = t === 'open' || state.onb?.video
  return (
    <section className="vd-wrap vd-sec" id="gift">
      <div className="vd-video">
        <GiftVideo />
        <div className={'vd-coupon' + (open ? '' : ' ap-locked')}>
          <div className="ap-coupon-top"><span className="vd-promo">Промо</span>{!open && <span className="ap-lock"><Icon name="lock" size={14} />Откроется после видео</span>}{open && <span className="ap-open">Открыто</span>}</div>
          <h2>Подписка за 1 ₽</h2>
          <p>Посмотрите видео о WINNI и подключите первый месяц тарифа Стандарт за 1 ₽. Все функции и 250 токенов на месяц.</p>
          <div className="vd-coupon-price"><s>399 ₽</s><b>1 ₽</b><span>за первый месяц Стандарта, далее 399 ₽ в месяц</span></div>
          <button className="vd-btn vd-btn-gold vd-btn-xl" disabled={!open} onClick={() => setBuy(true)}>{open ? 'Подключить за 1 ₽' : 'Сначала посмотрите видео'}</button>
        </div>
      </div>
      {buy && <TrialModal onClose={() => setBuy(false)} />}
    </section>
  )
}

// ---------- Функции с мини-анимациями ----------
const TILES = [
  { id: 'photo', to: '/photo', title: 'Улучшение фото объекта', text: 'Свет, водяные знаки, небо', free: 'photo' },
  { id: 'price', to: '/price', title: 'Конкурентный анализ', text: 'Похожие квартиры рядом, PDF и Excel', free: 'price', M: PriceMotion },
  { id: 'desc', to: '/house', title: 'Описание объекта', text: 'Дом и окружение по адресу', M: DescMotion },
  { id: 'pres', to: '/pres', title: 'Презентация объекта', text: 'PDF по ссылке на ЦИАН или Авито', M: PresMotion },
  { id: 'post', to: '/post', title: 'Пост для соцсетей', text: 'Из голосового сообщения или идеи', M: PostMotion },
  { id: 'portraits', to: '/portraits', title: 'Личная AI-фотосессия', text: 'Деловые портреты из обычных фото', M: PhotoMotion }
]

function Tiles() {
  const { state } = useStore()
  const [hover, setHover] = useState(null)
  const touch = typeof window !== 'undefined' && window.matchMedia?.('(hover: none)').matches
  const active = state.plan.id !== 'none'
  return (
    <section className="vd-wrap vd-sec">
      <div className="ap-sec-head"><h2 className="vd-h2">Все функции WINNI</h2><a className="vd-link" href="#/services">Ещё функции<Icon name="right" size={16} /></a></div>
      <div className="ap-tiles">
        {TILES.map((f) => {
          const M = f.M
          const left = f.free ? state.gifts[f.free] : 0
          return (
            <a key={f.id} className="ap-tile" href={'#' + f.to} onMouseEnter={() => setHover(f.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(f.id)} onBlur={() => setHover(null)}>
              <span className="vd-row-vis ap-tile-vis">
                {M ? <M play={touch || hover === f.id} /> : <span className="ap-ba"><img src={SAMPLES[0].before} alt="" /><img className="a" src={SAMPLES[0].after} alt="" /><em>ДО</em><em className="r">ПОСЛЕ</em></span>}
                {!active && (f.free ? (left > 0 ? <span className="ap-badge free">Бесплатно: {left}</span> : <span className="ap-badge">По подписке</span>) : <span className="ap-badge"><Icon name="lock" size={12} />По подписке</span>)}
              </span>
              <span className="ap-tile-body">
                <span className="ap-tile-ico"><FnIcon to={f.to} size={22} /></span>
                <span className="ap-tile-t"><b>{f.title}</b><em>{f.text}</em></span>
                <Icon name="right" size={18} className="ap-tile-go" />
              </span>
            </a>
          )
        })}
      </div>
    </section>
  )
}

function Lessons({ onLesson }) {
  const list = LESSONS.filter((l) => l.id !== 'intro')
  return (
    <section className="vd-wrap vd-sec">
      <div className="ap-sec-head"><h2 className="vd-h2">Видеоуроки</h2><a className="vd-link" href="#/learn">Все уроки<Icon name="right" size={16} /></a></div>
      <div className="ap-lessons">
        {list.map((l) => (
          <button key={l.id} type="button" className="ap-lesson" onClick={() => onLesson(l)}>
            <span className="ap-lesson-top"><span className="ap-tile-ico"><FnIcon to={'/' + l.id} size={22} /></span>{l.dur && <em>{l.dur}</em>}</span>
            <b>{l.title}</b><span className="ap-lesson-sub">{l.sub}</span>
            <span className="ap-lesson-play"><span className="l-play"><Icon name="play" size={16} /></span>Смотреть урок</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function Works() {
  const { state } = useStore()
  if (!state.works.length) return null
  return (
    <section className="vd-wrap vd-sec">
      <div className="ap-sec-head"><h2 className="vd-h2">Мои работы</h2><a className="vd-link" href="#/works">Все работы<Icon name="right" size={16} /></a></div>
      <div className="ap-works">
        {state.works.slice(0, 4).map((w) => (
          <a key={w.id} className="ap-work" href={'#/' + (w.type === 'price' ? 'price' : w.type) + '?work=' + w.id}>
            <span className="ap-work-img">{w.thumb ? <img src={w.thumb} alt="" /> : <span className="ap-work-doc"><FnIcon to={'/' + w.type} size={26} /><i /><i /><i /></span>}</span>
            <b>{w.title}</b><span>{new Date(w.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}</span>
          </a>
        ))}
      </div>
    </section>
  )
}

export default function Home2({ query }) {
  const { state } = useStore()
  const o = state.onb || {}
  const heroRef = useRef(null)
  const [openLesson, lessonModal] = useLessonModal()
  const active = state.plan.id !== 'none'
  const first = !!(o.photo || o.price)
  useEffect(() => { if (query?.to) setTimeout(() => scrollToId(query.to), 250) }, [query?.to])
  const until = active && state.plan.until ? new Date(state.plan.until).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) : ''
  const [h1, lead] = active
    ? ['Что сделаем сегодня?', `Тариф Стандарт до ${until}. На балансе ${state.tokens} токенов, открыты все функции.`]
    : first
      ? ['Следующий шаг: месяц за 1 ₽', 'Посмотрите видео о WINNI, и первый месяц тарифа Стандарт будет стоить 1 ₽. Все функции и 250 токенов.']
      : ['Сделайте первую работу', 'Улучшение фото и конкурентный анализ бесплатны, по 3 раза. Выберите задачу ниже и попробуйте прямо здесь.']
  const words = h1.split(' ')
  return (
    <div className="vd ap-home">
      <div className="vd-first">
        <HeroCity keepRef={heroRef} />
        <div className="vd-veil" aria-hidden="true" />
        <section className="vd-hero ap-hero">
          <div className="vd-hero-txt" ref={heroRef}>
            <span className="ap-kicker">{greet()}!</span>
            <h1 className="vd-h1 ap-h1" key={h1}>{words.map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span className="vd-w"><span style={{ animationDelay: i * 0.08 + 's' }}>{w}</span></span></Fragment>)}</h1>
            <p className="vd-lead">{lead}</p>
            {!active && first && <div className="vd-cta ap-cta-row"><button className="vd-btn vd-btn-gold vd-btn-xl" onClick={() => scrollToId('gift')}><Icon name="play" size={16} />Смотреть видео о WINNI</button></div>}
          </div>
        </section>
        <section className="vd-stage" id="bench" aria-label="Строка задач">
          <Bench onLesson={openLesson} />
        </section>
      </div>
      {!active && <Rail />}
      {!active && <Gift />}
      <Tiles />
      <Works />
      <Lessons onLesson={openLesson} />
      <div className="ap-end" />
      {lessonModal}
    </div>
  )
}
