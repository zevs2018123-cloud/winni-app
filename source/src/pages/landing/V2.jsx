import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../ui.jsx'
import { BOT_URL, SUPPORT_URL, OFFER, START_OFFER, PROMO } from '../../data.js'
import { nb, scrollTo, MAIN, PORTRAITS, MORE, WHY, ReportVis, PresVis, PostVis, HeroVideo, useLanding, Plans, Faq, Founder, PHOTO_MODES, ModeChips, PhotoSlider, PhoneVideo, lessonFor, useLessonModal, MobileMenu } from './common.jsx'

// Вариант 2 «Строка задач», новый дизайн.
// Главный элемент страницы: строка задач с вкладками-разделителями, как в папке объекта, на фоне плана квартиры.

const NAV = [['Возможности', 'can'], ['Как работает', 'video'], ['Подписки', 'price'], ['Вопросы', 'faq']]
const ACTIONS = [
  {
    id: 'price', icon: 'chart', label: 'Конкурентный анализ', to: '/price', cta: 'Сделать анализ',
    ph: 'Адрес и площадь квартиры или ссылка на ЦИАН', hint: 'Этаж и свою цену можно не указывать.',
    examples: ['Москва, Профсоюзная ул., 54 м²', 'https://www.cian.ru/sale/flat/…'],
    files: [['PDF', 'Отчёт для собственника'], ['XLS', 'Таблица Excel для работы с объявлениями']]
  },
  {
    id: 'pres', icon: 'slides', label: 'Презентация объекта', to: '/pres', cta: 'Собрать презентацию',
    ph: 'Ссылка на объявление ЦИАН или Авито', hint: 'WINNI соберёт фотографии и подготовит текст. Можно собрать и из своих фото, если объявления ещё нет.',
    examples: ['https://www.cian.ru/sale/flat/…', 'https://www.avito.ru/moskva/kvartiry/…'],
    files: [['PDF', 'Презентация объекта для клиента']]
  },
  {
    id: 'photo', icon: 'camera', label: 'Улучшение фото', to: '/photo', cta: 'Улучшить фото', attach: true,
    ph: 'Что поправить на фото', hint: 'Загрузите фото и выберите режим или опишите своими словами, что поправить.',
    examples: ['Уберите вещи с дивана и пола', 'Сделайте комнату светлее'],
    files: [[null, 'Фото объекта после обработки'], [null, 'Исходное фото остаётся у вас']]
  },
  {
    id: 'post', icon: 'pen', label: 'Пост для соцсетей', to: '/post', cta: 'Написать пост',
    ph: 'Идея поста или ссылка на статью', hint: 'Можно надиктовать голосом. Если идей нет, выберите случайный пост по новости рынка.',
    examples: ['Как подготовить квартиру к показу', 'https://… ссылка на новость рынка'],
    files: [[null, 'Готовый текст поста для личного бренда']]
  }
]

