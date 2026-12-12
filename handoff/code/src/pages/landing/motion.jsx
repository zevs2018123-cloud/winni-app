import { memo, useEffect, useRef, useState } from 'react'
import { Slides, STYLES } from '../../flows/PresFlow.jsx'
import { Icon } from '../../ui.jsx'

// Мини-анимации для блоков «Возможности» варианта 2.
// Время считается от момента, когда блок попал на экран. window.__moT (секунды) замораживает кадр для проверки.

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
const env = (t, a, b, c, d) => ss(a, b, t) * (1 - ss(c, d, t))
const fmt = (n) => Math.round(n).toLocaleString('ru-RU')
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function useLoopTime(period, ref, still) {
  const [t, setT] = useState(reduced() ? still : 0)
  useEffect(() => {
    if (reduced()) return
    let raf = 0, vis = false, acc = 0, last = performance.now()
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; last = performance.now() }, { threshold: 0.15 })
    if (ref.current) io.observe(ref.current)
    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      if (typeof window.__moT === 'number') { setT(window.__moT); return }
      if (!vis || document.hidden) { last = now; return }
      if (now - last < 33) return
      acc += now - last; last = now
      setT((acc / 1000) % period)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [period, ref])
  return t
}

// ---------- Презентация объекта: стили сменяют друг друга ----------
const PRES_DATA = {
  title: '2-комнатная квартира', address: 'Москва, Профсоюзная ул.', price: 14300000, area: 54, rooms: '2', floor: '7 из 12',
  text: 'Светлая квартира с продуманной планировкой. Кухня-гостиная, тихая спальня, рядом метро и парк.',
  photos: ['./img/flow/room-after.webp', './img/flow/kitchen-after.webp', './img/flow/facade-after.webp'],
  agent: 'Ирина Смирнова', phone: '+7 900 123-45-67'
}
const PRES_ORDER = ['mag', 'cine', 'acc', 'cls']
const Cover = memo(function Cover({ id }) { return <div className="mo-pres-page"><Slides d={PRES_DATA} styleId={id} /></div> })

export function PresMotion() {
  const ref = useRef(null)
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduced()) return
    let vis = false
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting }, { threshold: 0.15 })
    if (ref.current) io.observe(ref.current)
    const id = setInterval(() => { if (vis && !document.hidden) setI((x) => (x + 1) % PRES_ORDER.length) }, 2600)
    return () => { clearInterval(id); io.disconnect() }
  }, [])
  return (
    <div className="mo mo-pres" ref={ref} aria-label="Пример: презентация объекта в четырёх стилях">
      {PRES_ORDER.map((id, k) => {
        const pos = (k - i + PRES_ORDER.length) % PRES_ORDER.length
        return <div key={id} className={'mo-pres-card p' + pos}><Cover id={id} /></div>
      })}
      <div className="mo-pres-styles">
        {PRES_ORDER.map((id, k) => <span key={id} className={k === i ? 'on' : ''}>{STYLES[id].name}</span>)}
      </div>
    </div>
  )
}

// ---------- Личная AI-фотосессия: обычные фото → деловой портрет → сторис ----------
const PEOPLE = [
  { bad: ['./img/flow/man-bad-1.webp', './img/flow/man-bad-2.webp'], good: ['./img/flow/man-2.webp', './img/flow/man-3.webp'], views: 2480, likes: 186 },
  { bad: ['./img/flow/woman-bad-1.webp', './img/flow/woman-bad-2.webp'], good: ['./img/flow/woman-2.webp', './img/flow/woman-1.webp'], views: 3120, likes: 241 }
]
const PS = 11

export function PhotoMotion() {
  const ref = useRef(null)
  const T = useLoopTime(PS * 2, ref, 9.5)
  const p = PEOPLE[Math.floor(T / PS) % 2]
  const t = T % PS
  const inA = ss(0.2, 0.9, t)
  const scan = ss(1.4, 2.9, t)
  const toGood = ss(2.5, 3.5, t)
  const toStory = ss(4.4, 5.4, t)
  const stat = ss(5.8, 9.2, t)
  const out = 1 - ss(10.2, 10.9, t)
  const rot = [-7, 6]
  return (
    <div className="mo mo-ps" ref={ref} aria-label="Пример: личная AI-фотосессия и публикация в сторис" style={{ opacity: out }}>
      <div className="mo-ps-left">
        <span className="mo-tag" style={{ opacity: inA * (1 - toGood) }}>Ваши фото</span>
        <span className="mo-tag mo-tag-gold" style={{ opacity: toGood }}>AI-фото</span>
        {[0, 1].map((k) => (
          <div key={k} className={'mo-ps-card c' + k} style={{ opacity: inA, transform: `translateY(${(1 - inA) * 14}%) rotate(${rot[k] * (1 - toGood * 0.5)}deg)` }}>
            <img src={p.bad[k]} alt="" />
            <img className="mo-ps-ai" src={p.good[k]} alt="" style={{ clipPath: `inset(0 ${(1 - toGood) * 100}% 0 0)` }} />
            {k === 0 && toStory > 0 && <i className="mo-ps-sent" style={{ opacity: env(t, 4.4, 4.8, 5.6, 6.2) }}>В сторис</i>}
          </div>
        ))}
        {scan > 0 && scan < 1 && <i className="mo-ps-scan" style={{ left: `${4 + scan * 92}%` }} />}
      </div>
      <div className="mo-ps-phone" style={{ opacity: inA }}>
        <div className="mo-ps-story">
          <img src={p.good[0]} alt="" style={{ opacity: toStory, transform: `scale(${1.15 - toStory * 0.15})` }} />
          <div className="mo-ps-bars"><span><i style={{ width: `${stat * 100}%` }} /></span><span /><span /></div>
          <div className="mo-ps-head" style={{ opacity: toStory }}><span style={{ backgroundImage: `url(${p.good[0]})` }} />ваш профиль</div>
          {toStory < 0.05 && <div className="mo-ps-empty">Сторис</div>}
          <div className="mo-ps-stats" style={{ opacity: ss(5.6, 6.1, t) }}>
            <span><Icon name="eye" size={12} />{fmt(p.views * stat)}</span>
            <span className="mo-ps-like">♥ {fmt(p.likes * stat)}</span>
          </div>
          {[0, 1, 2, 3].map((k) => {
            const h = ss(6.2 + k * 0.7, 7.6 + k * 0.7, t)
            return h > 0 && h < 1 ? <b key={k} className="mo-ps-heart" style={{ right: `${12 + (k % 2) * 14}%`, bottom: `${18 + h * 46}%`, opacity: 1 - h }}>♥</b> : null
          })}
        </div>
      </div>
      <span className="mo-note">Цифры условные</span>
    </div>
  )
}

