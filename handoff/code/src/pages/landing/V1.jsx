import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../ui.jsx'
import { BOT_URL, SUPPORT_URL, OFFER, START_OFFER, PROMO_PARTS } from '../../data.js'
import { nb, scrollTo, ReportVis, PresVis, PostVis, TOOLS, HeroVideo, useLanding, Plans, Faq, Founder, PHOTO_MODES, ModeChips, PhotoSlider, PhoneVideo, useLessonModal, MobileMenu } from './common.jsx'

// Вариант 1 «Попробуй на своём объекте». Приёмы: ReimagineHome, Virtual Staging AI (загрузка фото и примеры на первом экране).
// Стиль «Студия».

const NAV = [['Возможности', 'can'], ['Видео', 'video'], ['Подписки', 'price'], ['Вопросы', 'faq']]

function TryBox({ onStart }) {
  const [modeId, setModeId] = useState('custom')
  const [own, setOwn] = useState(null)
  const input = useRef(null)
  const mode = PHOTO_MODES.find((m) => m.id === modeId)
  useEffect(() => () => { if (own) URL.revokeObjectURL(own) }, [own])
  const pick = (e) => {
    const f = e.target.files?.[0]
    if (f && f.type.startsWith('image/')) setOwn(URL.createObjectURL(f))
    e.target.value = ''
  }
  return (
    <div className="v1-try">
      <div className="v1-view">
        {own ? (
          <div className="v1-own">
            <img src={own} alt="Ваше фото" />
            <span className="v-tag l">ДО</span>
            <div className="v1-lock">
              <span className="v1-lock-ico"><Icon name="lock" size={22} /></span>
              <b>Режим: {mode.title}</b>
              <span>Войдите, и WINNI обработает это фото</span>
              <button className="a-btn a-btn-acc" onClick={onStart}>Попробовать бесплатно</button>
            </div>
          </div>
        ) : <PhotoSlider mode={mode} ratio="4 / 3" />}
      </div>
      <ModeChips mode={mode} setMode={setModeId} className="v1-modes" />
      <div className="v1-pick">
        <button className="v1-upload" onClick={() => input.current?.click()}>
          <Icon name="upload" size={20} />
          <span><b>{own ? 'Загрузить другое фото' : 'Загрузить фото объекта'}</b><em>JPG или PNG с телефона</em></span>
        </button>
        <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
        <div className="v1-samples" role="group" aria-label="Примеры">
          {PHOTO_MODES.map((m) => (
            <button key={m.id} className={!own && m.id === modeId ? 'on' : ''} onClick={() => { setOwn(null); setModeId(m.id) }} title={m.title}>
              <img src={m.before} alt={'Пример: ' + m.title} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function Combo({ doc, to, title, onLesson }) {
  return (
    <div className="a-combo">
      <div className="a-sheet">{doc}</div>
      <PhoneVideo to={to} title={title} onOpen={onLesson} className="a-phone" />
    </div>
  )
}

export default function V1({ onLogin, loggedIn }) {
  const { start, open } = useLanding(onLogin, loggedIn)
  const [year, setYear] = useState(true)
  const rail = useRef(null)
  const [openLesson, lessonModal] = useLessonModal()
  const move = (d) => { const r = rail.current; if (r) r.scrollBy({ left: d * r.clientWidth * 0.7, behavior: 'smooth' }) }
  const slides = [
    { cap: 'Конкурентный анализ', to: '/price', vis: <Combo doc={<ReportVis />} to="/price" title="Конкурентный анализ" onLesson={openLesson} /> },
    { cap: 'Презентация объекта', to: '/pres', vis: <Combo doc={<PresVis />} to="/pres" title="Презентация объекта" onLesson={openLesson} /> },
    { cap: 'Пост для соцсетей', to: '/post', vis: <Combo doc={<PostVis />} to="/post" title="Пост для соцсетей" onLesson={openLesson} /> },
    { cap: 'Личная AI-фотосессия', to: '/portraits', vis: <img className="v-cover" src="./img/photosession-card.webp" alt="Личная AI-фотосессия" /> }
  ]

  return (
    <div className="va l-page">
      <button className="v1-bar" onClick={() => { setYear(true); scrollTo('price') }}>
        <b>До 31 декабря.</b> {PROMO_PARTS[0]}. {PROMO_PARTS[1]}<Icon name="right" size={16} stroke={2.6} />
      </button>
      <header className="a-top">
        <div className="a-top-in">
          <a className="brand" href="#/"><img src="./img/logo.png" alt="" /><span>WINNI</span></a>
          <nav className="a-links" aria-label="Разделы">
            {NAV.map(([l, id]) => <button key={id} onClick={() => scrollTo(id)}>{l}</button>)}
          </nav>
          <div className="row a-top-btns">
            {loggedIn ? <a className="a-pill a-pill-acc" href="#/home">В кабинет</a> : <>
              <button className="a-pill" onClick={() => onLogin(null)}>Войти</button>
              <button className="a-pill a-pill-acc" onClick={start}><span className="hide-xs">Попробовать бесплатно</span><span className="show-xs">Попробовать</span></button>
            </>}
            <MobileMenu items={NAV} />
          </div>
        </div>
      </header>

      <section className="a-wrap v1-hero">
        <div className="v1-hero-txt">
          <h1 className="a-h1">Профессиональный <span className="nw">AI-сервис</span> для&nbsp;риелторов</h1>
          <p className="a-lead">Улучшение фото объекта, конкурентный анализ, презентации объекта и контент для личного бренда.</p>
          <div className="a-cta">
            <button className="a-btn a-btn-acc" onClick={start}>Попробовать бесплатно</button>
            <button className="a-btn" onClick={() => scrollTo('video')}><Icon name="play" size={18} />Как работает WINNI</button>
          </div>
          <p className="a-note"><Icon name="check" size={18} stroke={3} />{START_OFFER}</p>
        </div>
        <TryBox onStart={start} />
      </section>

      <section className="a-wrap a-sec" id="video">
        <div className="a-frame">
          <div className="a-frame-head">
            <h2 className="a-h2">Как работает WINNI</h2>
            <span className="a-muted">Николай Винидиктов, основатель WINNI</span>
          </div>
          <HeroVideo />
          <div className="a-frame-offer">
            <div><b>{OFFER.title}</b><span>{OFFER.sub}</span></div>
            <button className="a-btn a-btn-acc" onClick={start}>Попробовать бесплатно</button>
          </div>
        </div>
      </section>

      <section className="a-wrap a-sec">
        <h2 className="a-h2">Что получает риелтор</h2>
        <div className="a-rail-wrap">
          <div className="a-rail" ref={rail}>
            {slides.map((s) => (
              <figure className="a-slide" key={s.cap}>
                <div className="a-slide-vis">{s.vis}</div>
                <figcaption><span>{s.cap}</span><button onClick={() => open(s.to)}>Попробовать бесплатно<Icon name="right" size={16} stroke={2.6} /></button></figcaption>
              </figure>
            ))}
          </div>
          <div className="a-rail-nav">
            <button onClick={() => move(-1)} aria-label="Назад"><Icon name="left" size={20} /></button>
            <button onClick={() => move(1)} aria-label="Вперёд"><Icon name="right" size={20} /></button>
          </div>
        </div>
      </section>

      <section className="a-wrap a-sec" id="can">
        <h2 className="a-h2">Возможности WINNI</h2>
        <div className="a-tools">
          <div className="a-promo">
            <span className="a-chip">До 31 декабря</span>
            <b>{PROMO_PARTS[0]}</b>
            <span>{PROMO_PARTS[1]}</span>
            <button className="a-btn a-btn-acc" onClick={() => { setYear(true); scrollTo('price') }}>Попробовать бесплатно</button>
          </div>
          {TOOLS.map((t) => (
            <button className="a-tool" key={t.to} onClick={() => open(t.to)}>
              <span className="a-tool-top"><span className="a-ico"><Icon name={t.icon} size={22} /></span><span className="a-badge">{t.badge}</span></span>
              <b>{nb(t.title)}</b>
              <span>{t.short}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="a-wrap a-sec"><Founder /></section>
      <section className="a-wrap a-sec" id="faq"><Faq /></section>
      <section className="a-wrap a-sec a-last" id="price"><Plans year={year} setYear={setYear} onStart={start} /></section>

      <footer className="a-foot">
        <div className="a-wrap a-foot-in">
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
