import { useEffect, useState } from 'react'
import { Icon, BeforeAfter, useCountdown } from '../ui.jsx'
import { PLANS, FAQ, BOT_URL, SUPPORT_URL, LESSONS, SERVICES, OFFER, PROMO } from '../data.js'
import { fmt, go } from '../store.jsx'
import { VideoModal } from './Learn.jsx'

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

// ---------- Примеры результата в карточках ----------
function PhotoVis() {
  return (
    <div className="v-photo">
      <img src="./img/after.webp" alt="Фото квартиры после WINNI" />
      <span className="v-tag r">ПОСЛЕ WINNI</span>
      <div className="v-checks" aria-hidden="true">
        {['Убрал вещи и беспорядок', 'Выровнял свет и цвет', 'Стёр водяные знаки'].map((t) => <span key={t}><Icon name="check" size={16} stroke={3} />{t}</span>)}
      </div>
    </div>
  )
}

function ReportVis() {
  const plaques = [
    ['Самая низкая цена', '13,2 млн ₽'],
    ['Самая высокая цена', '15,1 млн ₽'],
    ['Дешевле всего за м²', '241 тыс ₽'],
    ['Больше всего просмотров', '1 240']
  ]
  return (
    <div className="v-sheet v-report" aria-hidden="true">
      <div className="v-row"><span className="v-cap">Анализ конкурентов</span><span className="v-cap">12 объявлений рядом</span></div>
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
        <span className="v-cap">Продажа</span>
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
  return (
    <div className="v-post" aria-hidden="true">
      <div className="v-post-head"><span>И</span><div><b>Ирина · Недвижимость</b><em>пост готов</em></div></div>
      <b className="v-post-title">Как подготовить квартиру к показу за один вечер</b>
      <p>Покупатель решает в первые минуты. Уберите лишнее с кухни, откройте шторы, включите весь свет. Это бесплатно и заметно поднимает интерес к квартире.</p>
      <span className="v-chip"><Icon name="copy" size={15} />Скопировать</span>
    </div>
  )
}

const MAIN = [
  { vis: <PhotoVis />, title: 'Улучшить фото квартиры', time: '1–2 минуты', to: '/photo', text: 'Загрузите обычные фото с телефона. WINNI сделает их как у фотографа, готовыми для ЦИАН, Авито и презентации.' },
  { vis: <ReportVis />, title: 'Анализ цены по адресу', time: 'до 10 минут', to: '/price', text: 'Найдёт похожие объявления рядом и покажет самую высокую и низкую цену, цену за м² и просмотры. Отчёт в PDF, Excel и Word.' },
  { vis: <PresVis />, title: 'Презентация по ссылке', time: 'до 10 минут', to: '/pres', text: 'Вставьте ссылку на объявление с ЦИАН или Авито. Получите PDF для покупателя с фото, ценой и вашими контактами.' },
  { vis: <PostVis />, title: 'Пост для соцсетей', time: '1 минута', to: '/post', text: 'Скажите тему голосом или напишите текстом. WINNI напишет пост простым живым языком.' }
]

const MORE = SERVICES.filter((s) => ['stories', 'video', 'ad', 'house', 'coach', 'mentor'].includes(s.id))

function Card({ f, onOpen, wide }) {
  return (
    <a className={'l-feat' + (wide ? ' l-wide' : '')} href={'#' + f.to} onClick={(e) => { e.preventDefault(); onOpen(f.to) }}>
      <div className="l-feat-vis">{f.vis}</div>
      <div className="l-feat-txt">
        <div className="l-feat-head"><h3>{f.title}</h3>{f.time && <span className="l-time"><Icon name="clock" size={17} />{f.time}</span>}</div>
        <p>{f.text}</p>
        <span className="l-go">Попробовать<Icon name="right" size={20} stroke={2.6} /></span>
      </div>
    </a>
  )
}

const PORTRAITS = { vis: <img className="v-cover" src="./img/photosession.webp" alt="Личная AI-фотосессия: ваши фото и готовые деловые портреты" />, title: 'Деловые портреты по вашим селфи', to: '/portraits', text: 'Пришлите несколько своих фото с телефона. WINNI сделает портреты для аватарки, сайта и рекламы. Без студии и фотографа.' }

export default function Landing({ onLogin, query, loggedIn }) {
  const [year, setYear] = useState(true)
  const [video, setVideo] = useState(false)
  const cd = useCountdown()
  const days = Math.floor(cd.ms / 864e5)
  const hours = Math.floor((cd.ms % 864e5) / 36e5)

  const start = () => (loggedIn ? go('/home') : onLogin(null))
  const open = (to) => (loggedIn ? go(to) : onLogin('Войдите, чтобы попробовать. Это займёт полминуты.'))
  const intro = LESSONS[0]

  useEffect(() => { if (query?.faq) setTimeout(() => scrollTo('faq'), 50) }, [])

  return (
    <div className="l-page">
      {cd.ms > 0 && (
        <button className="l-promo" onClick={() => { setYear(true); scrollTo('price') }}>
          <span><b>{PROMO.until}</b> {PROMO.title}</span>
          <span className="l-promo-time">осталось {days} дн {String(hours).padStart(2, '0')} ч<Icon name="right" size={18} stroke={2.6} /></span>
        </button>
      )}

      <header className="lp-top">
        <div className="lp-top-in">
          <a className="brand" href="#/"><img src="./img/logo.png" alt="" /><span>WINNI</span></a>
          <nav className="lp-links" aria-label="Разделы">
            <button onClick={() => scrollTo('can')}>Что умеет</button>
            <button onClick={() => scrollTo('price')}>Цены</button>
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
          <h1 className="lp-h1">Фото, анализ цены и презентации <span className="gold-text">за пару минут</span></h1>
          <p className="lp-lead">WINNI сделан для риелторов. Загрузите фото или введите адрес, остальное он сделает сам.</p>
          <div className="l-hero-cta">
            <button className="btn btn-gold btn-xl" onClick={start}>Попробовать бесплатно</button>
            <button className="l-watch" onClick={() => setVideo(true)}>
              <span className="l-play"><Icon name="play" size={20} /></span>
              <span><b>Как это выглядит</b><em>видео{intro.dur ? ', ' + intro.dur : ''}</em></span>
            </button>
          </div>
          <p className="l-offer"><Icon name="check" size={22} stroke={3} />{OFFER.main}. {OFFER.note}.</p>
        </div>
        <div className="l-hero-vis">
          <BeforeAfter before="./img/before.webp" after="./img/after.webp" hint={false} />
          <p className="l-caption"><Icon name="arrows" size={20} />Потяните белую линию, чтобы сравнить</p>
        </div>
      </section>

      <section className="l-wrap l-sec" id="can">
        <h2 className="l-h2">Что умеет WINNI</h2>
        <div className="l-grid2">
          {MAIN.map((f) => <Card f={f} key={f.to} onOpen={open} />)}
        </div>
        <Card f={PORTRAITS} onOpen={open} wide />
        <div className="l-more">
          <h3>Ещё в WINNI</h3>
          <div className="l-more-list">
            {MORE.map((s) => (
              <a key={s.id} href={'#' + s.route} onClick={(e) => { e.preventDefault(); open(s.route) }}>
                <span className="l-ico"><Icon name={s.icon} size={24} /></span>
                <span className="grow"><b>{s.title}</b><em>{s.sub}</em>{s.group === 'help' && <i className="l-free">Бесплатно</i>}</span>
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
            <div className="l-founder-name">
              <img src="./img/founder.webp" alt="" />
              <div><b>Николай Винидиктов</b><span>основатель WINNI</span></div>
            </div>
            <h2 className="l-h2">Сделано риелтором для риелторов</h2>
            <ul className="l-facts">
              <li>В недвижимости с 2003 года</li>
              <li>Президент AREA</li>
              <li>Лучший агент бизнес-элитного рынка 2020 по версии Всероссийского жилищного конгресса</li>
            </ul>
            <p className="lp-lead">WINNI вырос из его ежедневной работы: фото, цена, презентации и посты для клиентов. То, на что раньше уходили часы, теперь занимает минуты.</p>
          </div>
        </div>
      </section>

      <section className="l-wrap l-sec" id="price">
        <div className="l-sec-head">
          <div className="l-sec-title">
            <h2 className="l-h2">Цены</h2>
            <p className="lp-lead">Сначала бесплатно: {OFFER.main.replace(' бесплатно', '')}. Тариф понадобится, когда войдёте во вкус.</p>
          </div>
          <div className="seg l-seg" role="group" aria-label="Период оплаты">
            <button className={!year ? 'on' : ''} onClick={() => setYear(false)}>На месяц</button>
            <button className={year ? 'on' : ''} onClick={() => setYear(true)}>На год −33%</button>
          </div>
        </div>
        <div className="l-plans">
          {PLANS.map((p) => (
            <div key={p.id} className={'l-plan' + (p.best ? ' best' : '')}>
              <div className="row-between"><h3>{p.name}</h3>{p.best && <span className="badge badge-gold">Советуем</span>}</div>
              <span className="muted">{p.who}</span>
              <div className="l-price">
                <b>{fmt(year ? Math.round(p.year / 12) : p.month)} ₽</b><span> в месяц</span>
                <em>{year ? `${fmt(p.year)} ₽ за год вместо ${fmt(p.yearFull)} ₽` : 'оплата раз в месяц'}</em>
              </div>
              <p className="l-plan-fit">Хватит примерно на <b>{Math.floor(p.tokens / 8)} фото</b> или <b>{Math.floor(p.tokens / 16)} анализов цены</b> в месяц</p>
              <button className={'btn btn-block ' + (p.best ? 'btn-gold' : 'btn-line')} onClick={start}>Выбрать «{p.name}»</button>
            </div>
          ))}
        </div>
        <div className="l-agency">
          <div><b>Для агентства недвижимости</b><span>Общий баланс на команду, админка, отчёты по сотрудникам. Условия обсудим лично.</span></div>
          <a className="btn btn-line" href={SUPPORT_URL} target="_blank" rel="noreferrer">Обсудить условия</a>
        </div>
      </section>

      <section className="l-wrap l-sec" id="faq">
        <div className="l-faq">
          <div className="l-faq-side">
            <h2 className="l-h2">Частые вопросы</h2>
            <p className="lp-lead">Не нашли ответ? Напишите нам, отвечает живой человек.</p>
            <a className="btn btn-line" href={SUPPORT_URL} target="_blank" rel="noreferrer"><Icon name="send" size={20} />Написать в поддержку</a>
          </div>
          <div className="faq stack-s">
            {FAQ.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>
        </div>
      </section>

      <section className="l-wrap l-sec l-sec-last">
        <div className="l-final">
          <div>
            <h2 className="l-h2">Попробуйте на своём фото</h2>
            <p className="lp-lead">{OFFER.main}. {OFFER.note}.</p>
          </div>
          <button className="btn btn-gold btn-xl" onClick={start}>Попробовать бесплатно</button>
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

      {video && <VideoModal lesson={intro} onClose={() => setVideo(false)} />}
    </div>
  )
}