// ---------- Пост для соцсетей: голосовое → текст → публикация в Telegram ----------
const VOICE = 'Напиши пост: сегодня закрыл десятую сделку за месяц. Расскажи, как я к этому пришёл'
const POST = 'Десять сделок за месяц. Как я к этому пришёл\n\nГод назад я брал любой объект и тратил вечера на объявления. Сейчас работаю по трём правилам.\n\n1. Цену ставлю по конкурентному анализу с первого дня.\n2. Фото и описание готовлю так, будто продаю себе.\n3. Каждый показ заканчиваю понятным следующим шагом.\n\nИтог месяца: десять сделок и ни одного объекта, который висит.'
const PT = 15

export function PostMotion() {
  const ref = useRef(null)
  const t = useLoopTime(PT, ref, 12.5)
  const voiceIn = ss(0.2, 0.6, t)
  const play = ss(0.6, 2.6, t)
  const trans = ss(2.4, 2.9, t)
  const botIn = ss(3.1, 3.5, t)
  const typed = Math.floor(POST.length * ss(3.4, 8.2, t))
  const press = env(t, 8.7, 8.85, 9.0, 9.2)
  const toChan = ss(9.3, 10.0, t)
  const grow = ss(10.2, 13.6, t)
  const out = 1 - ss(14.3, 14.95, t)
  const bars = [4, 7, 5, 9, 6, 10, 8, 5, 9, 6, 4, 7, 9, 5, 8, 6, 4, 6, 8, 5]
  return (
    <div className="mo mo-post" ref={ref} aria-label="Пример: пост из голосового сообщения и публикация в Telegram" style={{ opacity: out }}>
      <div className="mo-post-chat" style={{ opacity: 1 - toChan, transform: `translateX(${-toChan * 8}%)` }}>
        <div className="mo-post-top"><span className="mo-post-ava">W</span><b>WINNI</b><em>бот</em></div>
        <div className="mo-msg mo-msg-me" style={{ opacity: voiceIn, transform: `translateY(${(1 - voiceIn) * 20}%)` }}>
          <span className="mo-play"><Icon name={play > 0 && play < 1 ? 'pause' : 'play'} size={12} /></span>
          <span className="mo-wave">{bars.map((h, k) => <i key={k} style={{ height: `${h * 8}%`, opacity: k / bars.length < play ? 1 : 0.4 }} />)}</span>
          <em>0:24</em>
        </div>
        <div className="mo-trans" style={{ opacity: trans }}>«{VOICE}»</div>
        <div className="mo-msg mo-msg-bot" style={{ opacity: botIn }}>
          <p>{POST.slice(0, typed)}{typed < POST.length && botIn > 0 && <i className="mo-caret" />}</p>
          <button tabIndex={-1} aria-hidden="true" className="mo-pub" style={{ opacity: ss(8.2, 8.6, t), transform: `scale(${1 - press * 0.06})` }}>Опубликовать в Telegram</button>
        </div>
      </div>
      <div className="mo-post-chan" style={{ opacity: toChan, transform: `translateX(${(1 - toChan) * 10}%)` }}>
        <div className="mo-post-top"><span className="mo-post-ava mo-post-ava-gold">Р</span><b>Ваш канал</b><em>подписчики</em></div>
        <div className="mo-chan-post">
          <p>{POST}</p>
          <div className="mo-chan-foot">
            <span className="mo-react">🔥 {fmt(64 * grow)}</span><span className="mo-react">👍 {fmt(38 * grow)}</span>
            <em><Icon name="eye" size={11} />{fmt(1860 * grow)}</em>
          </div>
        </div>
      </div>
      <span className="mo-note">Пример текста, цифры условные</span>
    </div>
  )
}
