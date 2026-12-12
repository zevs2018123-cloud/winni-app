import { memo, useEffect, useRef, useState } from 'react'
import { Slides, STYLES } from '../../flows/PresFlow.jsx'
import { Icon } from '../../ui.jsx'
import { FnIcon } from './fnIcons.jsx'

// Мини-анимации для блоков «Возможности» варианта 2.
// Время считается от момента, когда блок попал на экран. window.__moT (секунды) замораживает кадр для проверки.

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
const env = (t, a, b, c, d) => ss(a, b, t) * (1 - ss(c, d, t))
const fmt = (n) => Math.round(n).toLocaleString('ru-RU')
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function useLoopTime(period, ref, still, play = true) {
  const [t, setT] = useState(reduced() || !play ? still : 0)
  useEffect(() => {
    if (reduced()) return
    if (!play) { setT(still); return }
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
  }, [period, ref, play])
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

export function PresMotion({ play = true }) {
  const ref = useRef(null)
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduced() || !play) return
    let vis = false
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting }, { threshold: 0.15 })
    if (ref.current) io.observe(ref.current)
    const id = setInterval(() => { if (vis && !document.hidden) setI((x) => (x + 1) % PRES_ORDER.length) }, 2600)
    return () => { clearInterval(id); io.disconnect() }
  }, [play])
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

