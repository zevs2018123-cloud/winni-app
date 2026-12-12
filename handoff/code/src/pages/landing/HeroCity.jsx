import { useEffect, useRef } from 'react'

// Фоновая анимация первого экрана «От рынка к объекту».
// Ночной район в объёме. Объекты в продаже отмечаются точками, у вашего объекта расходится радиус поиска,
// к аналогам тянутся линии с ценами, камера приближается, и над домом поднимается план квартиры.
// Цикл 28 секунд, всё считается от времени t, поэтому любой кадр воспроизводим (window.__vdT = секунда цикла).

const L = 28
const BG = [11, 15, 23]
const GOLD = '226, 191, 120'
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
const env = (t, a, b, c, d) => ss(a, b, t) * (1 - ss(c, d, t))
const lerp = (a, b, k) => a + (b - a) * k
const backOut = (x) => { const c = 1.6, k = clamp(x) - 1; return 1 + (c + 1) * k * k * k + c * k * k }
const mix = (c, k) => `rgb(${(BG[0] + (c[0] - BG[0]) * k) | 0},${(BG[1] + (c[1] - BG[1]) * k) | 0},${(BG[2] + (c[2] - BG[2]) * k) | 0})`

function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296) }

function makeCity() {
  const r = rng(23)
  const B = 64, S = 18, N = 9
  const blocks = [], blds = []
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
    const x0 = i * (B + S) - B / 2, y0 = j * (B + S) - B / 2
    blocks.push([x0, y0, B])
    if (i === 0 && j === 0) { blds.push({ x: x0 + 7, y: y0 + 9, w: B - 14, d: B - 18, h: 44, main: true }); continue }
    const k = r()
    const lots = k < 0.28 ? [[0, 0, 1, 1]]
      : k < 0.64 ? (r() < 0.5 ? [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] : [[0, 0, 1, 0.5], [0, 0.5, 1, 0.5]])
        : [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]]
    for (const [u, v, w, h] of lots) {
      if (r() < 0.13) continue
      const p = 5 + r() * 3
      const tall = r() < 0.09
      blds.push({ x: x0 + u * B + p, y: y0 + v * B + p, w: w * B - 2 * p, d: h * B - 2 * p, h: tall ? 72 + r() * 64 : 10 + r() * 32 })
    }
  }
  for (const b of blds) { b.cx = b.x + b.w / 2; b.cy = b.y + b.d / 2; b.dist = Math.hypot(b.cx, b.cy) }
  const M = blds.find((b) => b.main)
  const prices = ['13,2 млн ₽', '14,3 млн ₽', '15,1 млн ₽', '13,8 млн ₽']
  const analogs = []
  for (let q = 0; q < 4; q++) {
    const c = blds.filter((b) => !b.main && b.h < 60 && b.dist > 105 && b.dist < 200 && Math.floor((Math.atan2(b.cy, b.cx) + Math.PI) / (Math.PI / 2)) % 4 === q)
    c.sort((a, b) => a.dist - b.dist)
    const b = c[Math.min(1, c.length - 1)]
    if (b) analogs.push(b)
  }
  analogs.sort((a, b) => a.dist - b.dist)
  analogs.forEach((b, i) => { b.analog = true; b.price = prices[i]; b.ti = 4.4 + 4.4 * (b.dist / 200); b.pin = 1.0 + i * 0.35 })
  const far = blds.filter((b) => !b.main && !b.analog && b.dist > 240 && b.dist < 420 && b.h < 70)
  const market = [far[3], far[Math.floor(far.length * 0.35)], far[Math.floor(far.length * 0.62)], far[far.length - 4]].filter(Boolean)
  market.forEach((b, i) => { b.market = true; b.pin = 0.5 + i * 0.4 })
  M.pin = 2.5
  return { blocks, blds, M, analogs, pins: [...market, ...analogs, M] }
}

