import { useEffect, useState } from 'react'
import { Icon, BeforeAfter } from '../ui.jsx'
import { PLANS, LP_FAQ, BOT_URL, SUPPORT_URL, OFFER, START_OFFER, PROMO, HERO_VIDEO } from '../data.js'
import { fmt, go } from '../store.jsx'

// Названия и формулировки функций взяты с app.winnibot.ru/web

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

// ---------- Примеры результата в карточках ----------
function PhotoVis() {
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

function ReportVis() {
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

function PresVis() {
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

function PostVis() {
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

const MAIN = [
  { vis: <PhotoVis />, title: 'Улучшение фото объекта', to: '/photo', text: 'Умное улучшение тёмных и неудачных снимков или правки по вашему описанию. Режим «Антизнак» удаляет водяные знаки, исходное фото остаётся у вас.' },
  { vis: <ReportVis />, title: 'Конкурентный анализ', to: '/price', text: 'Укажите адрес и площадь квартиры или вставьте ссылку на объявление ЦИАН. Получите PDF для собственника и таблицу Excel для работы с объявлениями.' },
  { vis: <PresVis />, title: 'Презентация объекта', to: '/pres', text: 'PDF по ссылке на объявление с ЦИАН или Авито либо из ваших фото и сведений об объекте, даже если объявления ещё нет на площадках.' },
  { vis: <PostVis />, title: 'Пост для соцсетей', to: '/post', text: 'Посты для продвижения личного бренда. Если идей нет, WINNI напишет пост по актуальной новости мира недвижимости.' }
]

const PORTRAITS = { vis: <img className="v-cover" src="./img/photosession-card.webp" alt="Личная AI-фотосессия: ваши фото и готовые AI-фото" />, title: 'Личная AI-фотосессия', to: '/portraits', text: 'Загрузите от 1 до 5 своих фотографий, выберите готовый сценарий или напишите собственный запрос. WINNI создаст изображения для работы, соцсетей и личного бренда.' }

const MORE = [
  { icon: 'phone', title: 'AI-сторис', sub: 'Сторис объекта по описанию и фото или личные сторис по готовому посту', to: '/stories' },
  { icon: 'film', title: 'Видео-сторис объекта', sub: 'Ваш шаблон, фон и музыка, данные объекта и лучшие фото', to: '/video' },
  { icon: 'chat', title: 'AI-помощник: бизнес-тренер', sub: 'Разбор рабочих ситуаций, задачи и стратегия', to: '/coach' },
  { icon: 'heart', title: 'AI-помощник: ментор', sub: 'Поддержка, мотивация и уверенность в работе', to: '/mentor' }
]

const FACTS = [
  'Президент AREA',
  'Лучший агент бизнес-элитного рынка 2020 по версии Всероссийского жилищного конгресса',
  'В недвижимости с 2003 года',
  '№1 по количеству договоров на управление продажей объектов бизнес-элит класса в 2019–2021 годах'
]

function Card({ f, onOpen, wide }) {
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

function HeroVideo() {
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

export default function Landing({ onLogin, query, loggedIn }) {
  const [year, setYear] = useState(true)

  const start = () => (loggedIn ? go('/home') : onLogin(null))
  const open = (to) => (loggedIn ? go(to) : onLogin('Войдите, чтобы открыть функцию.'))

  useEffect(() => { if (query?.faq) setTimeout(() => scrollTo('faq'), 50) }, [])

  return (
    <div className="l-page">
      <button className="l-promo" onClick={() => { setYear(true); scrollTo('price') }}>
        <span><b>До 31 декабря.</b> {PROMO}</span>
        <Icon name="right" size={18} stroke={2.6} />
      </button>

      <header className="lp-top">
        <div className="lp-top-in">
          <a className="brand" href="#/"><img src="./img/logo.png" alt="" /><span>WINNI</span></a>
          <nav className="lp-links" aria-label="Разделы">
            <button onClick={() => scrollTo('can')}>Возможности</button>
            <button onClick={() => scrollTo('price')}>Подписки</button>
            <button onClick={() => scrollTo('faq')}>Вопросы</button>
          </nav>
          <div className="row l-top-btns">
            {loggedIn
              ? <a className="btn btn-gold l-top-cta" href="#/home">В кабинет</a>
              : <>
                <button className="l-login" onClick={() => onLogin(null)}>Войти</button>
                <button className="btn btn-gold l-top-cta" onClick={start}><span className="hide-xs">Попробовать бесплатно</span><span className="show-xs">Попробовать</span></button>
              </>}
          </div>
        </div>
      </header>

      <section className="l-wrap l-hero">
        <div className="l-hero-txt">
          <h1 className="lp-h1">Профессиональный AI-сервис для&nbsp;риелторов</h1>
          <p className="lp-lead">Улучшение фото объекта, конкурентный анализ, презентации объекта и контент для личного бренда.</p>
          <div className="l-hero-cta">
            <button className="btn btn-gold btn-xl" onClick={start}>Попробовать бесплатно</button>
            <button className="l-watch" onClick={() => scrollTo('video')}>
              <span className="l-play"><Icon name="play" size={18} /></span>
              <b>Как работает WINNI</b>
            </button>
          </div>
          <p className="l-offer"><Icon name="check" size={22} stroke={3} />{START_OFFER}</p>
        </div>
        <div className="l-hero-vis">
          <BeforeAfter before="./img/before.webp" after="./img/after.webp" hint={false} />
          <p className="l-caption">Пример обработки. Передвиньте разделитель.</p>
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

      <section className="l-wrap l-sec">
        <div className="l-founder">
          <div className="l-founder-img"><img src="./img/founder.webp" alt="Николай Винидиктов, основатель WINNI" /></div>
          <div className="l-founder-txt">
            <div className="l-founder-name"><b>Николай Винидиктов</b><span>основатель WINNI</span></div>
            <h2 className="l-h2">Создан профессионалами для&nbsp;профессионалов</h2>
            <ul className="l-facts">{FACTS.map((f) => <li key={f}>{f}</li>)}</ul>
            <p className="lp-lead">Его опыт и понимание рынка легли в основу WINNI.</p>
          </div>
        </div>
      </section>

      <section className="l-wrap l-sec" id="faq">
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
      </section>

      <section className="l-wrap l-sec l-sec-last" id="price">
        <div className="l-sec-head">
          <div className="l-sec-title">
            <h2 className="l-h2">Подписки WINNI</h2>
            <p className="lp-lead"><b className="gold-text">{OFFER.title}</b> на первый месяц Стандарт или Про. Все функции доступны на любом тарифе, тарифы отличаются пакетом токенов.</p>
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
              <button className={'btn btn-block ' + (p.best ? 'btn-gold' : 'btn-line')} onClick={start}>Попробовать бесплатно</button>
            </div>
          ))}
        </div>
        <div className="l-agency">
          <div><b>Для агентств недвижимости</b><span>Командная подписка: общий пакет токенов для сотрудников и админ-режим для руководителя. Условия по запросу.</span></div>
          <a className="btn btn-line" href={SUPPORT_URL} target="_blank" rel="noreferrer">Обсудить условия</a>
        </div>
      </section>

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