export function PhotoMotion({ play = true }) {
  const ref = useRef(null)
  const T = useLoopTime(PS * 2, ref, 9.5, play)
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

export function PostMotion({ play: on = true }) {
  const ref = useRef(null)
  const t = useLoopTime(PT, ref, 12.5, on)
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

// ---------- Общее для карт: камера и подложка ----------
// Камера двигает координаты карты (0–100 %): масштаб S вокруг точки (cx, cy) и сдвиг TX/TY
const cam = (x, y, c) => [c.cx + (x - c.cx) * c.s + c.tx, c.cy + (y - c.cy) * c.s + c.ty]
const back = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.70158 * (k - 1) ** 3 + 1.70158 * (k - 1) ** 2)
const lerp = (a, b, k) => a + (b - a) * k

function MapBase({ c, roads, blocks, park, river, parkOn = 1 }) {
  const g = `translate(${c.cx + c.tx} ${c.cy + c.ty}) scale(${c.s}) translate(${-c.cx} ${-c.cy})`
  return (
    <svg className="mo-map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <g transform={g}>
        {blocks.map(([x, y, w, h], k) => <rect key={k} x={x} y={y} width={w} height={h} rx="1.2" className="mo-map-block" />)}
        {park && <rect x={park[0]} y={park[1]} width={park[2]} height={park[3]} rx="3" className="mo-map-park" style={{ opacity: parkOn }} />}
        {river && <path d={river} className="mo-map-river" vectorEffect="non-scaling-stroke" />}
        {roads.map((d, k) => <path key={k} d={d} className={'mo-map-road' + (k < 2 ? ' main' : '')} vectorEffect="non-scaling-stroke" />)}
      </g>
    </svg>
  )
}

function Pin({ at, s, hi = 0, gold, kind, label, labelOn = 1, side = 'up' }) {
  if (s <= 0) return null
  return (
    <div className={'mo-pin' + (gold ? ' gold' : '') + (kind ? ' ' + kind : '')} style={{ left: at[0] + '%', top: at[1] + '%' }}>
      {hi > 0 && <b className="mo-pin-ring" style={{ opacity: hi, transform: `translate(-50%, -50%) scale(${1 + hi * 1.1})` }} />}
      <i className="mo-pin-dot" style={{ transform: `translate(-50%, -50%) scale(${s})` }}>{kind === 'metro' ? 'М' : null}</i>
      {label && <span className={'mo-pin-lbl ' + side} style={{ opacity: Math.min(1, s) * labelOn }}>{label}</span>}
    </div>
  )
}

function Typed({ text, n, on }) {
  return <>{text.slice(0, n)}{on && n < text.length && <i className="mo-caret" />}</>
}

// ---------- Конкурентный анализ: адрес → похожие квартиры рядом → отчёт ----------
const PA = 13
const PA_ADDR = 'Москва, Профсоюзная ул., 54 м²'
const ANALOGS = [
  { x: 26, y: 30, price: '13,2 млн ₽', area: '55 м²', w: 0.874, tag: 'Дешевле всех', tone: 'g' },
  { x: 72, y: 24, price: '14,3 млн ₽', area: '56 м²', w: 0.947 },
  { x: 76, y: 76, price: '15,1 млн ₽', area: '57 м²', w: 1, tag: 'Дороже всех', tone: 'r' },
  { x: 30, y: 78, price: '13,8 млн ₽', area: '53 м²', w: 0.914, tag: 'Чаще смотрят', tone: 'b' }
]
const CA_MAP = {
  roads: ['M0 44 C30 40 62 50 100 45', 'M55 0 C52 30 60 64 54 100', 'M0 86 L40 60 L100 70', 'M18 0 L26 100', 'M0 18 L100 26', 'M78 0 L86 100'],
  blocks: [[4, 24, 10, 14], [30, 6, 18, 10], [62, 6, 12, 12], [30, 50, 18, 8], [62, 50, 12, 14], [88, 30, 10, 10], [4, 52, 10, 10], [30, 76, 8, 16], [62, 80, 14, 14], [90, 80, 8, 12]],
  river: 'M0 96 C20 92 34 99 52 95 S86 90 100 94'
}

export function PriceMotion({ play = true }) {
  const ref = useRef(null)
  const t = useLoopTime(PA, ref, 10.5, play)
  const typed = Math.floor(PA_ADDR.length * ss(0.4, 2.0, t))
  const press = env(t, 2.1, 2.25, 2.35, 2.55)
  const mapIn = ss(2.3, 3.0, t)
  const ring = ss(2.9, 4.1, t)
  const sheetIn = ss(5.1, 5.9, t)
  const pan = ss(4.6, 5.6, t)
  const tags = ss(8.3, 8.8, t)
  const out = 1 - ss(12.3, 12.95, t)
  // камера: медленный отъезд от объекта, пока ищутся аналоги
  const c = { cx: 50, cy: 52, s: lerp(1.22, 1, ss(2.3, 5, t)) * lerp(1, 0.8, pan), tx: -22 * pan, ty: 0 }
  const row = (k) => ss(5.8 + k * 0.55, 6.3 + k * 0.55, t)
  const hi = (k) => env(t, 5.8 + k * 0.55, 6.0 + k * 0.55, 6.6 + k * 0.55, 7.1 + k * 0.55)
  return (
    <div className="mo mo-ca" ref={ref} aria-label="Пример: конкурентный анализ по адресу и отчёт для собственника" style={{ opacity: out }}>
      <div className="mo-in">
        <span className="mo-in-ico"><FnIcon to="/price" size={16} /></span>
        <span className="mo-in-txt"><Typed text={PA_ADDR} n={typed} on={t < 2.3} /></span>
        <span className="mo-in-btn" style={{ transform: `scale(${1 - press * 0.08})`, filter: `brightness(${1 + press * 0.15})` }}>Сделать анализ</span>
      </div>
      <div className="mo-map" style={{ opacity: ss(0.1, 0.5, t) * (0.45 + mapIn * 0.55), transform: `scale(${0.97 + mapIn * 0.03})` }}>
        <MapBase c={c} {...CA_MAP} />
        <i className="mo-radius" style={{ left: cam(50, 52, c)[0] + '%', top: cam(50, 52, c)[1] + '%', opacity: ring * (1 - ss(5.2, 6, t) * 0.5), transform: `translate(-50%, -50%) scale(${ring * c.s})` }} />
        {ANALOGS.map((a, k) => <Pin key={k} at={cam(a.x, a.y, c)} s={back(clamp((t - 3.3 - k * 0.38) / 0.45))} hi={hi(k)} label={a.price} side={a.y > 52 ? 'down' : 'up'} />)}
        <Pin at={cam(50, 52, c)} s={back(clamp((t - 2.6) / 0.5))} gold label="Ваш объект" />
        <span className="mo-note">Цифры условные</span>
      </div>
      <div className="mo-sheet mo-ca-sheet" style={{ opacity: ss(5.1, 5.35, t), transform: `translateY(${(1 - sheetIn) * 14}%)` }}>
        <div className="mo-sheet-head"><span>Конкурентный анализ</span><span>пример</span></div>
        <b className="mo-sheet-title">2-комн. квартира, 54 м²</b>
        <div className="mo-ca-rows">
          {ANALOGS.map((a, k) => (
            <div key={k} className={'mo-ca-row' + (hi(k) > 0.5 ? ' on' : '')} style={{ opacity: row(k), transform: `translateX(${(1 - row(k)) * -8}%)` }}>
              <div className="mo-ca-line"><b>{a.price}</b><span>{a.area}</span>{a.tag && <em className={'t-' + a.tone} style={{ opacity: tags, transform: `scale(${0.8 + tags * 0.2})` }}>{a.tag}</em>}</div>
              <i className="mo-ca-bar"><i style={{ width: `${a.w * 100 * row(k)}%` }} /></i>
            </div>
          ))}
        </div>
        <div className="mo-files">
          <span style={{ opacity: ss(9.0, 9.5, t), transform: `translateY(${(1 - ss(9.0, 9.5, t)) * 40}%)` }}><b>PDF</b>Отчёт для собственника</span>
          <span style={{ opacity: ss(9.4, 9.9, t), transform: `translateY(${(1 - ss(9.4, 9.9, t)) * 40}%)` }}><b className="xls">XLS</b>Таблица для объявлений</span>
        </div>
      </div>
    </div>
  )
}

// ---------- Описание объекта: адрес → что рядом с домом → текст для объявления ----------
const PD = 14
const PD_TEXT = 'Кирпичный 12-этажный дом в 650 м от метро «Профсоюзная». Рядом две школы и три детских сада, супермаркет во дворе и парк в 400 м.'
const DESC_ROWS = [['Дом', 'Кирпичный, 12 этажей'], ['Метро', 'Профсоюзная, 650 м'], ['Школы и сады', '2 школы и 3 детских сада рядом'], ['Магазины и парки', 'Супермаркет во дворе, парк в 400 м']]
const DS = {
  house: [50, 50], metro: [74, 22], shop: [58, 61],
  schools: [[32, 22], [68, 76]], gardens: [[27, 54], [42, 80], [63, 32]], park: [14, 66, 20, 22],
  route: [[50, 50], [47, 41], [58, 39.6], [66, 38], [74, 22]]
}
const DESC_MAP = {
  roads: ['M0 40 C34 36 64 44 100 38', 'M44 0 C46 34 40 66 46 100', 'M0 74 L100 86', 'M72 0 L66 100', 'M0 12 L100 18', 'M18 0 L12 100'],
  blocks: [[22, 20, 14, 12], [52, 22, 10, 10], [76, 44, 16, 14], [52, 64, 10, 14], [22, 44, 14, 10], [76, 4, 14, 10], [2, 22, 8, 12], [50, 88, 14, 10], [80, 64, 14, 16]]
}
// Часть ломаной от начала до доли k (длина считается с учётом пропорций кадра 16:10)
function partial(pts, k) {
  const L = []; let tot = 0
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot((pts[i][0] - pts[i - 1][0]) * 1.6, pts[i][1] - pts[i - 1][1]); L.push(d); tot += d }
  let left = tot * k; const outp = [pts[0]]
  for (let i = 1; i < pts.length && left > 0; i++) {
    const f = Math.min(1, left / L[i - 1]); left -= L[i - 1]
    outp.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)])
  }
  return outp
}

