import { useEffect, useState } from 'react'
import { Icon } from '../../ui.jsx'
import { BOT_URL, SUPPORT_URL, OFFER, START_OFFER, PROMO_PARTS } from '../../data.js'
import { nb, scrollTo, MAIN, PORTRAITS, MORE, ReportVis, PresVis, PostVis, HeroVideo, useLanding, Plans, Faq, Founder, usePhotoMode, ModeChips, PhotoSlider, PhoneVideo, lessonFor, useLessonModal, MobileMenu } from './common.jsx'

// Вариант B «Тёплый»: по мотивам syntx.ai. Тёплый тёмный фон, полноэкранный первый экран, вкладки с веером примеров.

const NAV = [['Возможности', 'can'], ['Видео', 'video'], ['Подписки', 'price'], ['Вопросы', 'faq']]
const TABS = [
  { ...MAIN[0], tab: 'Фото', word: 'Фото' },
  { ...MAIN[1], tab: 'Конкурентный анализ', word: 'Анализ', doc: <ReportVis /> },
  { ...MAIN[2], tab: 'Презентация', word: 'Презентации', doc: <PresVis /> },
  { ...MAIN[3], tab: 'Пост', word: 'Посты', doc: <PostVis /> },
  { ...PORTRAITS, tab: 'AI-фотосессия', word: 'Фотосессия' }
]

