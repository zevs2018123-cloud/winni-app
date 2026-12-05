import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useStore, tokensWord, go } from './store.jsx'
import { Icon, Modal, useToast } from './ui.jsx'
import { SUPPORT_URL } from './data.js'

export const NAV = [
  { to: '/home', icon: 'home', label: 'Главная', tour: 'nav-home' },
  { to: '/services', icon: 'grid', label: 'Все функции', tour: 'nav-services' },
  { to: '/works', icon: 'folder', label: 'Мои работы', tour: 'nav-works' },
  { to: '/cabinet', icon: 'user', label: 'Кабинет', tour: 'nav-cabinet' }
]

function navOn(path, to) {
  if (to === '/home') return path === '/home' || path === '/'
  return path.startsWith(to)
}

export function Shell({ path, children, wide }) {
  const { state } = useStore()
  const [help, setHelp] = useState(false)
  return (
    <div className="app">
      <div className="layout">
        <aside className="sidebar" aria-label="Меню">
          <a className="brand" href="#/home"><img src="./img/logo.png" alt="" /><span>WINNI</span></a>
          <nav className="sidenav">
            {NAV.map((n) => (
              <a key={n.to} href={'#' + n.to} className={navOn(path, n.to) ? 'on' : ''} data-tour={n.tour} aria-current={navOn(path, n.to) ? 'page' : undefined}>
                <Icon name={n.icon} size={26} />{n.label}
              </a>
            ))}
            <a href="#/learn" className={path.startsWith('/learn') ? 'on' : ''} data-tour="nav-learn"><Icon name="lesson" size={26} />Видеоуроки</a>
          </nav>
          <div className="side-card" data-tour="side-balance">
            <span className="muted">Баланс</span>
            <b style={{ fontFamily: 'var(--font-h)', fontSize: '1.5rem' }}>{tokensWord(state.tokens)}</b>
            <span className="muted" style={{ fontSize: '.95rem' }}>Хватит на {Math.floor(state.tokens / 8)} фото</span>
            <a href="#/cabinet?tab=topup" style={{ color: 'var(--gold-ink)', fontWeight: 700 }}>Пополнить</a>
          </div>
          <button className="btn btn-gold" onClick={() => setHelp(true)} data-tour="help"><Icon name="help" />Помощь</button>
          <p className="muted" style={{ fontSize: '.9rem', marginTop: 'auto' }}>Ответит живой человек, обычно за 10 минут</p>
        </aside>
        <div>
          <header className="topbar">
            <a className="brand" href="#/home"><img src="./img/logo.png" alt="" /><span>WINNI</span></a>
            <button className="topbtn" onClick={() => setHelp(true)} data-tour="help"><Icon name="help" size={22} />Помощь</button>
          </header>
          <main className={'main' + (wide ? ' wide' : '')} id="main">{children}</main>
        </div>
      </div>
      <nav className="bottomnav" aria-label="Главное меню">
        {NAV.map((n) => (
          <a key={n.to} href={'#' + n.to} className={navOn(path, n.to) ? 'on' : ''} data-tour={n.tour} aria-current={navOn(path, n.to) ? 'page' : undefined}>
            <Icon name={n.icon} size={27} />{n.label}
          </a>
        ))}
      </nav>
      {help && <HelpModal onClose={() => setHelp(false)} />}
    </div>
  )
}

