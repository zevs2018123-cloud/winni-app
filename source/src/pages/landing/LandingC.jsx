import { useState } from 'react'
import { Icon, BeforeAfter } from '../../ui.jsx'
import { BOT_URL, SUPPORT_URL, OFFER, START_OFFER, PROMO } from '../../data.js'
import { nb, scrollTo, MAIN, PORTRAITS, MORE, TOOLS, HeroVideo, useLanding, Plans, Faq, Founder } from './common.jsx'

// Вариант C «Строгий»: по мотивам harvey.ai. Шрифт с засечками, спокойная палитра, кадр кабинета в текстурной рамке.

const SIDE = TOOLS.slice(0, 7)

export default function LandingC({ onLogin, loggedIn }) {
  const { start, open } = useLanding(onLogin, loggedIn)
  const [year, setYear] = useState(true)
  const rows = [...MAIN, PORTRAITS]

  return (
    <div className="vc l-page">
      <button className="c-bar" onClick={() => { setYear(true); scrollTo('price') }}>
        <b>До 31 декабря.</b> {PROMO}<Icon name="right" size={16} stroke={2.4} />
      </button>

      <header className="c-top">
        <div className="c-top-in">
          <a className="c-logo" href="#/"><img src="./img/logo.png" alt="" /><span className="c-logo-t">WINNI</span></a>
          <nav className="c-links" aria-label="Разделы">
            <button onClick={() => scrollTo('can')}>Возможности</button>
            <button onClick={() => scrollTo('video')}>Как работает</button>
            <button onClick={() => scrollTo('price')}>Подписки</button>
            <button onClick={() => scrollTo('faq')}>Вопросы</button>
          </nav>
          <div className="row c-top-btns">
            {loggedIn ? <a className="c-btn c-btn-solid" href="#/home">В кабинет</a> : <>
              <button className="c-btn c-btn-line" onClick={() => onLogin(null)}>Войти</button>
              <button className="c-btn c-btn-solid" onClick={start}><span className="hide-xs">Попробовать бесплатно</span><span className="show-xs">Попробовать</span></button>
            </>}
          </div>
        </div>
      </header>

      <section className="c-wrap c-hero">
        <h1 className="c-h1">Профессиональный <span className="nw">AI-сервис</span> для&nbsp;риелторов</h1>
        <div className="c-hero-side">
          <p className="c-lead">Улучшение фото объекта, конкурентный анализ, презентации объекта и контент для личного бренда.</p>
          <div className="c-cta">
            <button className="c-btn c-btn-solid c-btn-xl" onClick={start}>Попробовать бесплатно</button>
            <button className="c-btn c-btn-line c-btn-xl" onClick={() => scrollTo('video')}><Icon name="play" size={16} />Как работает WINNI</button>
          </div>
          <p className="c-note">{START_OFFER}</p>
        </div>
      </section>

      <section className="c-wrap">
        <div className="c-stage">
          <div className="c-window">
            <aside className="c-win-side" aria-hidden="true">
              <div className="c-win-brand"><img src="./img/logo.png" alt="" />WINNI</div>
              {SIDE.map((t, i) => <span key={t.to} className={i === 0 ? 'on' : ''}><Icon name={t.icon} size={15} />{t.title}</span>)}
            </aside>
            <div className="c-win-main">
              <div className="c-win-head"><b>Улучшение фото объекта</b><span>Пример обработки. Передвиньте разделитель.</span></div>
              <div className="c-win-body">
                <BeforeAfter before="./img/before.webp" after="./img/after.webp" hint={false} ratio="16 / 10" />
                <div className="c-win-modes" aria-hidden="true">
                  <span className="c-cap">Режим</span>
                  <span className="on">Умное улучшение</span>
                  <span>Антизнак</span>
                  <span>Свой запрос</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="c-wrap c-sec" id="video">
        <div className="c-video">
          <div className="c-video-txt">
            <h2 className="c-h2">Как работает WINNI</h2>
            <p className="c-muted">Николай Винидиктов, основатель WINNI</p>
            <div className="c-offer">
              <b>{OFFER.title}</b>
              <span>{OFFER.sub}</span>
              <button className="c-btn c-btn-solid c-btn-xl" onClick={start}>Попробовать бесплатно</button>
            </div>
          </div>
          <HeroVideo />
        </div>
      </section>

      <section className="c-wrap c-sec" id="can">
        <h2 className="c-h2">Возможности WINNI</h2>
        <div className="c-rows">
          {rows.map((f) => (
            <article className={'c-row' + (f.to === '/portraits' ? ' c-row-wide' : '')} key={f.to}>
              <h3>{nb(f.title)}</h3>
              <div className="c-row-txt">
                <p>{f.text}</p>
                <button className="c-link" onClick={() => open(f.to)}>Попробовать бесплатно<Icon name="right" size={16} stroke={2.4} /></button>
              </div>
              <div className="c-row-vis">{f.vis}</div>
            </article>
          ))}
        </div>
        <div className="c-more">
          <h3>Ещё в WINNI</h3>
          <div className="c-more-grid">
            {MORE.map((m) => (
              <button key={m.to} onClick={() => open(m.to)}>
                <Icon name={m.icon} size={20} />
                <b>{m.title}</b>
                <span>{m.sub}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="c-wrap c-sec">
        <Founder />
      </section>

      <section className="c-wrap c-sec" id="faq">
        <Faq />
      </section>

      <section className="c-wrap c-sec c-last" id="price">
        <Plans year={year} setYear={setYear} onStart={start} />
      </section>

      <footer className="c-foot">
        <div className="c-wrap c-foot-in">
          <span className="c-logo"><img src="./img/logo.png" alt="" />WINNI</span>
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