export default function LandingB({ onLogin, loggedIn }) {
  const { start, open } = useLanding(onLogin, loggedIn)
  const [year, setYear] = useState(true)
  const [tab, setTab] = useState(0)
  const [w, setW] = useState(0)
  const [paused, setPaused] = useState(false)
  const { mode, setMode } = usePhotoMode()
  const [openLesson, lessonModal] = useLessonModal()
  useEffect(() => {
    if (paused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setW((i) => (i + 1) % TABS.length), 2200)
    return () => clearInterval(t)
  }, [paused])
  const cur = TABS[tab]
  const lesson = lessonFor(cur.to, cur.title)
  const jump = (i) => { setTab(i); scrollTo('can') }

  let fan
  if (cur.to === '/photo') {
    fan = (
      <div className="b-fan" aria-label="Пример улучшения фото">
        <div className="b-fan-card l"><img src={mode.before} alt="" /></div>
        <div className="b-fan-card r"><img src={mode.after} alt="" /></div>
        <div className="b-fan-card c"><PhotoSlider mode={mode} ratio="3 / 4" /></div>
      </div>
    )
  } else if (cur.doc) {
    fan = (
      <div className="b-fan">
        <div className="b-fan-card l b-doc"><div className="b-sheet">{cur.doc}</div></div>
        <div className="b-fan-card r"><img src="./img/after.webp" alt="" /></div>
        <div className="b-fan-card c b-fan-phone"><PhoneVideo to={cur.to} title={cur.title} onOpen={openLesson} /></div>
      </div>
    )
  } else {
    fan = (
      <div className="b-fan">
        <div className="b-fan-card l"><img src="./img/photosession-card.webp" alt="" style={{ objectPosition: '0 50%' }} /></div>
        <div className="b-fan-card r"><img src="./img/photosession-card.webp" alt="" style={{ objectPosition: '100% 50%' }} /></div>
        <div className="b-fan-card c b-fan-wide"><img src="./img/photosession-card.webp" alt="Личная AI-фотосессия" /></div>
      </div>
    )
  }

  return (
    <div className="vb l-page">
      <button className="b-bar" onClick={() => { setYear(true); scrollTo('price') }}>
        <span><b>До 31 декабря.</b> {PROMO_PARTS[0]}. {PROMO_PARTS[1]}</span>
        <span className="b-bar-btn">Подробнее</span>
      </button>

      <header className="b-top">
        <div className="b-top-in">
          <a className="brand" href="#/"><img src="./img/logo.png" alt="" /><span>WINNI</span></a>
          <nav className="b-links" aria-label="Разделы">
            {NAV.map(([l, id]) => <button key={id} onClick={() => scrollTo(id)}>{l}</button>)}
          </nav>
          <div className="row b-top-btns">
            {loggedIn ? <a className="b-btn b-btn-acc" href="#/home">В кабинет</a> : <>
              <button className="b-login" onClick={() => onLogin(null)}>Войти</button>
              <button className="b-btn b-btn-acc" onClick={start}><span className="hide-xs">Попробовать бесплатно</span><span className="show-xs">Попробовать</span></button>
            </>}
            <MobileMenu items={NAV} />
          </div>
        </div>
      </header>

      <section className="b-hero">
        <img className="b-hero-bg" src="./img/after.webp" alt="" />
        <button className="b-hero-pill" onClick={() => jump(w)} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-label={'Открыть: ' + TABS[w].tab}>
          <span key={w}>{TABS[w].word}</span>
        </button>
        <div className="b-hero-in">
          <div className="b-brand">WINNI</div>
          <h1 className="b-h1">Профессиональный <span className="nw">AI-сервис</span> для&nbsp;риелторов</h1>
          <p className="b-lead">Улучшение фото объекта, конкурентный анализ, презентации объекта и контент для личного бренда.</p>
          <div className="b-cta">
            <button className="b-btn b-btn-acc b-btn-xl" onClick={start}>Попробовать бесплатно<Icon name="right" size={20} stroke={2.6} /></button>
            <button className="b-btn b-btn-ghost b-btn-xl" onClick={() => scrollTo('video')}><Icon name="play" size={18} />Как работает WINNI</button>
          </div>
          <p className="b-note"><Icon name="check" size={18} stroke={3} />{START_OFFER}</p>
        </div>
      </section>

      <section className="b-wrap b-sec" id="video">
        <div className="b-center-head">
          <h2 className="b-h2">Как работает WINNI</h2>
          <p className="b-muted">Николай Винидиктов, основатель WINNI</p>
        </div>
        <div className="b-video"><HeroVideo /></div>
        <div className="b-offer">
          <div><b>{OFFER.title}</b><span>{OFFER.sub}</span></div>
          <button className="b-btn b-btn-acc b-btn-xl" onClick={start}>Попробовать бесплатно</button>
        </div>
      </section>

      <section className="b-wrap b-sec" id="can">
        <div className="b-center-head"><h2 className="b-h2">Возможности WINNI</h2></div>
        <div className="b-tabs" role="tablist">
          {TABS.map((t, i) => (
            <button key={t.tab} role="tab" aria-selected={i === tab} className={i === tab ? 'on' : ''} onClick={() => setTab(i)}>{t.tab}</button>
          ))}
        </div>
        <div className="b-show" key={tab}>
          <div className="b-show-txt">
            <h3>{nb(cur.title)}</h3>
            <p>{cur.text}</p>
            {cur.to === '/photo' && <ModeChips mode={mode} setMode={setMode} className="b-modes" />}
            <div className="b-show-btns">
              <button className="b-btn b-btn-acc b-btn-xl" onClick={() => open(cur.to)}>Попробовать бесплатно<Icon name="right" size={18} stroke={2.6} /></button>
              {lesson && <button className="b-btn b-btn-ghost b-btn-xl" onClick={() => openLesson(lesson)}><Icon name="play" size={16} />Смотреть, как работает</button>}
            </div>
          </div>
          <div className="b-show-vis">{fan}</div>
        </div>

        <h3 className="b-more-h">Ещё в WINNI</h3>
        <div className="b-chips">
          {MORE.map((m) => (
            <button key={m.to} onClick={() => open(m.to)} title={m.sub}><Icon name={m.icon} size={18} />{m.title}</button>
          ))}
        </div>
      </section>

      <section className="b-wrap b-sec">
        <Founder />
      </section>

      <section className="b-wrap b-sec" id="faq">
        <Faq />
      </section>

      <section className="b-wrap b-sec b-last" id="price">
        <Plans year={year} setYear={setYear} onStart={start} />
      </section>

      <footer className="b-foot">
        <div className="b-wrap b-foot-in">
          <a className="brand" href="#/"><img src="./img/logo.png" alt="" /><span>WINNI</span></a>
          <div className="row wrap" style={{ gap: '.6rem 1.4rem' }}>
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
