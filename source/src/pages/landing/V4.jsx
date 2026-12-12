import { useRef, useState } from 'react'
import { Icon, BeforeAfter } from '../../ui.jsx'
import { BOT_URL, SUPPORT_URL, OFFER, START_OFFER, PROMO } from '../../data.js'
import { scrollTo, MAIN, PORTRAITS, MORE, AGENCY, REVIEWS, ReviewCard, Card, HeroVideo, useLanding, Plans, Faq, Founder, MobileMenu } from './common.jsx'

// Вариант 4 «Риелтору и агентству». Приёмы: JoyWork (вход по аудитории), Freed и Imagen (доверие профессионалов), Spellbook.
// Стиль текущий, золотой.

const NAV = [['Возможности', 'can'], ['Отзывы', 'reviews'], ['Агентствам', 'agency'], ['Подписки', 'price'], ['Вопросы', 'faq']]

function AdminMock() {
  return (
    <div className="v4-admin" aria-label="Админ-режим командной подписки">
      <div className="v4-admin-head"><Icon name="team" size={20} /><b>Админ-режим</b><span>Командная подписка</span></div>
      {AGENCY.admin.map((t, i) => (
        <div className="v4-admin-row" key={t}>
          <span className="v4-admin-ico"><Icon name={['plus', 'chart', 'clock'][i]} size={18} /></span>
          <span>{t}</span>
        </div>
      ))}
    </div>
  )
}

