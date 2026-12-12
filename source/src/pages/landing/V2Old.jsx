import { useState } from 'react'
import { Icon } from '../../ui.jsx'
import { BOT_URL, SUPPORT_URL, OFFER, START_OFFER, PROMO } from '../../data.js'
import { nb, scrollTo, MAIN, PORTRAITS, MORE, WHY, ReportVis, PresVis, PostVis, HeroVideo, useLanding, Plans, Faq, Founder, PHOTO_MODES, PhotoSlider, lessonFor, useLessonModal, MobileMenu } from './common.jsx'

// Вариант 2 «Командная строка». Приёмы: Saleswise (поле задачи и кнопки действий на первом экране), Heidi.
// Стиль «Строгий».

const NAV = [['Возможности', 'can'], ['Как работает', 'video'], ['Подписки', 'price'], ['Вопросы', 'faq']]
const CUSTOM = PHOTO_MODES.find((m) => m.id === 'custom')
const ACTIONS = [
  { id: 'price', icon: 'chart', label: 'Конкурентный анализ', to: '/price', ph: 'Адрес и площадь квартиры или ссылка на ЦИАН', hint: 'Этаж и свою цену можно не указывать', cta: 'Сделать анализ', files: ['PDF для собственника', 'Таблица Excel'], out: <ReportVis /> },
  { id: 'pres', icon: 'slides', label: 'Презентация объекта', to: '/pres', ph: 'Ссылка на объявление ЦИАН или Авито', hint: 'WINNI соберёт фотографии и подготовит текст', cta: 'Собрать презентацию', files: ['PDF для клиента'], out: <PresVis /> },
  { id: 'photo', icon: 'camera', label: 'Улучшение фото', to: '/photo', ph: 'Что поправить на фото', hint: 'Умное улучшение, режим «Антизнак» или свой запрос', cta: 'Улучшить фото', files: ['Исходное фото остаётся у вас'], out: <PhotoSlider mode={CUSTOM} ratio="16 / 11" />, attach: true },
  { id: 'post', icon: 'pen', label: 'Пост для соцсетей', to: '/post', ph: 'Идея поста или ссылка на статью', hint: 'Можно голосовым сообщением или выбрать случайный пост', cta: 'Написать пост', files: ['Готовый текст поста'], out: <PostVis /> }
]

export default function V2Old({ onLogin, loggedIn }) {
  const { start, open } = useLanding(onLogin, loggedIn)
  const [year, setYear] = useState(true)
  const [act, setAct] = useState(0)
  const [text, setText] = useState('')
  const [openLesson, lessonModal] = useLessonModal()
  const a = ACTIONS[act]
  const rows = [...MAIN, PORTRAITS]
  const submit = (e) => { e.preventDefault(); open(a.to) }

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

      <section className="c-wrap v2-hero">
        <h1 className="c-h1">Профессиональный <span className="nw">AI-сервис</span> для&nbsp;риелторов</h1>
        <p className="c-lead">Улучшение фото объекта, конкурентный анализ, презентации объекта и контент для личного бренда.</p>
        <div className="c-cta v2-cta">
          <button className="c-btn c-btn-solid c-btn-xl" onClick={start}>Попробовать бесплатно</button>
          <button className="c-btn c-btn-line c-btn-xl" onClick={() => scrollTo('video')}><Icon name="play" size={16} />Как работает WINNI</button>
        </div>
        <p className="c-note">{START_OFFER}</p>
      </section>

      <section className="c-wrap">
        <div className="v2-bench">
          <div className="v2-acts" role="tablist" aria-label="Что сделать">
            {ACTIONS.map((x, i) => (
              <button key={x.id} role="tab" aria-selected={i === act} className={i === act ? 'on' : ''} onClick={() => { setAct(i); setText('') }}>
                <Icon name={x.icon} size={16} />{x.label}
              </button>
            ))}
          </div>
          <form className="v2-box" onSubmit={submit}>
            {a.attach && <button type="button" className="v2-attach" onClick={() => open(a.to)} aria-label="Загрузить фото"><Icon name="plus" size={20} /></button>}
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={a.ph} aria-label={a.ph} />
            <button className="c-btn c-btn-solid" type="submit">{a.cta}<Icon name="right" size={16} stroke={2.4} /></button>
          </form>
          <p className="v2-hint">{a.hint}</p>
          <div className="v2-out" key={a.id}>
            <div className="v2-out-side">
              <span className="c-cap">Что вы получите</span>
              <b>{a.label}</b>
              <ul>{a.files.map((f) => <li key={f}><Icon name="check" size={16} stroke={2.6} />{f}</li>)}</ul>
              {lessonFor(a.to, a.label) && <button className="c-link c-link-mute" onClick={() => openLesson(lessonFor(a.to, a.label))}><Icon name="play" size={14} />Смотреть, как работает</button>}
            </div>
            <div className={'v2-out-doc' + (a.id === 'post' ? ' c-doc-dark' : '') + (a.id === 'photo' ? ' v2-out-photo' : '')}>{a.out}</div>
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

      <section className="c-wrap c-sec">
        <h2 className="c-h2">Почему выбирают WINNI</h2>
        <div className="v2-why">
          {WHY.map((w) => (
            <div key={w.title}>
              <Icon name={w.icon} size={22} />
              <b>{w.title}</b>
              <p>{w.text}</p>
            </div>
          ))}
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

      <section className="c-wrap c-sec"><Founder /></section>
      <section className="c-wrap c-sec" id="faq"><Faq /></section>
      <section className="c-wrap c-sec c-last" id="price"><Plans year={year} setYear={setYear} onStart={start} /></section>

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