// Набирает примеры в подсказке поля, пока поле пустое и не в фокусе
function useTyping(list, on) {
  const [text, setText] = useState('')
  useEffect(() => {
    setText('')
    if (!on || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    let i = 0, n = 0, back = false, t
    const tick = () => {
      const w = list[i]
      if (!back) {
        n += 1; setText(w.slice(0, n))
        if (n >= w.length) { back = true; t = setTimeout(tick, 1800); return }
        t = setTimeout(tick, 42)
      } else {
        n -= 1; setText(w.slice(0, n))
        if (n <= 0) { back = false; i = (i + 1) % list.length; t = setTimeout(tick, 400); return }
        t = setTimeout(tick, 18)
      }
    }
    t = setTimeout(tick, 700)
    return () => clearTimeout(t)
  }, [list, on])
  return text
}

// План квартиры: тонкий контур за строкой задач
function Plan() {
  return (
    <svg className="vd-plan" viewBox="0 0 1200 540" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="square">
      <g strokeWidth="7">
        <path d="M60 80H150M330 80H520M680 80H860M1040 80H1140V480H1040M860 480H60V80" />
        <path d="M420 80V220M420 290V480M420 300H760M600 300V380M600 440V480M760 80V250M760 320V480" />
      </g>
      <g strokeWidth="1.5">
        <path d="M150 76H330M150 84H330M520 76H680M520 84H680M860 76H1040M860 84H1040M860 476H1040M860 484H1040" />
        <path d="M420 220A70 70 0 0 1 490 290M760 250A70 70 0 0 0 690 320M600 380A60 60 0 0 1 660 440" />
        <path d="M60 30H1140M60 20V40M420 20V40M760 20V40M1140 20V40" />
        <path d="M1170 80V480M1160 80H1180M1160 480H1180" />
        <rect x="110" y="330" width="220" height="100" rx="10" />
        <rect x="830" y="130" width="160" height="210" rx="8" />
        <path d="M460 110H720V160H460zM450 400H570" />
        <circle cx="510" cy="400" r="26" />
      </g>
    </svg>
  )
}

function Output({ a, mode, setMode, onLesson }) {
  const l = lessonFor(a.to, a.label)
  if (a.id === 'photo') return <div className="vd-vis vd-vis-photo"><PhotoSlider mode={mode} ratio="16 / 10" /></div>
  const doc = a.id === 'price' ? <ReportVis /> : a.id === 'pres' ? <PresVis /> : <PostVis />
  return (
    <div className="vd-vis">
      <div className="vd-vis-doc">{doc}</div>
      {l && <PhoneVideo to={a.to} title={a.label} onOpen={onLesson} className="vd-phone" />}
    </div>
  )
}

export default function V2({ onLogin, loggedIn }) {
  const { start, open } = useLanding(onLogin, loggedIn)
  const [year, setYear] = useState(true)
  const [act, setAct] = useState(0)
  const [text, setText] = useState('')
  const [focus, setFocus] = useState(false)
  const [modeId, setModeId] = useState('custom')
  const [openLesson, lessonModal] = useLessonModal()
  const input = useRef(null)
  const a = ACTIONS[act]
  const mode = PHOTO_MODES.find((m) => m.id === modeId)
  const typed = useTyping(a.examples, !focus && !text)
  const lesson = lessonFor(a.to, a.label)
  const rows = [...MAIN, PORTRAITS]
  const pick = (i) => { setAct(i); setText('') }
  const submit = (e) => { e.preventDefault(); open(a.to) }

  return (
    <div className="vd l-page">
      <button className="vd-bar" onClick={() => { setYear(true); scrollTo('price') }}>
        <b>До 31 декабря.</b> {PROMO}
      </button>

      <header className="vd-top">
        <div className="vd-top-in">
          <a className="vd-logo" href="#/"><img src="./img/logo.png" alt="" /><span>WINNI</span></a>
          <nav className="vd-links" aria-label="Разделы">
            {NAV.map(([l, id]) => <button key={id} onClick={() => scrollTo(id)}>{l}</button>)}
          </nav>
          <div className="vd-top-btns">
            {loggedIn ? <a className="vd-btn vd-btn-gold" href="#/home">В кабинет</a> : <>
              <button className="vd-btn vd-btn-quiet" onClick={() => onLogin(null)}>Войти</button>
              <button className="vd-btn vd-btn-gold" onClick={start}><span className="hide-xs">Попробовать бесплатно</span><span className="show-xs">Попробовать</span></button>
            </>}
            <MobileMenu items={NAV} />
          </div>
        </div>
      </header>

      <section className="vd-hero">
        <h1 className="vd-h1">Профессиональный <span className="nw">AI-сервис</span> для&nbsp;риелторов</h1>
        <p className="vd-lead">Улучшение фото объекта, конкурентный анализ, презентации объекта и контент для личного бренда.</p>
        <div className="vd-cta">
          <button className="vd-btn vd-btn-gold vd-btn-xl" onClick={start}>Попробовать бесплатно</button>
          <button className="vd-btn vd-btn-line vd-btn-xl" onClick={() => scrollTo('video')}><Icon name="play" size={16} />Как работает WINNI</button>
        </div>
        <p className="vd-note"><Icon name="check" size={16} stroke={2.8} />{START_OFFER}</p>
      </section>

      <section className="vd-stage" aria-label="Попробуйте функцию">
        <Plan />
        <div className="vd-bench">
          <div className="vd-tabs" role="tablist" aria-label="Что сделать">
            {ACTIONS.map((x, i) => (
              <button key={x.id} role="tab" aria-selected={i === act} className={i === act ? 'on' : ''} onClick={() => pick(i)}>
                <Icon name={x.icon} size={17} />{x.label}
              </button>
            ))}
          </div>
          <div className="vd-panel">
            <form className="vd-box" onSubmit={submit}>
              {a.attach
                ? <button type="button" className="vd-attach" onClick={() => open(a.to)} aria-label="Загрузить фото"><Icon name="upload" size={20} /></button>
                : <span className="vd-box-ico"><Icon name={a.icon} size={20} /></span>}
              <input ref={input} value={text} onChange={(e) => setText(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
                placeholder={focus ? a.ph : (typed || a.ph)} aria-label={a.ph} />
              <button className="vd-btn vd-btn-gold vd-go" type="submit">{a.cta}</button>
            </form>
            <p className="vd-hint">{a.hint}</p>
            <div className="vd-out" key={a.id}>
              <div className="vd-out-side">
                <h2 className="vd-out-h">Что вы получите</h2>
                <ul className="vd-files">
                  {a.files.map(([ext, t]) => (
                    <li key={t}>{ext ? <span className="vd-ext">{ext}</span> : <span className="vd-ext vd-ext-ico"><Icon name="check" size={16} stroke={2.6} /></span>}{t}</li>
                  ))}
                </ul>
                {a.id === 'photo' && <ModeChips mode={mode} setMode={setModeId} className="vd-modes" />}
                {lesson && <button className="vd-link" onClick={() => openLesson(lesson)}><Icon name="play" size={14} />Смотреть, как это работает</button>}
              </div>
              <Output a={a} mode={mode} setMode={setModeId} onLesson={openLesson} />
            </div>
          </div>
        </div>
      </section>

      <section className="vd-wrap vd-sec" id="video">
        <div className="vd-video">
          <div className="vd-video-main">
            <HeroVideo />
            <p className="vd-cap">Николай Винидиктов, основатель WINNI</p>
          </div>
          <div className="vd-coupon">
            <h2>{OFFER.title}</h2>
            <p>Бонус за просмотр видео</p>
            <div className="vd-coupon-price"><s>399 ₽</s><b>1 ₽</b><span>первый месяц тарифа Стандарт</span></div>
            <button className="vd-btn vd-btn-gold vd-btn-xl" onClick={start}>Попробовать бесплатно</button>
          </div>
        </div>
      </section>

      <section className="vd-wrap vd-sec">
        <h2 className="vd-h2">Почему выбирают WINNI</h2>
        <div className="vd-why">
          {WHY.map((w) => (
            <div key={w.title}>
              <Icon name={w.icon} size={22} />
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="vd-wrap vd-sec" id="can">
        <h2 className="vd-h2">Возможности WINNI</h2>
        <div className="vd-rows">
          {rows.map((f) => {
            const l = lessonFor(f.to, f.title)
            return (
              <article className="vd-row" key={f.to}>
                <div className="vd-row-txt">
                  <h3>{nb(f.title)}</h3>
                  <p>{f.text}</p>
                  <div className="vd-row-btns">
                    <button className="vd-btn vd-btn-gold" onClick={() => open(f.to)}>Попробовать бесплатно</button>
                    {l && <button className="vd-link" onClick={() => openLesson(l)}><Icon name="play" size={14} />Смотреть, как работает</button>}
                  </div>
                </div>
                <div className="vd-row-vis">{f.vis}</div>
              </article>
            )
          })}
        </div>
        <div className="vd-more">
          <h3>Ещё в WINNI</h3>
          <div className="vd-more-list">
            {MORE.map((m) => (
              <button key={m.to} onClick={() => open(m.to)}>
                <Icon name={m.icon} size={20} />
                <span><b>{nb(m.title)}</b><em>{m.sub}</em></span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="vd-wrap vd-sec"><Founder /></section>
      <section className="vd-wrap vd-sec" id="faq"><Faq /></section>
      <section className="vd-wrap vd-sec vd-last" id="price"><Plans year={year} setYear={setYear} onStart={start} /></section>

      <footer className="vd-foot">
        <div className="vd-wrap vd-foot-in">
          <span className="vd-logo"><img src="./img/logo.png" alt="" /><span>WINNI</span></span>
          <div className="vd-foot-links">
            <a href={BOT_URL} target="_blank" rel="noreferrer">Бот в Telegram</a>
            <a href={SUPPORT_URL} target="_blank" rel="noreferrer">Поддержка</a>
            <span>© WINNI, {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>
      {lessonModal}
    </div>
  )
}
