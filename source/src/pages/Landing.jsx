import { useEffect, useState } from 'react'
import { Icon, BeforeAfter, useCountdown } from '../ui.jsx'
import { PLANS, FAQ, BOT_URL, SUPPORT_URL, LESSONS } from '../data.js'
import { fmt, go } from '../store.jsx'
import { VideoModal } from './Learn.jsx'

function MiniPhoto() {
  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 300, aspectRatio: '4/3', borderRadius: 16, overflow: 'hidden', display: 'flex' }}>
      <img src="./img/before.webp" alt="" style={{ width: '50%', objectFit: 'cover', objectPosition: 'left' }} />
      <img src="./img/after.webp" alt="" style={{ width: '50%', objectFit: 'cover', objectPosition: 'right' }} />
      <span style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 3, background: '#fff' }} />
      <span className="badge" style={{ position: 'absolute', left: 8, top: 8, background: 'rgba(10,12,17,.85)', color: '#fff', borderColor: 'transparent' }}>ДО</span>
      <span className="badge badge-gold" style={{ position: 'absolute', right: 8, top: 8 }}>ПОСЛЕ</span>
    </div>
  )
}
function MiniPrice() {
  return (
    <div className="card" style={{ width: '100%', maxWidth: 300, padding: '.9rem', display: 'flex', flexDirection: 'column', gap: '.6rem' }}>
      <b style={{ fontFamily: 'var(--font-h)' }}>Цена выше рынка на 6%</b>
      <div className="gauge" style={{ height: '3rem' }}>
        <span className="track" style={{ top: '1.6rem' }} />
        <span className="zone" style={{ left: '43%', width: '18%', top: '1.6rem' }} />
        <span className="mark" style={{ left: '86%' }}><b style={{ background: 'var(--orange)' }}>Ваша</b><i style={{ background: 'var(--orange)', height: '1.9rem' }} /></span>
      </div>
      <span className="pill" style={{ background: 'var(--green-bg)', color: 'var(--green-ink)' }}>Советуем: 13,9–14,3 млн</span>
    </div>
  )
}
function MiniPres() {
  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 300, aspectRatio: '297/210', borderRadius: 12, overflow: 'hidden', boxShadow: 'var(--shadow)', background: '#fff' }}>
      <img src="./img/after.webp" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <div style={{ position: 'absolute', left: 8, right: 8, bottom: 8, background: 'rgba(10,12,17,.85)', backdropFilter: 'blur(6px)', color: '#fff', borderRadius: 10, padding: '.5rem .7rem', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '.5rem', fontSize: '.85rem' }}>
        <b style={{ fontFamily: 'var(--font-h)' }}>Двушка, 54 м²</b>
        <span style={{ fontWeight: 800, color: 'var(--gold-ink)' }}>14,3 млн ₽</span>
      </div>
    </div>
  )
}
function MiniPost() {
  return (
    <div className="card" style={{ width: '100%', maxWidth: 300, padding: '.9rem', fontSize: '.9rem', display: 'flex', flexDirection: 'column', gap: '.4rem' }}>
      <b>Как подготовить квартиру к показу за один вечер</b>
      <span className="soft">За годы работы я помогла десяткам семей. Решают простые вещи: честная цена, хорошие фото…</span>
      <span className="pill" style={{ alignSelf: 'flex-start', fontSize: '.85rem' }}><Icon name="copy" size={16} />Скопировать</span>
    </div>
  )
}

const FEATURES = [
  { vis: <MiniPhoto />, title: 'Улучшить фото квартиры', text: 'Уберёт разбросанные вещи, выровняет свет, сотрёт водяные знаки. Обычные фото с телефона станут как у фотографа.', time: '1–2 минуты', to: '/photo' },
  { vis: <MiniPrice />, title: 'Узнать рыночную цену', text: 'Сравнит квартиру с похожими рядом и скажет словами: цена в рынке или нет. Отчёт для собственника в PDF.', time: 'до 10 минут', to: '/price' },
  { vis: <MiniPres />, title: 'Сделать презентацию', text: 'Вставьте ссылку на ЦИАН или Авито, и получите красивый PDF с фото, ценой и вашими контактами.', time: 'до 10 минут', to: '/pres' },
  { vis: <MiniPost />, title: 'Написать пост', text: 'Назовите тему голосом или текстом. WINNI напишет пост для соцсетей простым живым языком.', time: '1 минута', to: '/post' }
]

const MORE = ['Картинки для сторис', 'Видео из фото квартиры', 'Рекламная картинка', 'Мои деловые фото', 'Описание дома и района', 'Советчик по продажам', 'Поддержка в трудный день']