export function HelpModal({ onClose }) {
  const { dispatch } = useStore()
  return (
    <Modal title="Чем помочь?" onClose={onClose}>
      <div className="stack-s">
        <a className="task" href={SUPPORT_URL} target="_blank" rel="noreferrer" onClick={onClose}>
          <span className="ico" style={{ background: 'var(--gold-grad)', color: 'var(--on-gold)' }}><Icon name="chat" size={28} /></span>
          <span className="grow"><b>Написать живому человеку</b><span className="sub">В Telegram, обычно отвечаем за 10 минут</span></span>
        </a>
        <a className="task" href="#/learn" onClick={onClose}>
          <span className="ico"><Icon name="lesson" size={28} /></span>
          <span className="grow"><b>Посмотреть видеоуроки</b><span className="sub">По одной минуте на каждую функцию</span></span>
        </a>
        <button className="task" onClick={() => { onClose(); go('/home'); setTimeout(() => dispatch({ type: 'tour', value: 'run' }), 200) }}>
          <span className="ico"><Icon name="star" size={28} /></span>
          <span className="grow"><b>Показать, где что находится</b><span className="sub">Короткая экскурсия по сервису</span></span>
        </button>
      </div>
      <div className="faq stack-s" style={{ marginTop: '1.2rem' }}>
        <span className="group-title">Быстрые ответы</span>
        <details><summary>На что хватит моих токенов?</summary><p>Улучшить фото стоит 8 токенов, оценить цену 16, пост 3. На главной и в «Кабинете» мы всегда пишем, на сколько дел хватит баланса.</p></details>
        <details><summary>Не пришёл результат</summary><p>Откройте «Мои работы»: всё готовое сохраняется там. Если работы нет, а токены списались, напишите нам: вернём токены.</p></details>
        <details><summary>Как отменить подписку?</summary><p>«Кабинет» → «Отключить автопродление». Оплаченный период доработает до конца.</p></details>
      </div>
    </Modal>
  )
}

// ---------- Вход ----------
export function LoginModal({ onClose, reason }) {
  const { dispatch } = useStore()
  const [step, setStep] = useState('choose')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [err, setErr] = useState('')
  const finish = (method) => {
    dispatch({ type: 'login', name: name.trim() || 'Коллега', method })
    onClose?.(); go('/home')
  }
  return (
    <Modal title={step === 'name' ? 'Как к вам обращаться?' : 'Вход и регистрация'} onClose={onClose}>
      {step === 'choose' && (
        <div className="stack">
          {reason && <div className="card card-cream">{reason}</div>}
          <p className="big soft">Если вы здесь впервые, аккаунт создастся сам. Пароль не нужен.</p>
          <button className="btn btn-xl" style={{ background: '#1677B8', color: '#fff' }} onClick={() => setStep('tg')}>
            <Icon name="send" />Войти через Telegram
          </button>
          <p className="hint center">Подойдёт, если у вас есть Telegram. Работает и сайт, и бот.</p>
          <div className="row" style={{ gap: '1rem', color: 'var(--muted)' }}><span className="grow" style={{ height: 2, background: 'var(--line)' }} />или<span className="grow" style={{ height: 2, background: 'var(--line)' }} /></div>
          <form className="stack-s" onSubmit={(e) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) { setErr('Проверьте почту: похоже, в адресе ошибка'); return } setErr(''); setStep('code') }}>
            <div className="field">
              <label htmlFor="email">Войти по почте</label>
              <input id="email" className="input" type="email" inputMode="email" autoComplete="email" placeholder="name@mail.ru" value={email} onChange={(e) => setEmail(e.target.value)} />
              {err && <span className="error-text">{err}</span>}
            </div>
            <button className="btn btn-line btn-block" type="submit">Получить код на почту</button>
          </form>
        </div>
      )}
      {step === 'tg' && (
        <div className="stack">
          <p className="big">Сейчас откроется Telegram. Нажмите там кнопку <b>«Подтвердить вход»</b> и вернитесь сюда.</p>
          <div className="card stack-s">
            <b>Если Telegram на другом устройстве</b>
            <span className="soft">Откройте камеру телефона и наведите на QR-код. Код покажем здесь в рабочей версии.</span>
          </div>
          <div className="demo-note"><Icon name="info" size={20} />Демо-версия: вход подтверждается сразу.</div>
          <button className="btn btn-gold btn-xl" onClick={() => setStep('name')}>Я подтвердил вход</button>
          <button className="btn btn-ghost" onClick={() => setStep('choose')}>Назад</button>
        </div>
      )}
      {step === 'code' && (
        <form className="stack" onSubmit={(e) => { e.preventDefault(); if (code.replace(/\D/g, '').length < 4) { setErr('Введите код из письма'); return } setErr(''); setStep('name') }}>
          <p className="big">Отправили код на <b>{email}</b>. Письмо приходит за минуту. Проверьте и папку «Спам».</p>
          <div className="field">
            <label htmlFor="code">Код из письма</label>
            <input id="code" className="input input-xl" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" value={code} onChange={(e) => setCode(e.target.value)} style={{ letterSpacing: '.3em', textAlign: 'center' }} />
            {err && <span className="error-text">{err}</span>}
          </div>
          <div className="demo-note"><Icon name="info" size={20} />Демо-версия: подойдёт любой код из 4–6 цифр.</div>
          <button className="btn btn-gold btn-xl" type="submit">Войти</button>
          <button className="btn btn-ghost" type="button" onClick={() => setStep('choose')}>Изменить почту</button>
        </form>
      )}
      {step === 'name' && (
        <form className="stack" onSubmit={(e) => { e.preventDefault(); finish(email ? 'email' : 'telegram') }}>
          <div className="field">
            <label htmlFor="nm">Ваше имя</label>
            <input id="nm" className="input input-xl" autoComplete="given-name" placeholder="Например, Ирина" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
            <span className="hint">Имя появится в ваших презентациях. Его можно поменять потом.</span>
          </div>
          <button className="btn btn-gold btn-xl" type="submit">Продолжить</button>
        </form>
      )}
    </Modal>
  )
}

