import { useEffect, useRef, useState } from 'react'
import { Icon, BeforeAfter } from '../../ui.jsx'
import { PLANS, LP_FAQ, SUPPORT_URL, OFFER, HERO_VIDEO, LESSONS } from '../../data.js'
import { VideoModal } from '../Learn.jsx'
import { fmt, go } from '../../store.jsx'

// Общие тексты и блоки главной. Названия и формулировки функций взяты с app.winnibot.ru/web

// Слова с дефисом (AI-сервис) не переносим по дефису
export const nb = (t) => t.split(' ').flatMap((w, i) => [i ? ' ' : null, w.includes('-') ? <span key={i} className="nw">{w}</span> : w]).filter((x) => x !== null)

export const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

// ---------- Примеры результата в карточках ----------
export function PhotoVis() {
  return (
    <div className="v-photo">
      <img src="./img/after.webp" alt="Фото объекта после обработки в WINNI" />
      <span className="v-tag r">ПОСЛЕ</span>
      <div className="v-checks" aria-hidden="true">
        {['Умное улучшение', 'Антизнак', 'Свой запрос'].map((t) => <span key={t}><Icon name="check" size={16} stroke={3} />{t}</span>)}
      </div>
    </div>
  )
}

export function ReportVis() {
  const plaques = [
    ['Самая низкая цена', '13,2 млн ₽'],
    ['Самая высокая цена', '15,1 млн ₽'],
    ['Минимальная цена за м²', '241 тыс ₽'],
    ['Больше всего просмотров', '1 240']
  ]
  return (
    <div className="v-sheet v-report" aria-hidden="true">
      <div className="v-row"><span className="v-cap">Конкурентный анализ</span><span className="v-cap">пример</span></div>
      <b className="v-title">2-комн. квартира, 54 м², Профсоюзная ул.</b>
      <div className="v-plaques">
        {plaques.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
      </div>
      <div className="v-comp">
        <img src="./img/after.webp" alt="" />
        <div><b>14,3 млн ₽ · 56 м²</b><span>Цена снижена на 300 тыс ₽ · 420 просмотров</span></div>
      </div>
    </div>
  )
}

export function PresVis() {
  return (
    <div className="v-sheet v-pres" aria-hidden="true">
      <img src="./img/after.webp" alt="" />
      <div className="v-pres-txt">
        <span className="v-cap">Презентация · пример</span>
        <b className="v-title">2-комнатная квартира, 54 м²</b>
        <span className="v-mut">Москва, Профсоюзная ул.</span>
        <b className="v-price">14 300 000 ₽</b>
        <span className="v-mut">7 этаж из 12 · кухня 11 м²</span>
        <div className="v-agent"><span>ИС</span><div><b>Ирина Смирнова</b><em>+7 900 123-45-67</em></div></div>
      </div>
    </div>
  )
}

export function PostVis() {
  const ways = [['mic', 'Голосовое сообщение'], ['link', 'Ссылка на статью или новость'], ['pen', 'Текст с вашей идеей'], ['refresh', 'Случайный пост по новости рынка']]
  return (
    <div className="v-post" aria-hidden="true">
      <b className="v-post-title">Из чего написать пост?</b>
      {ways.map(([ic, t], i) => (
        <span key={t} className={'v-way' + (i === 0 ? ' on' : '')}><Icon name={ic} size={18} />{t}</span>
      ))}
    </div>
  )
}

// Описание объекта («Дом и инфраструктура» в кабинете рабочего сайта). Данные в примере условные
export function DescVis() {
  const rows = [['Дом', 'Кирпичный, 12 этажей'], ['Метро', 'Профсоюзная, 650 м'], ['Школы и сады', '2 школы и 3 детских сада рядом'], ['Магазины и парки', 'Супермаркет во дворе, парк в 400 м']]
  return (
    <div className="v-sheet v-desc" aria-hidden="true">
      <div className="v-row"><span className="v-cap">Описание объекта</span><span className="v-cap">пример</span></div>
      <b className="v-title">Москва, Профсоюзная ул.</b>
      <div className="v-desc-list">{rows.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
      <div className="v-desc-text"><span className="v-cap">Текст для объявления</span><i /><i /><i style={{ width: '64%' }} /></div>
    </div>
  )
}

export const DESC = { vis: <DescVis />, title: 'Описание объекта', to: '/house', text: 'Укажите адрес дома. WINNI соберёт подтверждённые сведения о доме и окружении: транспорт, школы, магазины, парки. Текст подойдёт для объявления и презентации.' }

export const MAIN = [
  { vis: <PhotoVis />, title: 'Улучшение фото объекта', to: '/photo', text: 'Умное улучшение тёмных и неудачных снимков или правки по вашему описанию. Режим «Антизнак» удаляет водяные знаки, исходное фото остаётся у вас.' },
  { vis: <ReportVis />, title: 'Конкурентный анализ', to: '/price', text: 'Укажите адрес и площадь квартиры или вставьте ссылку на объявление ЦИАН. Получите PDF для собственника и таблицу Excel для работы с объявлениями.' },
  { vis: <PresVis />, title: 'Презентация объекта', to: '/pres', text: 'PDF по ссылке на объявление с ЦИАН или Авито либо из ваших фото и сведений об объекте, даже если объявления ещё нет на площадках.' },
  { vis: <PostVis />, title: 'Пост для соцсетей', to: '/post', text: 'Посты для продвижения личного бренда. Если идей нет, WINNI напишет пост по актуальной новости мира недвижимости.' }
]

export const PORTRAITS = { vis: <img className="v-cover" src="./img/photosession-card.webp" alt="Личная AI-фотосессия: ваши фото и готовые AI-фото" />, title: 'Личная AI-фотосессия', to: '/portraits', text: 'Загрузите от 1 до 5 своих фотографий, выберите готовый сценарий или напишите собственный запрос. WINNI создаст изображения для работы, соцсетей и личного бренда.' }

export const MORE = [
  { icon: 'phone', title: 'AI-сторис', sub: 'Сторис объекта по описанию и фото или личные сторис по готовому посту', to: '/stories' },
  { icon: 'film', title: 'Видео-сторис объекта', sub: 'Ваш шаблон, фон и музыка, данные объекта и лучшие фото', to: '/video' },
  { icon: 'chat', title: 'AI-помощник: бизнес-тренер', sub: 'Разбор рабочих ситуаций, задачи и стратегия', to: '/coach' },
  { icon: 'heart', title: 'AI-помощник: ментор', sub: 'Поддержка, мотивация и уверенность в работе', to: '/mentor' }
]

// Тексты рабочего сайта: «Почему выбирают WINNI» (пункт про скорость не берём)
export const WHY = [
  { icon: 'bolt', title: 'Инновационность', text: 'Искусственный интеллект анализирует рынок и создаёт уникальный контент, который помогает выделиться среди конкурентов.' },
  { icon: 'wallet', title: 'Доступность', text: 'Ежемесячная, годовая или бесплатная подписка. Выбирайте формат, удобный для вас.' },
  { icon: 'grid', title: 'Многозадачность', text: 'AI-ассистент решает сразу несколько задач, от маркетинга до аналитики.' }
]

// Тексты рабочего сайта: «WINNI для агентств недвижимости»
export const AGENCY = {
  lead: 'Для агентств недвижимости WINNI подключается в формате командной подписки. Доступ ко всему функционалу предоставляется в рамках токенового пакета тарифа для всех подключённых сотрудников.',
  admin: ['Добавлять и удалять участников в рамках купленных мест', 'Отслеживать результаты работы', 'Контролировать срок действия подписки'],
  integration: ['Доработка функционала бота с учётом задач и процессов агентства', 'Дополнительные AI-связки и инструменты: обучающие модули, базы знаний, интеграции с CRM-системами']
}

// Скриншоты отзывов с рабочего сайта. Ссылки временные: перед запуском положить файлы в public/img/reviews
export const REVIEWS = ['review-1-9sv6zO6x', 'review-2-DtxjgfFT', 'review-3-CZ2egUpS', 'review-4-j4spzfPU', 'review-5-BLWIe6gZ', 'review-6-DW8-NoNG'].map((f) => 'https://app.winnibot.ru/assets/assets/' + f + '.jpg')

export function ReviewCard({ src, n }) {
  const [state, setState] = useState('wait')
  useEffect(() => {
    const t = setTimeout(() => setState((s) => (s === 'wait' ? 'bad' : s)), 4000)
    return () => clearTimeout(t)
  }, [])
  return (
    <figure className="rv-card">
      {state !== 'bad' && <img src={src} alt={'Отзыв клиента WINNI ' + n} onLoad={() => setState('ok')} onError={() => setState('bad')} />}
      {state === 'bad' && <span className="rv-ph"><Icon name="chat" size={26} />Отзыв клиента {n}<em>скриншот с рабочего сайта</em></span>}
    </figure>
  )
}

export const FACTS = [
  'Президент AREA',
  'Лучший агент бизнес-элитного рынка 2020 по версии Всероссийского жилищного конгресса',
  'В недвижимости с 2003 года',
  '№1 по количеству договоров на управление продажей объектов бизнес-элит класса в 2019–2021 годах'
]

export function Card({ f, onOpen, wide }) {
  return (
    <div className={'l-feat' + (wide ? ' l-wide' : '')}>
      <div className="l-feat-vis">{f.vis}</div>
      <div className="l-feat-txt">
        <h3>{f.title}</h3>
        <p>{f.text}</p>
        <button className="btn btn-line l-try" onClick={() => onOpen(f.to)}>Попробовать бесплатно</button>
      </div>
    </div>
  )
}

export function HeroVideo() {
  const [play, setPlay] = useState(false)
  if (play) {
    return (
      <div className="l-video">
        <video src={HERO_VIDEO.src} poster={HERO_VIDEO.poster} controls autoPlay playsInline>
          {HERO_VIDEO.vtt && <track kind="subtitles" srcLang="ru" label="Русский" src={HERO_VIDEO.vtt} default />}
        </video>
      </div>
    )
  }
  return (
    <button className="l-video" onClick={() => setPlay(true)} aria-label="Смотреть видео: как работает WINNI">
      <img src={HERO_VIDEO.poster} alt="" />
      <span className="l-video-label"><span className="l-play"><Icon name="play" size={20} /></span>Как работает WINNI</span>
    </button>
  )
}


// Плитки функций: короткие формулировки по текстам рабочего сайта
export const TOOLS = [
  { icon: 'camera', title: 'Улучшение фото объекта', short: 'Умное улучшение и правки по описанию', badge: 'Антизнак', to: '/photo' },
  { icon: 'chart', title: 'Конкурентный анализ', short: 'По адресу и площади или ссылке ЦИАН', badge: 'PDF + Excel', to: '/price' },
  { icon: 'slides', title: 'Презентация объекта', short: 'PDF по ссылке или из ваших материалов', badge: 'ЦИАН · Авито', to: '/pres' },
  { icon: 'pen', title: 'Пост для соцсетей', short: 'Для продвижения личного бренда', badge: 'Голосом', to: '/post' },
  { icon: 'user', title: 'Личная AI-фотосессия', short: 'Фото для работы, соцсетей и личного бренда', badge: '1–5 фото', to: '/portraits' },
  { icon: 'phone', title: 'AI-сторис', short: 'Сторис объекта или личные сторис', badge: 'Объект и вы', to: '/stories' },
  { icon: 'film', title: 'Видео-сторис объекта', short: 'Ваш шаблон, фон и музыка', badge: 'Видео', to: '/video' },
  { icon: 'chat', title: 'AI-помощник', short: 'Бизнес-тренер и ментор в Telegram', badge: 'Telegram', to: '/coach' }
]

export function useLanding(onLogin, loggedIn) {
  const start = () => (loggedIn ? go('/home') : onLogin(null))
  const open = (to) => (loggedIn ? go(to) : onLogin('Войдите, чтобы открыть функцию.'))
  return { start, open }
}

export function Plans({ year, setYear, onStart }) {
  return (
    <>
      <div className="l-sec-head">
        <div className="l-sec-title">
          <h2 className="l-h2">Подписки WINNI</h2>
          <p className="lp-lead"><b className="l-accent">{OFFER.title}</b> на первый месяц Стандарта за просмотр видео. Все функции доступны на любом тарифе, тарифы отличаются пакетом токенов.</p>
        </div>
        <div className="seg l-seg" role="group" aria-label="Период оплаты">
          <button className={!year ? 'on' : ''} onClick={() => setYear(false)}>На месяц</button>
          <button className={year ? 'on' : ''} onClick={() => setYear(true)}>На год −33%</button>
        </div>
      </div>
      <div className="l-plans">
        {PLANS.map((p) => (
          <div key={p.id} className={'l-plan' + (p.best ? ' best' : '')}>
            <div className="row-between"><h3>{p.name}</h3>{p.best && <span className="badge badge-gold">Рекомендуем</span>}</div>
            <div className="l-price">
              <b>{fmt(year ? Math.round(p.year / 12) : p.month)} ₽</b><span> в месяц</span>
              <em>{year ? <><s>{fmt(p.month * 12)} ₽</s> {fmt(p.year)} ₽ за год</> : 'оплата помесячно'}</em>
            </div>
            <ul className="l-plan-list">
              <li><b>{fmt(p.tokens)} токенов</b> в месяц</li>
              {year && <li className="gift"><b>+{fmt(p.tokens)} токенов</b> в подарок за год</li>}
              <li>Все функции WINNI</li>
            </ul>
            <button className={'btn btn-block ' + (p.best ? 'btn-gold' : 'btn-line')} onClick={onStart}>Попробовать бесплатно</button>
          </div>
        ))}
      </div>
      <div className="l-agency">
        <div><b>Для агентств недвижимости</b><span>Командная подписка: общий пакет токенов для сотрудников и админ-режим для руководителя. Условия по запросу.</span></div>
        <a className="btn btn-line" href={SUPPORT_URL} target="_blank" rel="noreferrer">Обсудить условия</a>
      </div>
    </>
  )
}

export function Faq() {
  return (
    <div className="l-faq">
      <div className="l-faq-side">
        <h2 className="l-h2">Частые вопросы</h2>
        <p className="lp-lead">Остались вопросы? Напишите нам в Telegram.</p>
        <a className="btn btn-line" href={SUPPORT_URL} target="_blank" rel="noreferrer"><Icon name="send" size={20} />Написать в поддержку</a>
      </div>
      <div className="faq stack-s">
        {LP_FAQ.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
      </div>
    </div>
  )
}

export function Founder() {
  return (
    <div className="l-founder">
      <div className="l-founder-img"><img src="./img/founder.webp" alt="Николай Винидиктов, основатель WINNI" /></div>
      <div className="l-founder-txt">
        <div className="l-founder-name"><b>Николай Винидиктов</b><span>основатель WINNI</span></div>
        <h2 className="l-h2">Создан профессионалами для&nbsp;профессионалов</h2>
        <ul className="l-facts">{FACTS.map((f) => <li key={f}>{f}</li>)}</ul>
        <p className="lp-lead">Его опыт и понимание рынка легли в основу WINNI.</p>
      </div>
    </div>
  )
}

// ---------- Интерактив: режимы улучшения фото ----------
// Картинки «до» для режимов: заглушки для проверки. smart-before и mark-before сделаны из того же снимка
export const PHOTO_MODES = [
  { id: 'smart', title: 'Умное улучшение', before: './img/smart-before.webp', after: './img/after.webp' },
  { id: 'mark', title: 'Антизнак', before: './img/mark-before.webp', after: './img/after.webp' },
  { id: 'custom', title: 'Свой запрос', before: './img/before.webp', after: './img/after.webp', prompt: 'Уберите вещи с дивана и пола' }
]

export function usePhotoMode() {
  const [id, setId] = useState('custom')
  const mode = PHOTO_MODES.find((m) => m.id === id)
  return { mode, setMode: setId }
}

export function ModeChips({ mode, setMode, className = '' }) {
  return (
    <div className={'mode-chips ' + className} role="group" aria-label="Режим обработки">
      {PHOTO_MODES.map((m) => (
        <button key={m.id} className={m.id === mode.id ? 'on' : ''} aria-pressed={m.id === mode.id} onClick={(e) => { e.stopPropagation(); setMode(m.id) }}>{m.title}</button>
      ))}
    </div>
  )
}

export function PhotoSlider({ mode, ratio = '4 / 3' }) {
  return (
    <div className="photo-slider">
      <BeforeAfter key={mode.id} before={mode.before} after={mode.after} hint={false} ratio={ratio} />
      {mode.prompt && <span className="photo-prompt"><Icon name="pen" size={14} />{mode.prompt}</span>}
    </div>
  )
}

// ---------- Интерактив: запись экрана в «телефоне» ----------
// Видео — записи экрана из демо: заглушки, пока нет роликов по каждой функции
export const FN_LESSON = { '/photo': 'photo', '/price': 'price', '/pres': 'pres', '/post': 'post' }
export const lessonFor = (to, title) => {
  const l = LESSONS.find((x) => x.id === FN_LESSON[to])
  return l ? { ...l, title, sub: 'Как это выглядит в кабинете' } : null
}

export function PhoneVideo({ to, title, onOpen, className = '' }) {
  const l = lessonFor(to, title)
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    if (!v || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.35 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  if (!l) return null
  return (
    <button className={'phone ' + className} onClick={(e) => { e.stopPropagation(); onOpen(l) }} aria-label={'Смотреть видео: ' + title}>
      <span className="phone-screen">
        <video ref={ref} src={l.src} poster={l.poster} muted loop playsInline preload="none" />
      </span>
      <span className="phone-play"><Icon name="play" size={14} />Смотреть</span>
    </button>
  )
}

export function useLessonModal() {
  const [lesson, setLesson] = useState(null)
  const modal = lesson ? <VideoModal lesson={lesson} onClose={() => setLesson(null)} /> : null
  return [setLesson, modal]
}

// ---------- Мобильное меню ----------
export function MobileMenu({ items, className = '' }) {
  const [openMenu, setOpenMenu] = useState(false)
  useEffect(() => {
    if (!openMenu) return
    const close = () => setOpenMenu(false)
    window.addEventListener('scroll', close, { passive: true, once: true })
    return () => window.removeEventListener('scroll', close)
  }, [openMenu])
  return (
    <div className={'mm ' + className}>
      <button className="mm-btn" aria-expanded={openMenu} aria-label="Меню" onClick={() => setOpenMenu((v) => !v)}>
        <span /><span /><span />
      </button>
      {openMenu && (
        <div className="mm-panel">
          {items.map(([label, id]) => <button key={id} onClick={() => { setOpenMenu(false); scrollTo(id) }}>{label}</button>)}
        </div>
      )}
    </div>
  )
}