export function DescMotion({ play = true }) {
  const ref = useRef(null)
  const t = useLoopTime(PD, ref, 12.8, play)
  const zoom = ss(0.5, 2.6, t)
  const pan = ss(6.2, 7.3, t)
  const c = { cx: 50, cy: 50, s: lerp(1.75, 1, zoom) * lerp(1, 0.8, pan), tx: -24 * pan, ty: 0 }
  const draw = ss(2.6, 3.7, t)
  const sheetIn = ss(6.4, 7.1, t)
  const labelsOff = 1 - ss(6.2, 6.8, t)
  const row = (k) => ss(7.2 + k * 0.5, 7.7 + k * 0.5, t)
  const hi = (k) => env(t, 7.2 + k * 0.5, 7.4 + k * 0.5, 8.0 + k * 0.5, 8.5 + k * 0.5)
  const pop = (a) => back(clamp((t - a) / 0.45))
  const typed = Math.floor(PD_TEXT.length * ss(9.6, 12.6, t))
  const out = 1 - ss(13.3, 13.95, t)
  const P = (p) => cam(p[0], p[1], c)
  const park = [DS.park[0] + DS.park[2] / 2, DS.park[1] + DS.park[3] / 2]
  return (
    <div className="mo mo-ds" ref={ref} aria-label="Пример: описание объекта по адресу" style={{ opacity: out }}>
      <div className="mo-dmap">
        <MapBase c={c} {...DESC_MAP} park={DS.park} parkOn={ss(5.1, 5.6, t)} />
        {draw > 0 && <svg className="mo-map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points={partial(DS.route, draw).map((q) => P(q).join(',')).join(' ')} className="mo-map-route" vectorEffect="non-scaling-stroke" /></svg>}
        <Pin at={P(DS.metro)} s={pop(3.4)} hi={hi(1)} kind="metro" label="Метро, 650 м" labelOn={labelsOff} />
        {DS.schools.map((p, k) => <Pin key={'s' + k} at={P(p)} s={pop(4.0 + k * 0.2)} hi={hi(2)} kind="school" label={k === 0 ? '2 школы' : null} labelOn={labelsOff} />)}
        {DS.gardens.map((p, k) => <Pin key={'g' + k} at={P(p)} s={pop(4.4 + k * 0.15)} hi={hi(2)} kind="garden" label={k === 0 ? '3 детских сада' : null} side="down" labelOn={labelsOff} />)}
        <Pin at={P(DS.shop)} s={pop(4.9)} hi={hi(3)} kind="shop" label="Супермаркет во дворе" side="down" labelOn={labelsOff} />
        <Pin at={P(park)} s={pop(5.3)} hi={hi(3)} kind="park" label="Парк, 400 м" side="down" labelOn={labelsOff} />
        <Pin at={P(DS.house)} s={pop(0.3)} hi={hi(0)} gold label={t < 2.2 ? 'Москва, Профсоюзная ул.' : 'Кирпичный, 12 этажей'} labelOn={t < 1.9 ? 1 : t < 2.2 ? 1 - ss(1.9, 2.05, t) : ss(2.05, 2.3, t) * labelsOff} />
        <span className="mo-note">Данные условные</span>
      </div>
      <div className="mo-sheet mo-ds-sheet" style={{ opacity: ss(6.4, 6.65, t), transform: `translateX(${(1 - sheetIn) * 16}%)` }}>
        <div className="mo-sheet-head"><span>Описание объекта</span><span>пример</span></div>
        <b className="mo-sheet-title">Москва, Профсоюзная ул.</b>
        <div className="mo-ds-rows">
          {DESC_ROWS.map(([k, v], i) => (
            <div key={k} className={hi(i) > 0.5 ? 'on' : ''} style={{ opacity: row(i), transform: `translateX(${(1 - row(i)) * -8}%)` }}><span>{k}</span><b>{v}</b></div>
          ))}
        </div>
        <div className="mo-ds-text" style={{ opacity: ss(9.2, 9.6, t) }}>
          <span>Текст для объявления</span>
          <p><Typed text={PD_TEXT} n={typed} on={t > 9.5} /></p>
        </div>
      </div>
    </div>
  )
}
