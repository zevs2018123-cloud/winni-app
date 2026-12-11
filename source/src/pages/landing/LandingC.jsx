import { useEffect, useState } from 'react'
import { Icon } from '../../ui.jsx'
import { BOT_URL, SUPPORT_URL, OFFER, START_OFFER, PROMO } from '../../data.js'
import { nb, scrollTo, MAIN, PORTRAITS, MORE, ReportVis, PresVis, PostVis, HeroVideo, useLanding, Plans, Faq, Founder, usePhotoMode, ModeChips, PhotoSlider, PhoneVideo, lessonFor, useLessonModal, MobileMenu } from './common.jsx'

// Вариант C «Строгий»: по мотивам harvey.ai. Шрифт с засечками, спокойная палитра, живое окно кабинета в текстурной рамке.

const NAV = [['Возможности', 'can'], ['Как работает', 'video'], ['Подписки', 'price'], ['Вопросы', 'faq']]
const PANES = [
  { id: 'photo', icon: 'camera', title: 'Улучшение фото объекта', sub: 'Пример обработки. Передвиньте разделитель.' },
  { id: 'price', icon: 'chart', title: 'Конкурентный анализ', sub: 'Пример отчёта' },
  { id: 'pres', icon: 'slides', title: 'Презентация объекта', sub: 'Пример презентации' },
  { id: 'post', icon: 'pen', title: 'Пост для соцсетей', sub: 'Пример' },
  { id: 'portraits', icon: 'user', title: 'Личная AI-фотосессия', sub: 'Пример' }
]

function Field({ label, value, cta, onCta }) {
  return (
    <div className="c-field">
      <span className="c-cap">{label}</span>
      <span className="c-input">{value}</span>
      <button className="c-btn c-btn-solid" onClick={onCta}>{cta}</button>
    </div>
  )
}

export default function LandingC({ onLogin, loggedIn }) {
  const { start, open } = useLanding(onLogin, loggedIn)
  const [year, setYear] = useState(true)
  const [pane, setPane] = useState(0)
  const [auto, setAuto] = useState(true)
  const { mode, setMode } = usePhotoMode()
  const [openLesson, lessonModal] = useLessonModal()
  const rows = [...MAIN, PORTRAITS]

  useEffect(() => {
    if (!auto || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setPane((i) => (i + 1) % PANES.length), 6000)
    return () => clearInterval(t)
  }, [auto])
  const pick = (i) => { setAuto(false); setPane(i) }
  const p = PANES[pane]

  let body
  if (p.id === 'photo') {
    body = (
      <div className="c-win-body">
        <PhotoSlider mode={mode} ratio="16 / 10" />
        <div className="c-win-modes">
          <span className="c-cap">Режим</span>
          <ModeChips mode={mode} setMode={(m) => { setAuto(false); setMode(m) }} className="c-modes" />
        </div>
      </div>
    )
  } else if (p.id === 'price') {
    body = (
      <div className="c-win-split">
        <div className="c-win-form">
          <Field label="Адрес и площадь или ссылка ЦИАН" value="Москва, Профсоюзная ул., 54 м²" cta="Сделать анализ" onCta={() => open('/price')} />
          <div className="c-files"><span><Icon name="download" size={15} />PDF для собственника</span><span><Icon name="download" size={15} />Таблица Excel</span></div>
        </div>
        <div className="c-doc"><ReportVis /></div>
      </div>
    )
  } else if (p.id === 'pres') {
    body = (
      <div className="c-win-split">
        <div className="c-win-form">
          <Field label="Ссылка на объявление ЦИАН или Авито" value="https://cian.ru/sale/flat/…" cta="Собрать презентацию" onCta={() => open('/pres')} />
          <div className="c-files"><span><Icon name="download" size={15} />PDF для клиента</span></div>
        </div>
        <div className="c-doc"><PresVis /></div>
      </div>
    )
  } else if (p.id === 'post') {
    body = (
      <div className="c-win-split">
        <div className="c-doc c-doc-dark"><PostVis /></div>
        <div className="c-win-phone"><PhoneVideo to="/post" title="Пост для соцсетей" onOpen={openLesson} /></div>
      </div>
    )
  } else {
    body = <div className="c-win-img"><img src="./img/photosession-card.webp" alt="Личная AI-фотосессия" /></div>
  }

  return (
    <div className="vc l-page">
      <button className="c-bar" onClick={() => { setYear(true); scrollTo('price') }}>
        <b>До 31 декабря.</b> {PROMO}<Icon name="right" size={16} stroke={2.4} />
      </button>

      <header className="c-top">
        <div className="c-top-in">
          <a className="c-logo" href="#/"><img src="./img/logo.png" alt="" /><span className="c-logo-t">WINNI</span></a>
          <nav className="c-links" aria-label="Разделы">
            {NAV.map(([l, id]) => <button key={id} onClick={() => scrollTo(id)}>{l}</button>)}
          </nav>
          <div className="row c-top-btns">
            {loggedIn ? <a className="c-btn c-btn-solid" href="#/home">В кабинет</a> : <>
              <button className="c-btn c-btn-line" onClick={() => onLogin(null)}>Войти</button>
              <button className="c-btn c-btn-solid" onClick={start}><span className="hide-xs">Попробовать бесплатно</span><span className="show-xs">Попробовать</span></button>
            </>}
            <MobileMenu items={NAV} />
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
            <aside className="c-win-side">
              <div className="c-win-brand"><img src="./img/logo.png" alt="" />WINNI</div>
              {PANES.map((t, i) => (
                <button key={t.id} className={i === pane ? 'on' : ''} onClick={() => pick(i)}>
                  <Icon name={t.icon} size={15} />{t.title}
                  {i === pane && auto && <i className="c-progress" key={pane} />}
                </button>
              ))}
            </aside>
            <div className="c-win-main">
              <div className="c-win-tabs" role="tablist">
                {PANES.map((t, i) => <button key={t.id} role="tab" aria-selected={i === pane} className={i === pane ? 'on' : ''} onClick={() => pick(i)}>{t.title}</button>)}
              </div>
              <div className="c-win-head"><b>{p.title}</b><span>{p.sub}</span></div>
              <div className="c-win-pane" key={p.id} onPointerDown={() => setAuto(false)}>{body}</div>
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
          {rows.map((f) => {
            const l = lessonFor(f.to, f.title)
            return (
              <article className={'c-row' + (f.to === '/portraits' ? ' c-row-wide' : '')} key={f.to}>
                <h3>{nb(f.title)}</h3>
                <div className="c-row-txt">
                  <p>{f.text}</p>
                  <div className="c-row-links">
                    <button className="c-link" onClick={() => open(f.to)}>Попробовать бесплатно<Icon name="right" size={16} stroke={2.4} /></button>
                    {l && <button className="c-link c-link-mute" onClick={() => openLesson(l)}><Icon name="play" size={14} />Смотреть, как работает</button>}
                  </div>
                </div>
                <div className="c-row-vis">{f.vis}</div>
              </article>
            )
          })}
        </div>
        <div className="c-more">
          <h3>Ещё в WINNI</h3>
          <div className="c-more-grid">
            {MORE.map((m) => (
              <button key={m.to} onClick={() => open(m.to)}>
                <Icon name={m.icon} size={20} />
                <b>{nb(m.title)}</b>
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
      {lessonModal}
    </div>
  )
}