// План квартиры в долях площади дома: стены, двери, окна, мебель
const PLAN = (() => {
  const seg = []
  const line = (a, b, c, d) => seg.push([[a, b], [c, d]])
  const arc = (cx, cy, r, a0, a1) => { const n = 8; for (let i = 0; i < n; i++) { const x = a0 + ((a1 - a0) * i) / n, y = a0 + ((a1 - a0) * (i + 1)) / n; seg.push([[cx + r * Math.cos(x), cy + r * Math.sin(x)], [cx + r * Math.cos(y), cy + r * Math.sin(y)]]) } }
  line(0, 0, 1, 0); line(1, 0, 1, 1); line(1, 1, 0, 1); line(0, 1, 0, 0)
  line(0.4, 0, 0.4, 0.38); line(0.4, 0.56, 0.4, 1)
  line(0.4, 0.56, 0.68, 0.56); line(0.68, 0, 0.68, 0.36); line(0.68, 0.52, 0.68, 1)
  line(0.54, 0.56, 0.54, 0.74); line(0.54, 0.88, 0.54, 1)
  arc(0.4, 0.38, 0.18, Math.PI / 2, Math.PI)
  arc(0.68, 0.36, 0.16, Math.PI / 2, 0)
  line(0.1, -0.025, 0.3, -0.025); line(0.47, -0.025, 0.62, -0.025); line(0.76, 1.025, 0.94, 1.025)
  line(0.06, 0.72, 0.3, 0.72); line(0.3, 0.72, 0.3, 0.88); line(0.3, 0.88, 0.06, 0.88)
  line(0.76, 0.12, 0.95, 0.12); line(0.95, 0.12, 0.95, 0.46); line(0.95, 0.46, 0.76, 0.46); line(0.76, 0.46, 0.76, 0.12)
  line(0.44, 0.06, 0.64, 0.06)
  const len = seg.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]))
  return { seg, len, total: len.reduce((s, x) => s + x, 0) }
})()
const ROOMS = [['Гостиная', 0.2, 0.5], ['Кухня 11 м²', 0.54, 0.27], ['Спальня', 0.84, 0.74]]

function camera(t, W, H, anchor, mobile) {
  const dive = env(t, 12.6, 15.8, 20.8, 24.2)
  const yaw = 0.7 + 0.3 * Math.sin((2 * Math.PI * t) / L) + 0.1 * dive
  const pitch = 0.6 + 0.2 * dive + 0.03 * Math.sin((4 * Math.PI * t) / L)
  const D = (mobile ? 560 : 820) * (1 - 0.46 * dive)
  const T = [0, 0, 6 + 22 * dive]
  const cp = Math.cos(pitch)
  const C = [T[0] + D * cp * Math.sin(yaw), T[1] - D * cp * Math.cos(yaw), T[2] + D * Math.sin(pitch)]
  const f = [T[0] - C[0], T[1] - C[1], T[2] - C[2]]
  const fl = Math.hypot(...f); f[0] /= fl; f[1] /= fl; f[2] /= fl
  const r = [f[1], -f[0], 0]; const rl = Math.hypot(r[0], r[1]); r[0] /= rl; r[1] /= rl
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
  const focal = mobile ? 1.45 * W * 0.82 : 1.0 * Math.min(H, W * 0.82)
  return { C, f, r, u, D, focal, ax: anchor.x, ay: anchor.y + (mobile ? 46 : 34) * dive, dive }
}

function proj(c, x, y, z) {
  const vx = x - c.C[0], vy = y - c.C[1], vz = z - c.C[2]
  const zc = vx * c.f[0] + vy * c.f[1] + vz * c.f[2]
  if (zc < 8) return null
  const xs = vx * c.r[0] + vy * c.r[1]
  const ys = vx * c.u[0] + vy * c.u[1] + vz * c.u[2]
  return [c.ax + (c.focal * xs) / zc, c.ay - (c.focal * ys) / zc, zc]
}

function plaque(ctx, x, y, text, a, main, small) {
  if (a <= 0.01) return
  ctx.font = (main ? '600 ' : '500 ') + (small ? '11px' : '12.5px') + ' "Golos Text", system-ui, sans-serif'
  const w = ctx.measureText(text).width + (small ? 14 : 20), h = small ? 22 : 26
  const px = x - w / 2, py = y - h - 8
  ctx.globalAlpha = a
  ctx.beginPath(); ctx.roundRect(px, py, w, h, 8)
  ctx.fillStyle = main ? '#E2BF78' : 'rgba(18, 24, 38, .94)'; ctx.fill()
  if (!main) { ctx.strokeStyle = `rgba(${GOLD}, .45)`; ctx.lineWidth = 1; ctx.stroke() }
  ctx.fillStyle = main ? '#0B0F17' : '#EEF1F6'
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center'
  ctx.fillText(text, x, py + h / 2 + 0.5)
  ctx.globalAlpha = 1
}