export default function V4({ onLogin, loggedIn }) {
  const { start, open } = useLanding(onLogin, loggedIn)
  const [year, setYear] = useState(true)
  const [who, setWho] = useState('agent')
  const rail = useRef(null)
  const move = (d) => { const r = rail.current; if (r) r.scrollBy({ left: d * r.clientWidth * 0.7, behavior: 'smooth' }) }
  const agency = who === 'agency'

  return (
    <div className="l-page v4">
      <button className="l-promo" onClick={() => { setYear(true); scrollTo('price') }}>
        <span><b>До 31 декабря.</b> {PROMO}</span>
        <Icon name="right" size={18} stroke={2.6} />
      </button>

      <header className="lp-top">
        <div className="lp-top-in">
          <a className="brand" href="#/"><img src="./img/logo.png" alt="" /><span>WINNI</span></a>
          <nav className="lp-links" aria-label="Разделы">
            {NAV.map(([l, id]) => <button key={id} onClick={() => scrollTo(id)}>{l}</button>)}
          </nav>
          <div className="row l-top-btns">
            {loggedIn ? <a className="btn btn-gold l-top-cta" href="#/home">В кабинет</a> : <>
              <button className="l-login" onClick={() => onLogin(null)}>Войти</button>
              <button className="btn btn-gold l-top-cta" onClick={start}><span className="hide-xs">Попробовать бесплатно</span><span className="show-xs">Попробовать</span></button>
            </>}
            <MobileMenu items={NAV} className="v4-mm" />
          </div>
        </div>
      </header>

      <section className="l-wrap l-hero v4-hero">
        <div className="l-hero-txt">
          <div className="seg v4-who" role="tablist" aria-label="Для кого">
            <button role="tab" aria-selected={!agency} className={!agency ? 'on' : ''} onClick={() => setWho('agent')}>Риелтору</button>
            <button role="tab" aria-selected={agency} className={agency ? 'on' : ''} onClick={() => setWho('agency')}>Агентству</button>
          </div>
          {agency ? <>
            <h1 className="lp-h1">WINNI для агентств недвижимости</h1>
            <p className="lp-lead">{AGENCY.lead}</p>
            <div className="l-hero-cta">
              <a className="btn btn-gold btn-xl" href={SUPPORT_URL} target="_blank" rel="noreferrer">Обсудить условия</a>
              <button className="l-watch" onClick={() => scrollTo('agency')}>
                <span className="l-play"><Icon name="down" size={18} /></span>
                <b>Подробнее для агентств</b>
              </button>
            </div>
            <p className="l-offer"><Icon name="check" size={22} stroke={3} />Индивидуальные условия, объёмы и сопровождение под вашу команду</p>
          </> : <>
            <h1 className="lp-h1">Профессиональный <span className="nw">AI-сервис</span> для&nbsp;риелторов</h1>
            <p className="lp-lead">Улучшение фото объекта, конкурентный анализ, презентации объекта и контент для личного бренда.</p>
            <div className="l-hero-cta">
              <button className="btn btn-gold btn-xl" onClick={start}>Попробовать бесплатно</button>
              <button className="l-watch" onClick={() => scrollTo('video')}>
                <span className="l-play"><Icon name="play" size={18} /></span>
                <b>Как работает WINNI</b>
              </button>
            </div>
            <p className="l-offer"><Icon name="check" size={22} stroke={3} />{START_OFFER}</p>
          </>}
        </div>
        <div className="l-hero-vis" key={who}>
          {agency ? <AdminMock /> : <>
            <BeforeAfter before="./img/before.webp" after="./img/after.webp" hint={false} />
            <p className="l-caption">Пример обработки. Передвиньте разделитель.</p>
          </>}
        </div>
      </section>

      <section className="l-wrap l-sec l-sec-video" id="video">
        <div className="l-vid">
          <HeroVideo />
          <div className="l-vid-side">
            <h2 className="l-h2">Как работает WINNI</h2>
            <p className="lp-lead">Николай Винидиктов, основатель WINNI</p>
            <div className="l-offer-card">
              <div><b>{OFFER.title}</b><span>{OFFER.sub}</span></div>
              <button className="btn btn-gold btn-xl" onClick={start}>Попробовать бесплатно</button>
            </div>
          </div>
        </div>
      </section>

      <section className="l-wrap l-sec" id="can">
        <h2 className="l-h2">Возможности WINNI</h2>
        <div className="l-grid2">
          {MAIN.map((f) => <Card f={f} key={f.to} onOpen={open} />)}
        </div>
        <Card f={PORTRAITS} onOpen={open} wide />
        <div className="l-more">
          <h3>Ещё в WINNI</h3>
          <div className="l-more-list">
            {MORE.map((s) => (
              <a key={s.to} href={'#' + s.to} onClick={(e) => { e.preventDefault(); open(s.to) }}>
                <span className="l-ico"><Icon name={s.icon} size={24} /></span>
                <span className="grow"><b>{s.title}</b><em>{s.sub}</em></span>
                <Icon name="right" size={20} className="l-chev" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="l-wrap l-sec" id="reviews">
        <div className="v4-rv-head">
          <h2 className="l-h2">Отзывы клиентов WINNI</h2>
          <div className="v4-rv-nav">
            <button onClick={() => move(-1)} aria-label="Назад"><Icon name="left" size={20} /></button>
            <button onClick={() => move(1)} aria-label="Вперёд"><Icon name="right" size={20} /></button>
          </div>
        </div>
        <div className="v4-rv" ref={rail}>
          {REVIEWS.map((src, i) => <ReviewCard key={src} src={src} n={i + 1} />)}
        </div>
        <div className="v4-stats" aria-label="Цифры: нужны от команды WINNI">
          <div><b>—</b><span>риелторов пользуются WINNI</span><em>цифра от команды</em></div>
          <div><b>—</b><span>готовых работ в сервисе</span><em>цифра от команды</em></div>
          <div><b>—</b><span>агентств на командной подписке</span><em>цифра от команды</em></div>
        </div>
      </section>

      <section className="l-wrap l-sec" id="agency">
        <div className="v4-ag">
          <div className="v4-ag-main">
            <h2 className="l-h2">WINNI для агентств недвижимости</h2>
            <p className="lp-lead">{AGENCY.lead}</p>
            <div className="v4-ag-cols">
              <div>
                <h3>В админ-режиме можно</h3>
                <ul>{AGENCY.admin.map((t) => <li key={t}><Icon name="check" size={18} stroke={2.8} />{t}</li>)}</ul>
              </div>
              <div>
                <h3>Внедрение WINNI в агентство</h3>
                <ul>{AGENCY.integration.map((t) => <li key={t}><Icon name="check" size={18} stroke={2.8} />{t}</li>)}</ul>
              </div>
            </div>
          </div>
          <div className="v4-ag-card">
            <span className="badge badge-gold">Enterprise</span>
            <b>Для команд и агентств</b>
            <span>Индивидуальные условия, объёмы и сопровождение под вашу команду.</span>
            <a className="btn btn-gold btn-block" href={SUPPORT_URL} target="_blank" rel="noreferrer">Обсудить условия</a>
            <div className="v4-logos" aria-label="Логотипы агентств: нужны от команды WINNI">
              {[1, 2, 3, 4].map((n) => <span key={n}>Логотип агентства</span>)}
            </div>
          </div>
        </div>
      </section>

      <section className="l-wrap l-sec"><Founder /></section>
      <section className="l-wrap l-sec" id="faq"><Faq /></section>
      <section className="l-wrap l-sec l-sec-last" id="price"><Plans year={year} setYear={setYear} onStart={start} /></section>

      <footer className="footer">
        <div className="l-wrap l-foot">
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