export default function Landing({ onLogin, query, loggedIn }) {
  const [year, setYear] = useState(true)
  const [video, setVideo] = useState(false)
  const cd = useCountdown()
  const start = () => (loggedIn ? go('/home') : onLogin(null))
  useEffect(() => { if (query?.faq) setTimeout(() => document.getElementById('faq')?.scrollIntoView(), 50) }, [])

  return (
    <div>
      {cd.ms > 0 && (
        <div style={{ background: 'linear-gradient(90deg, rgba(212,173,99,.22), rgba(212,173,99,.08))', borderBottom: '1px solid rgba(226,191,120,.25)' }}>
          <div className="lp-top-in" style={{ minHeight: 'auto', padding: '.55rem 1.1rem', justifyContent: 'center', gap: '.4rem 1rem', flexWrap: 'wrap', fontSize: '.95rem' }}>
            <span><b className="gold-text">Декабрь:</b> год по цене 8 месяцев и пакет токенов в подарок</span>
            <span className="muted" style={{ fontVariantNumeric: 'tabular-nums' }}>осталось {cd.text}</span>
          </div>
        </div>
      )}
      <header className="lp-top">
        <div className="lp-top-in">
          <a className="brand" href="#/"><img src="./img/logo.png" alt="" /><span>WINNI</span></a>
          <nav className="lp-links" aria-label="Разделы">
            <a href="#/about" onClick={(e) => { e.preventDefault(); document.getElementById('can').scrollIntoView() }}>Что умеет</a>
            <a href="#/about" onClick={(e) => { e.preventDefault(); document.getElementById('how').scrollIntoView() }}>Как работает</a>
            <a href="#/about" onClick={(e) => { e.preventDefault(); document.getElementById('price').scrollIntoView() }}>Цены</a>
            <a href="#/about" onClick={(e) => { e.preventDefault(); document.getElementById('faq').scrollIntoView() }}>Вопросы</a>
          </nav>
          <div className="row">
            {loggedIn
              ? <a className="btn btn-gold" href="#/home" style={{ minHeight: '2.9rem' }}>В мой кабинет</a>
              : <>
                <button className="topbtn" onClick={() => onLogin(null)}>Войти</button>
                <button className="btn btn-gold hide-xs" style={{ minHeight: '2.9rem', padding: '.4rem 1rem' }} onClick={start}>Попробовать</button>
              </>}
          </div>
        </div>
      </header>

      <section className="lp-sec lp-hero glow">
        <div className="stack-l">
          <span className="pill" style={{ alignSelf: 'flex-start', background: 'var(--cream)' }}><Icon name="home2" size={18} />Помощник для риелторов</span>
          <h1 className="lp-h1">Фото, оценка цены и презентации <span className="gold-text">за пару минут</span></h1>
          <p className="lp-lead">WINNI делает за риелтора рутину. Загрузите фото или введите адрес, остальное он сделает сам. Понятно с первого раза, даже если вы не дружите с техникой.</p>
          <div className="stack-s" style={{ maxWidth: 460 }}>
            <button className="btn btn-gold btn-xl" onClick={start}>Попробовать бесплатно</button>
            <button className="btn btn-line" onClick={() => setVideo(true)}><Icon name="lesson" />Посмотреть, как это работает</button>
          </div>
          <div className="row wrap" style={{ gap: '.6rem 1.3rem' }}>
            {['3 фото и 3 оценки бесплатно', 'Без карты', 'Работает на телефоне'].map((t) => (
              <span key={t} className="row" style={{ gap: '.4rem', fontWeight: 600 }}><Icon name="check" size={22} stroke={3} style={{ color: 'var(--green)' }} />{t}</span>
            ))}
          </div>
          <div className="row wrap" style={{ gap: '1rem 2rem', paddingTop: '1rem', borderTop: '1px solid var(--line)' }}>
            <div className="stat"><b className="gold-text">14 функций</b><span>в одном месте</span></div>
            <div className="stat"><b className="gold-text">Сайт и Telegram</b><span>один баланс</span></div>
            <div className="stat"><b className="gold-text">Цена до запуска</b><span>без сюрпризов</span></div>
          </div>
        </div>
        <div className="stack-s">
          <BeforeAfter before="./img/before.webp" after="./img/after.webp" />
          <p className="center muted">Это обычное фото, которое обработал WINNI</p>
        </div>
      </section>

      <section className="lp-sec" id="can" style={{ paddingTop: '1rem' }}>
        <div className="stack-s" style={{ marginBottom: '1.6rem' }}>
          <h2 style={{ fontSize: '2rem' }}>Что умеет WINNI</h2>
          <p className="lp-lead">Четыре главных дела риелтора. Каждое по шагам, с ценой до запуска.</p>
        </div>
        <div className="lp-grid two four-2">
          {FEATURES.map((f) => (
            <div className="feature" key={f.title}>
              <div className="vis">{f.vis}</div>
              <div className="txt">
                <div className="row-between wrap"><h3>{f.title}</h3><span className="pill"><Icon name="clock" size={18} />{f.time}</span></div>
                <p className="soft big">{f.text}</p>
                <button className="btn btn-line" style={{ marginTop: 'auto', alignSelf: 'flex-start' }} onClick={() => (loggedIn ? go(f.to) : onLogin(null))}>Попробовать</button>
              </div>
            </div>
          ))}
        </div>
        <div className="card" style={{ marginTop: '1rem' }}>
          <b className="big">И ещё функции:</b>
          <div className="row wrap" style={{ marginTop: '.7rem', gap: '.5rem' }}>{MORE.map((m) => <span className="pill" key={m}>{m}</span>)}</div>
        </div>
      </section>

      <section style={{ background: '#0D1016', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
        <div className="lp-sec" id="how">
          <h2 style={{ fontSize: '2rem', marginBottom: '1.6rem' }}>Как это работает</h2>
          <div className="lp-grid three">
            {[
              ['Войдите', 'Через Telegram или почту. Пароль придумывать не нужно.'],
              ['Выберите дело', 'Загрузите фото, вставьте ссылку или введите адрес. Подсказки на каждом шаге.'],
              ['Заберите готовое', 'Скачайте или отправьте клиенту в WhatsApp и Telegram. Всё сохраняется.']
            ].map(([t, d], k) => (
              <div key={t} className="row" style={{ alignItems: 'flex-start', gap: '1rem' }}>
                <span className="step-num">{k + 1}</span>
                <div className="stack-s"><h3>{t}</h3><p className="soft big">{d}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-sec">
        <div className="lp-hero" style={{ padding: 0 }}>
          <button onClick={() => setVideo(true)} aria-label="Смотреть видео: что умеет WINNI" style={{ position: 'relative', padding: 0, border: 0, borderRadius: 24, overflow: 'hidden', background: 'var(--dark)' }}>
            <img src="./img/poster.webp" alt="" style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', opacity: .9 }} />
            <span className="row" style={{ position: 'absolute', left: '1rem', bottom: '1rem', gap: '.7rem', background: 'rgba(23,22,26,.85)', color: '#fff', padding: '.5rem 1.1rem .5rem .5rem', borderRadius: 40, fontWeight: 700, fontSize: '1.05rem' }}>
              <span style={{ width: '3.4rem', height: '3.4rem', borderRadius: '50%', background: 'var(--gold-grad)', color: 'var(--on-gold)', display: 'grid', placeItems: 'center' }}><Icon name="play" size={26} /></span>Смотреть, 1 минута
            </span>
          </button>
          <div className="stack">
            <h2 style={{ fontSize: '2rem' }}>Посмотрите, как это выглядит</h2>
            <p className="lp-lead">Минута на экране телефона: где что находится и как получить первое готовое фото. С субтитрами, можно смотреть без звука.</p>
            <button className="btn btn-gold btn-xl" style={{ alignSelf: 'flex-start' }} onClick={() => setVideo(true)}><Icon name="play" />Смотреть, 1 минута</button>
            <p className="muted">После входа доступны уроки по каждой функции.</p>
          </div>
        </div>
      </section>

      <section style={{ background: 'radial-gradient(80% 120% at 0% 0%, rgba(212,173,99,.10), transparent 60%), #0D1016', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', color: '#fff' }}>
        <div className="lp-sec">
          <div className="lp-hero" style={{ padding: 0, alignItems: 'start' }}>
            <div className="stack">
              <div className="row" style={{ gap: '1rem' }}>
                <img src="./img/founder.webp" alt="Николай Винидиктов, основатель WINNI" style={{ width: '5.5rem', height: '5.5rem', borderRadius: '50%', objectFit: 'cover', objectPosition: 'top', border: '3px solid var(--gold)' }} />
                <div><b className="big">Николай Винидиктов</b><br /><span className="muted">основатель WINNI</span></div>
              </div>
              <h2 style={{ fontSize: '2rem' }}>Сделано риелтором для риелторов</h2>
              <p style={{ fontSize: '1.15rem', color: 'var(--soft)' }}>Основатель WINNI Николай Винидиктов работает в недвижимости с 2003 года. Президент AREA, лучший агент бизнес-элитного рынка 2020 по версии Всероссийского жилищного конгресса.</p>
              <p style={{ fontSize: '1.15rem', color: 'var(--soft)' }}>WINNI появился из его ежедневной работы: те же задачи, только быстрее и без лишней рутины.</p>
            </div>
            <div className="lp-grid two">
              {[
                ['bolt', 'Экономит часы', 'Оценка цены, которая раньше занимала полдня, готова за 10 минут.'],
                ['shield', 'Честная цена', 'Цену видно до запуска. Если не получилось, токены вернутся.'],
                ['phone', 'Там, где вам удобно', 'На сайте с телефона или компьютера и в Telegram.'],
                ['team', 'Для агентств', 'Командная подписка: один баланс на всех сотрудников.']
              ].map(([ic, t, d]) => (
                <div key={t} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
                  <Icon name={ic} size={30} style={{ color: 'var(--gold-ink)' }} />
                  <b className="big">{t}</b>
                  <span className="muted">{d}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="lp-sec" id="price">
        <div className="row-between wrap" style={{ marginBottom: '1.4rem', gap: '1rem' }}>
          <div className="stack-s">
            <h2 style={{ fontSize: '2rem' }}>Цены</h2>
            <p className="lp-lead">Начните бесплатно. Тариф нужен, когда войдёте во вкус.</p>
          </div>
          <div className="seg" role="group" aria-label="Период оплаты" style={{ minWidth: 300 }}>
            <button className={!year ? 'on' : ''} onClick={() => setYear(false)}>На месяц</button>
            <button className={year ? 'on' : ''} onClick={() => setYear(true)}>На год, −33%</button>
          </div>
        </div>
        <div className="lp-grid three">
          {PLANS.map((p) => (
            <div key={p.id} className="card stack" style={p.best ? { border: '3px solid var(--gold-ring)' } : null}>
              <div className="row-between"><h3 style={{ fontSize: '1.5rem' }}>{p.name}</h3>{p.best && <span className="badge">Советуем</span>}</div>
              <span className="muted">{p.who}</span>
              <div>
                <span style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: '2.1rem' }}>{fmt(year ? Math.round(p.year / 12) : p.month)} ₽</span>
                <span className="muted"> в месяц</span>
                {year && <p className="muted">{fmt(p.year)} ₽ за год, вместо {fmt(p.yearFull)} ₽</p>}
              </div>
              <p className="big">Хватит примерно на <b>{Math.floor(p.tokens / 8)} фото</b> или <b>{Math.floor(p.tokens / 16)} оценок цены</b> в месяц</p>
              <button className={'btn ' + (p.best ? 'btn-gold' : 'btn-soft')} style={{ marginTop: 'auto' }} onClick={start}>Начать бесплатно</button>
            </div>
          ))}
        </div>
        <div className="card row wrap" style={{ marginTop: '1rem', justifyContent: 'space-between' }}>
          <div className="stack-s"><b className="big">Для агентства недвижимости</b><span className="soft">Общий баланс на команду, админка, отчёты по сотрудникам. Условия обсуждаем лично.</span></div>
          <a className="btn btn-line" href={SUPPORT_URL} target="_blank" rel="noreferrer">Обсудить условия</a>
        </div>
      </section>

      <section style={{ background: '#0D1016', borderTop: '1px solid var(--line)' }}>
        <div className="lp-sec faq" id="faq" style={{ maxWidth: 860 }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '1.4rem' }}>Частые вопросы</h2>
          <div className="stack-s">
            {FAQ.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>
        </div>
      </section>

      <section style={{ background: 'radial-gradient(60% 100% at 50% 0%, rgba(212,173,99,.16), transparent 70%)', borderTop: '1px solid var(--line)' }}>
        <div className="lp-sec center stack" style={{ alignItems: 'center' }}>
          <h2 style={{ fontSize: '2rem' }}>Попробуйте на своём фото</h2>
          <p className="lp-lead">Первые 3 фото и 3 оценки цены бесплатно. Карта не нужна.</p>
          <button className="btn btn-gold btn-xl" onClick={start} style={{ minWidth: 300 }}>Попробовать бесплатно</button>
        </div>
      </section>

      <footer className="footer">
        <div className="lp-sec row-between wrap" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
          <a className="brand" href="#/"><img src="./img/logo.png" alt="" /><span>WINNI</span></a>
          <div className="row wrap" style={{ gap: '1.4rem' }}>
            <a href={BOT_URL} target="_blank" rel="noreferrer">Бот в Telegram</a>
            <a href={SUPPORT_URL} target="_blank" rel="noreferrer">Поддержка</a>
            <span>© WINNI, {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>

      {video && <VideoModal lesson={LESSONS[0]} onClose={() => setVideo(false)} />}
    </div>
  )
}