// ---------- Приветствие и экскурсия ----------
export function Welcome() {
  const { state, dispatch } = useStore()
  if (state.tour !== 'new') return null
  const skip = () => dispatch({ type: 'tour', value: 'done' })
  return (
    <Modal title={`Здравствуйте, ${state.user?.name || 'коллега'}!`} onClose={skip}>
      <div className="stack">
        <p className="big">Я WINNI, ваш помощник. Делаю рутину: фото, оценку цены, презентации и посты.</p>
        <div className="card card-cream row" style={{ alignItems: 'flex-start' }}>
          <Icon name="gift" size={30} style={{ flex: 'none', color: 'var(--gold-ink)' }} />
          <span className="big">Вам подарок: <b>3 улучшения фото</b> и <b>3 оценки цены</b>. Бесплатно.</span>
        </div>
        <p className="big">Показать за минуту, где что находится?</p>
        <button className="btn btn-gold btn-xl" onClick={() => dispatch({ type: 'tour', value: 'run' })}>Да, покажите</button>
        <a className="btn btn-line" href="#/learn?play=intro" onClick={() => dispatch({ type: 'tour', value: 'done' })}><Icon name="lesson" />Лучше посмотрю видео, 1 минута</a>
        <button className="btn btn-ghost" onClick={skip}>Пропустить, разберусь сам</button>
        <p className="hint center">Экскурсию можно пройти позже: кнопка «Помощь».</p>
      </div>
    </Modal>
  )
}

const STEPS = [
  { id: 'balance', title: 'Ваш баланс', text: 'Здесь видно, сколько токенов осталось и на сколько дел их хватит. Цену каждой функции видно до запуска.' },
  { id: 'tasks', title: 'Главные дела', text: 'Четыре самых частых задачи риелтора. Нажмите любую, и WINNI проведёт по шагам.' },
  { id: 'nav-services', title: 'Все функции', text: 'Здесь остальные функции: сторис, видео, реклама, помощники. С понятными названиями и ценой.' },
  { id: 'nav-works', title: 'Мои работы', text: 'Всё, что вы сделали, хранится здесь. Можно скачать снова или отправить клиенту.' },
  { id: 'nav-cabinet', title: 'Кабинет', text: 'Тариф, пополнение и настройки. Там же можно сделать текст ещё крупнее.' },
  { id: 'help', title: 'Помощь', text: 'Если что-то непонятно, нажмите сюда. Ответит живой человек. Здесь же видеоуроки.' }
]