function draw(ctx, W, H, t, el, city, opt) {
  const { anchor, mobile, keep } = opt
  ctx.clearRect(0, 0, W, H)
  const cam = camera(t, W, H, anchor, mobile)
  const { M } = city
  const lift = env(t, 13.6, 15.8, 20.6, 22.8)
  const focusM = env(t, 2.8, 3.4, 23.4, 25.4)
  const near = cam.D * 0.55, far = cam.D * 2.3
  const fogK = (zc) => clamp((far - zc) / (far - near))
  const dim = 1 - 0.5 * lift
  const inKeep = (x, y) => keep && x > keep.l && x < keep.r && y > keep.t && y < keep.b

  // кварталы на земле
  ctx.lineWidth = 1
  for (const [x0, y0, B] of city.blocks) {
    const p = [proj(cam, x0, y0, 0), proj(cam, x0 + B, y0, 0), proj(cam, x0 + B, y0 + B, 0), proj(cam, x0, y0 + B, 0)]
    if (p.some((q) => !q)) continue
    const k = fogK(p[0][2])
    if (k < 0.03) continue
    ctx.strokeStyle = `rgba(196, 208, 230, ${0.07 * k * dim})`
    ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.closePath(); ctx.stroke()
  }

  // радиус поиска аналогов
  const ringK = ss(4.3, 8.8, t)
  const ringA = env(t, 4.2, 4.7, 12.3, 13.2)
  if (ringA > 0.01) {
    const R = 20 + 190 * ringK
    ctx.beginPath()
    let ok = true
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2
      const q = proj(cam, M.cx + R * Math.cos(a), M.cy + R * Math.sin(a), 0)
      if (!q) { ok = false; break }
      i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])
    }
    if (ok) {
      ctx.fillStyle = `rgba(${GOLD}, ${0.035 * ringA})`; ctx.fill()
      ctx.strokeStyle = `rgba(${GOLD}, ${(0.5 * (1 - ringK) + 0.2) * ringA})`; ctx.lineWidth = 1.4; ctx.stroke()
    }
  }

  // дома: от дальних к ближним
  const list = []
  for (const b of city.blds) {
    const c = proj(cam, b.cx, b.cy, 0)
    if (!c || c[0] < -260 || c[0] > W + 260 || c[1] < -400 || c[1] > H + 300) continue
    const k = fogK(c[2])
    if (k < 0.02 && !b.main) continue
    list.push([c[2], b, k])
  }
  list.sort((a, b) => b[0] - a[0])
  for (const [, b, k] of list) {
    const grow = ss(0, 1, (el - b.dist / 650) / 0.9)
    const h = Math.max(0.5, b.h * grow)
    const pts = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.d], [b.x, b.y + b.d]]
    const bot = pts.map(([x, y]) => proj(cam, x, y, 0))
    const top = pts.map(([x, y]) => proj(cam, x, y, h))
    if (bot.some((q) => !q) || top.some((q) => !q)) continue
    const hiA = b.analog ? env(t, b.ti, b.ti + 0.3, 12.3, 13.2) : 0
    const isM = b.main
    const edgeA = isM ? 0.4 + 0.5 * focusM : (0.07 + 0.42 * Math.pow(k, 1.6)) * dim + 0.45 * hiA
    const shade = k * 0.95
    const normals = [[0, -1], [1, 0], [0, 1], [-1, 0]]
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      const mx = (pts[i][0] + pts[j][0]) / 2, my = (pts[i][1] + pts[j][1]) / 2
      if (normals[i][0] * (cam.C[0] - mx) + normals[i][1] * (cam.C[1] - my) <= 0) continue
      ctx.beginPath()
      ctx.moveTo(bot[i][0], bot[i][1]); ctx.lineTo(bot[j][0], bot[j][1]); ctx.lineTo(top[j][0], top[j][1]); ctx.lineTo(top[i][0], top[i][1]); ctx.closePath()
      ctx.fillStyle = mix(i % 2 ? [25, 33, 50] : [18, 25, 38], shade); ctx.fill()
      ctx.strokeStyle = `rgba(${GOLD}, ${edgeA * 0.8})`; ctx.lineWidth = 1; ctx.stroke()
      if (k > 0.35 && h > 9) {
        ctx.strokeStyle = `rgba(${GOLD}, ${edgeA * 0.32})`; ctx.beginPath()
        for (let z = 7; z < h - 2; z += 7) {
          const a = proj(cam, pts[i][0], pts[i][1], z), c = proj(cam, pts[j][0], pts[j][1], z)
          if (a && c) { ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]) }
        }
        ctx.stroke()
      }
    }
    ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(top[i][0], top[i][1]); ctx.closePath()
    ctx.fillStyle = mix([31, 41, 61], isM ? 1 : shade); ctx.fill()
    if (isM) { ctx.fillStyle = `rgba(${GOLD}, ${0.05 + 0.11 * focusM})`; ctx.fill() }
    ctx.strokeStyle = `rgba(${GOLD}, ${edgeA})`; ctx.lineWidth = isM ? 1.4 : 1; ctx.stroke()
  }

  // линии к аналогам
  const head = (b) => proj(cam, b.cx, b.cy, b.h + 24)
  const mh = head(M)
  for (const b of city.analogs) {
    const lp = ss(b.ti, b.ti + 0.7, t)
    const la = env(t, b.ti, b.ti + 0.2, 12.3, 13.2)
    const ah = head(b)
    if (!mh || !ah || la < 0.01) continue
    ctx.strokeStyle = `rgba(${GOLD}, ${0.6 * la})`; ctx.lineWidth = 1.2; ctx.setLineDash([5, 5])
    ctx.beginPath(); ctx.moveTo(mh[0], mh[1]); ctx.lineTo(lerp(mh[0], ah[0], lp), lerp(mh[1], ah[1], lp)); ctx.stroke(); ctx.setLineDash([])
  }

  // точки объектов
  const pinOut = (1 - ss(24.4, 26.4, t)) * (1 - lift)
  for (const b of city.pins) {
    const s = backOut((t - b.pin) / 0.6) * pinOut
    if (s <= 0.01) continue
    const base = proj(cam, b.cx, b.cy, b.h), hp = head(b)
    if (!base || !hp) continue
    const main = b.main
    const a = (b.market ? 0.55 : 0.85) * s * (main ? 1 : dim)
    ctx.strokeStyle = `rgba(${GOLD}, ${a * 0.8})`; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(base[0], base[1]); ctx.lineTo(lerp(base[0], hp[0], s), lerp(base[1], hp[1], s)); ctx.stroke()
    ctx.beginPath(); ctx.arc(hp[0], hp[1], (main ? 5.5 : 4) * s, 0, Math.PI * 2)
    if (main) {
      ctx.fillStyle = '#E2BF78'; ctx.fill()
      const ph = ((t - b.pin) % 1.8) / 1.8
      if (t > b.pin) { ctx.beginPath(); ctx.arc(hp[0], hp[1], 6 + 16 * ph, 0, Math.PI * 2); ctx.strokeStyle = `rgba(${GOLD}, ${0.5 * (1 - ph) * s})`; ctx.stroke() }
    } else { ctx.fillStyle = '#0B0F17'; ctx.fill(); ctx.strokeStyle = `rgba(${GOLD}, ${a})`; ctx.lineWidth = 1.5; ctx.stroke() }
  }

  // план квартиры над домом
  if (lift > 0.01) {
    const z = M.h + 6 + 50 * lift
    const PS = 1.75
    const P = (u, v) => proj(cam, M.cx + M.w * PS * (u - 0.5), M.cy + M.d * PS * (v - 0.5), z)
    ctx.strokeStyle = `rgba(${GOLD}, ${0.22 * lift})`; ctx.lineWidth = 1; ctx.setLineDash([3, 4])
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const a = proj(cam, M.x + M.w * u, M.y + M.d * v, M.h), b = P(u, v)
      if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke() }
    }
    ctx.setLineDash([])
    const c = [P(0, 0), P(1, 0), P(1, 1), P(0, 1)]
    if (c.every(Boolean)) {
      ctx.beginPath(); ctx.moveTo(c[0][0], c[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(c[i][0], c[i][1]); ctx.closePath()
      ctx.fillStyle = `rgba(11, 15, 23, ${0.82 * lift})`; ctx.fill()
    }
    let left = PLAN.total * ss(13.9, 16.6, t)
    ctx.strokeStyle = `rgba(${GOLD}, ${0.95 * lift})`; ctx.lineWidth = 1.6
    for (let i = 0; i < PLAN.seg.length && left > 0; i++) {
      const [a, b] = PLAN.seg[i]
      const k = Math.min(1, left / PLAN.len[i]); left -= PLAN.len[i]
      const p0 = P(a[0], a[1]), p1 = P(lerp(a[0], b[0], k), lerp(a[1], b[1], k))
      if (p0 && p1) { ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke() }
    }
    const dk = ss(16.3, 17.1, t) * lift
    const d0 = P(0, -0.16), d1 = P(lerp(0, 1, dk), -0.16)
    if (d0 && d1 && dk > 0.01) {
      ctx.strokeStyle = `rgba(${GOLD}, ${0.7 * lift})`; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(d0[0], d0[1]); ctx.lineTo(d1[0], d1[1]); ctx.stroke()
      for (const u of [0, dk]) { const a = P(u, -0.22), b = P(u, -0.1); if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke() } }
    }
    {
      const la = env(t, 16.7, 17.3, 20.3, 20.9) * (mobile ? 0 : 1)
      ctx.font = '500 11.5px "Golos Text", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      for (const [txt, u, v] of ROOMS) {
        const p = P(u, v); if (!p) continue
        ctx.fillStyle = `rgba(238, 241, 246, ${0.85 * la})`; ctx.fillText(txt, p[0], p[1])
      }
      const pa = env(t, 16.7, 17.3, 20.3, 20.9)
      const cs = [P(0, 0), P(1, 0), P(1, 1), P(0, 1)].filter(Boolean)
      if (cs.length === 4) {
        const top = Math.min(...cs.map((q) => q[1])), cx = cs.reduce((s2, q) => s2 + q[0], 0) / 4
        plaque(ctx, cx, Math.max(top - 4, mobile ? 30 : 40), 'Квартира 54 м²', pa * (inKeep(cx, top) ? 0.25 : 1), true, mobile)
      }
    }
  }

  // подписи
  for (const b of city.analogs) {
    const ah = head(b); if (!ah) continue
    const a = env(t, b.ti + 0.5, b.ti + 0.9, 12.3, 13.2)
    plaque(ctx, ah[0], ah[1], b.price, a * (inKeep(ah[0], ah[1]) ? 0.2 : 1), false, mobile)
  }
  if (mh) plaque(ctx, mh[0], mh[1], 'Ваш объект', env(t, 3.0, 3.5, 12.4, 13.4) * (inKeep(mh[0], mh[1]) ? 0.3 : 1), true, mobile)
}

