import { useEffect, useState } from 'react'
import { Icon, BeforeAfter } from '../../ui.jsx'
import { BOT_URL, SUPPORT_URL, OFFER, START_OFFER, PROMO_PARTS } from '../../data.js'
import { nb, scrollTo, MAIN, PORTRAITS, MORE, ReportVis, PresVis, PostVis, HeroVideo, useLanding, Plans, Faq, Founder } from './common.jsx'

// Вариант B «Тёплый»: по мотивам syntx.ai. Тёплый тёмный фон, полноэкранный первый экран, вкладки с веером примеров.

const WORDS = ['Фото', 'Анализ', 'Презентации', 'Посты', 'Сторис']

const fan = (center, side = ['./img/before.webp', './img/after.webp']) => (
  <div className="b-fan" aria-hidden="true">
    <div className="b-fan-card l"><img src={side[0]} alt="" /></div>
    <div className="b-fan-card r"><img src={side[1]} alt="" /></div>
    <div className="b-fan-card c">{center}</div>
  </div>
)

const TABS = [
  { ...MAIN[0], tab: 'Фото', fan: fan(<BeforeAfter before="./img/before.webp" after="./img/after.webp" hint={false} ratio="3 / 4" />) },
  { ...MAIN[1], tab: 'Конкурентный анализ', fan: fan(<div className="b-sheet"><ReportVis /></div>) },
  { ...MAIN[2], tab: 'Презентация', fan: fan(<div className="b-sheet"><PresVis /></div>) },
  { ...MAIN[3], tab: 'Пост', fan: fan(<div className="b-sheet"><PostVis /></div>) },
  { ...PORTRAITS, tab: 'AI-фотосессия', fan: fan(<img className="v-cover" src="./img/photosession-card.webp" alt="" />, ['./img/photosession-card.webp', './img/photosession-card.webp']) }
]

export default function LandingB({ onLogin, loggedIn }) {
  const { start, open } = useLanding(onLogin, loggedIn)
  const [year, setYear] = useState(true)
  const [tab, setTab] = useState(0)
  const [w, setW] = useState(0)
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setW((i) => (i + 1) % WORDS.length), 2200)
    return () => clearInterval(t)
  }, [])
  const cur = TABS[tab]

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
            <button onClick={() => scrollTo('can')}>Возможности</button>
            <button onClick={() => scrollTo('price')}>Подписки</button>
            <button onClick={() => scrollTo('faq')}>Вопросы</button>
          </nav>
          <div className="row b-top-btns">
            {loggedIn ? <a className="b-btn b-btn-acc" href="#/home">В кабинет</a> : <>
              <button className="b-login" onClick={() => onLogin(null)}>Войти</button>
              <button className="b-btn b-btn-acc" onClick={start}><span className="hide-xs">Попробовать бесплатно</span><span className="show-xs">Попробовать</span></button>
            </>}
          </div>
        </div>
      </header>

      <section className="b-hero">
        <img className="b-hero-bg" src="./img/after.webp" alt="" />
        <div className="b-hero-pill" aria-hidden="true"><span key={w}>{WORDS[w]}</span></div>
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
            <button className="b-btn b-btn-acc" onClick={() => open(cur.to)}>Попробовать бесплатно<Icon name="right" size={18} stroke={2.6} /></button>
          </div>
          <div className="b-show-vis">{cur.fan}</div>
        </div>

        <h3 className="b-more-h">Ещё в WINNI</h3>
        <div className="b-chips">
          {MORE.map((m) => (
            <button key={m.to} onClick={() => open(m.to)}><Icon name={m.icon} size={18} />{m.title}</button>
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
    </div>
  )
}