function findTarget(id) {
  const all = Array.from(document.querySelectorAll(`[data-tour="${id}"]`))
  return all.find((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' })
}

export function Tour() {
  const { state, dispatch } = useStore()
  const [i, setI] = useState(0)
  const [rect, setRect] = useState(null)
  const [final, setFinal] = useState(false)
  const [cardH, setCardH] = useState(280)
  const cardRef = useRef(null)
  const running = state.tour === 'run'
  const step = STEPS[i]

  const measure = useCallback(() => {
    const el = step && findTarget(step.id)
    if (!el) { setRect(null); return }
    const r = el.getBoundingClientRect()
    setRect({ x: r.left - 8, y: r.top - 8, w: r.width + 16, h: r.height + 16, side: !!el.closest('.sidebar') })
  }, [step])

  useLayoutEffect(() => {
    if (!running || final) return
    const el = step && findTarget(step.id)
    if (!el) { if (i < STEPS.length - 1) setI(i + 1); else setFinal(true); return }
    const fixedBox = el.closest('.bottomnav, .sidebar, .topbar')
    if (!fixedBox) {
      const r = el.getBoundingClientRect()
      if (Math.abs(r.top - 96) > 40) window.scrollTo({ top: window.scrollY + r.top - 96, behavior: 'smooth' })
    }
    const t = setTimeout(measure, 420)
    window.addEventListener('resize', measure); window.addEventListener('scroll', measure, { passive: true })
    return () => { clearTimeout(t); window.removeEventListener('resize', measure); window.removeEventListener('scroll', measure) }
  }, [running, i, final, measure])

  useLayoutEffect(() => { if (cardRef.current) { const h = cardRef.current.offsetHeight; if (Math.abs(h - cardH) > 2) setCardH(h) } })
  useEffect(() => { if (running) { setI(0); setFinal(false) } }, [running])
  useEffect(() => { cardRef.current?.focus({ preventScroll: true }) }, [i, !!rect])
  useEffect(() => {
    if (!running) return
    const k = (e) => { if (e.key === 'Escape') dispatch({ type: 'tour', value: 'done' }) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [running])

  if (!running) return null
  const end = () => { setFinal(false); dispatch({ type: 'tour', value: 'done' }) }
  if (final) {
    return (
      <Modal title="Готово! С чего начнём?" onClose={end}>
        <div className="stack">
          <p className="big soft">Советую начать с фото: это бесплатно и занимает минуту.</p>
          <a className="btn btn-gold btn-xl" href="#/photo" onClick={end}><Icon name="camera" />Улучшить фото бесплатно</a>
          <a className="btn btn-line" href="#/price" onClick={end}><Icon name="chart" />Оценить цену бесплатно</a>
          <button className="btn btn-ghost" onClick={end}>Сам посмотрю</button>
        </div>
      </Modal>
    )
  }
  const vw = window.innerWidth, vh = window.innerHeight
  const cw = Math.min(vw * 0.92, 400)
  let top = 12, left = 12
  if (rect) {
    if (rect.side) {
      left = rect.x + rect.w + 16
      top = Math.min(Math.max(12, rect.y), vh - cardH - 12)
    } else {
      left = Math.min(Math.max(12, rect.x + rect.w / 2 - cw / 2), vw - cw - 12)
      if (vh - (rect.y + rect.h) - 14 >= cardH + 12) top = rect.y + rect.h + 14
      else if (rect.y - 14 >= cardH + 12) top = rect.y - 14 - cardH
      else top = vh - cardH - 12
    }
  }
  const next = () => (i < STEPS.length - 1 ? setI(i + 1) : setFinal(true))
  return (
    <>
      <div className="tour-block" onClick={(e) => e.stopPropagation()} />
      {rect && <div className="tour-hole" style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }} />}
      <div className="tour-card" ref={cardRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={step.title} style={{ top, left, width: cw, opacity: rect ? 1 : 0 }}>
        <div className="row-between">
          <span className="stepline">Подсказка {i + 1} из {STEPS.length}</span>
          <button className="btn-ghost" style={{ border: 0, background: 'none', fontWeight: 700, fontSize: '1rem', minHeight: '2.8rem' }} onClick={end}>Пропустить</button>
        </div>
        <h2>{step.title}</h2>
        <p className="big soft">{step.text}</p>
        <div className="tour-dots" aria-hidden="true">{STEPS.map((s, k) => <span key={s.id} className={k === i ? 'on' : ''} />)}</div>
        <div className="row">
          {i > 0 && <button className="btn btn-line" onClick={() => setI(i - 1)}>Назад</button>}
          <button className="btn btn-gold grow" onClick={next}>{i < STEPS.length - 1 ? 'Дальше' : 'Понятно'}</button>
        </div>
      </div>
    </>
  )
}