export default function HeroCity({ keepRef }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    const wrap = cv.parentElement
    const ctx = cv.getContext('2d')
    const city = makeCity()
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, opt = { anchor: { x: 0, y: 0 }, mobile: false, keep: null }
    const t0 = performance.now()
    let raf = 0, visible = true, last = 0
    const render = (now) => {
      const el = (now - t0) / 1000
      const frozen = typeof window.__vdT === 'number'
      const t = frozen ? window.__vdT : reduce ? 10.5 : el % L
      draw(ctx, W, H, t, frozen || reduce ? 99 : el, city, opt)
    }
    const measure = () => {
      const r = wrap.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      W = r.width; H = r.height
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const mobile = W < 760
      let keep = null
      const box = keepRef?.current
      if (box) {
        const k = box.getBoundingClientRect()
        keep = { l: k.left - r.left - 16, r: k.right - r.left + 16, t: k.top - r.top - 16, b: k.bottom - r.top + 16 }
      }
      const k = keep || { l: 0, r: W * 0.5, t: 80, b: 480 }
      const anchor = mobile
        ? { x: W * 0.5, y: Math.max(110, k.t - 70) }
        : { x: clamp(k.r + 300, W * 0.64, W - 260), y: k.t + (k.b - k.t) * 0.6 }
      opt = { mobile, keep, anchor }
      render(performance.now())
    }
    const ro = new ResizeObserver(measure); ro.observe(wrap)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0 }); io.observe(cv)
    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      if (!visible || document.hidden || now - last < (opt.mobile ? 30 : 0)) return
      last = now; render(now)
    }
    if (!reduce) raf = requestAnimationFrame(frame)
    document.fonts?.ready.then(() => render(performance.now()))
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [keepRef])
  return <canvas ref={ref} className="vd-city" aria-hidden="true" />
}
