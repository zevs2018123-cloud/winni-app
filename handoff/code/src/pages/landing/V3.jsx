import { useEffect, useState } from 'react'
import { Icon } from '../../ui.jsx'
import { BOT_URL, SUPPORT_URL, OFFER, START_OFFER, PROMO_PARTS } from '../../data.js'
import { nb, scrollTo, MAIN, PORTRAITS, MORE, ReportVis, PresVis, PostVis, HeroVideo, useLanding, Plans, Faq, Founder, usePhotoMode, ModeChips, PhotoSlider, PhoneVideo, lessonFor, useLessonModal, MobileMenu } from './common.jsx'

// Вариант 3 «Путь объекта». Приёмы: Aftershoot и Imagen (этапы работы), Saleswise (оценить, подготовить, продвинуть), Freed.
// Стиль «Тёплый».

const NAV = [['Возможности', 'can'], ['Видео', 'video'], ['Подписки', 'price'], ['Вопросы', 'faq']]
const STAGES = [
  { id: 'st-photo', step: 'Фото', items: [MAIN[0]] },
  { id: 'st-price', step: 'Цена', items: [MAIN[1]] },
  { id: 'st-pres', step: 'Показ', items: [MAIN[2]] },
  { id: 'st-promo', step: 'Продвижение', items: [MORE[0], MORE[1]] },
  { id: 'st-brand', step: 'Личный бренд', items: [MAIN[3], PORTRAITS, MORE[2], MORE[3]] }
]

function Doc({ doc, to, title, onLesson }) {
  return (
    <div className="v3-docs">
      <div className="b-sheet v3-sheet">{doc}</div>
      <PhoneVideo to={to} title={title} onOpen={onLesson} className="v3-phone" />
    </div>
  )
}

export default function V3({ onLogin, loggedIn }) {
  const { start, open } = useLanding(onLogin, loggedIn)
  const [year, setYear] = useState(true)
  const [cur, setCur] = useState(0)
  const { mode, setMode } = usePhotoMode()
  const [openLesson, lessonModal] = useLessonModal()

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const els = STAGES.map((s) => document.getElementById(s.id)).filter(Boolean)
    const io = new IntersectionObserver((list) => {
      list.forEach((e) => { if (e.isIntersecting) setCur(STAGES.findIndex((s) => s.id === e.target.id)) })
    }, { rootMargin: '-45% 0px -50% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const vis = [
    <div className="v3-photo" key="p"><PhotoSlider mode={mode} ratio="4 / 3" /><ModeChips mode={mode} setMode={setMode} className="b-modes" /></div>,
    <Doc key="r" doc={<ReportVis />} to="/price" title="Конкурентный анализ" onLesson={openLesson} />,
    <Doc key="s" doc={<PresVis />} to="/pres" title="Презентация объекта" onLesson={openLesson} />,
    <div className="v3-stories" key="st">
      <div className="v3-story"><img src="./img/after.webp" alt="" /><span>Заглушка: пример AI-сторис</span></div>
      <div className="v3-story"><img src="./img/smart-before.webp" alt="" /><span>Заглушка: пример видео-сторис</span></div>
    </div>,
    <div className="v3-brand" key="b">
      <img className="v3-brand-img" src="./img/photosession-card.webp" alt="Личная AI-фотосессия" />
      <Doc doc={<PostVis />} to="/post" title="Пост для соцсетей" onLesson={openLesson} />
    </div>
  ]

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

      <section className="b-hero v3-hero">
        <img className="b-hero-bg" src="./img/after.webp" alt="" />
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
        <ol className="v3-path" aria-label="Этапы работы с объектом">
          {STAGES.map((s, i) => (
            <li key={s.id}><button onClick={() => scrollTo(s.id)}><em>{i + 1}</em>{s.step}</button></li>
          ))}
        </ol>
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
        <div className="b-center-head">
          <h2 className="b-h2">Возможности WINNI</h2>
          <p className="b-muted">По этапам работы с объектом</p>
        </div>
        <div className="v3-grid">
          <nav className="v3-steps" aria-label="Этапы">
            {STAGES.map((s, i) => (
              <button key={s.id} className={i === cur ? 'on' : ''} onClick={() => scrollTo(s.id)}>
                <em>{i + 1}</em><span>{s.step}</span>
              </button>
            ))}
          </nav>
          <div className="v3-stages">
            {STAGES.map((s, i) => (
              <article className="v3-stage" id={s.id} key={s.id}>
                <div className="v3-stage-txt">
                  <span className="v3-num">Этап {i + 1}. {s.step}</span>
                  {s.items.map((f, k) => {
                    const l = f.text && lessonFor(f.to, f.title)
                    return f.text ? (
                      <div className="v3-fn" key={f.to}>
                        <h3>{nb(f.title)}</h3>
                        <p>{f.text}</p>
                        <div className="v3-fn-btns">
                          <button className={'b-btn b-btn-xl ' + (k === 0 ? 'b-btn-acc' : 'b-btn-ghost')} onClick={() => open(f.to)}>Попробовать бесплатно</button>
                          {l && <button className="b-btn b-btn-ghost b-btn-xl" onClick={() => openLesson(l)}><Icon name="play" size={16} />Смотреть</button>}
                        </div>
                      </div>
                    ) : (
                      <button className="v3-mini" key={f.to} onClick={() => open(f.to)}>
                        <Icon name={f.icon} size={20} />
                        <span><b>{nb(f.title)}</b><em>{f.sub}</em></span>
                        <Icon name="right" size={18} />
                      </button>
                    )
                  })}
                </div>
                <div className="v3-stage-vis">{vis[i]}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="b-wrap b-sec"><Founder /></section>
      <section className="b-wrap b-sec" id="faq"><Faq /></section>
      <section className="b-wrap b-sec b-last" id="price"><Plans year={year} setYear={setYear} onStart={start} /></section>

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
