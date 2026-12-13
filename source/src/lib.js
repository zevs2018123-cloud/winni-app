// Демо-движок. В рабочей версии эти функции заменяются вызовами API WINNI
// (например, POST /api/v1/photo/..., анализ конкурентов, презентации).

export const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src })
}

export function download(url, name) {
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove()
}
export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob); download(url, name); setTimeout(() => URL.revokeObjectURL(url), 4000)
}

// ---------- Улучшение фото (упрощённая обработка в браузере) ----------
export async function enhance(src, mode = 'smart', opt = {}) {
  const img = await loadImage(src)
  const max = 1800
  const s = Math.min(1, max / Math.max(img.width, img.height))
  const w = Math.round(img.width * s), h = Math.round(img.height * s)
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, w, h)
  const d = ctx.getImageData(0, 0, w, h); const px = d.data
  // уровни по каждому каналу
  const hist = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)]
  for (let i = 0; i < px.length; i += 4) { hist[0][px[i]]++; hist[1][px[i + 1]]++; hist[2][px[i + 2]]++ }
  const total = w * h
  const lo = [], hi = []
  for (let ch = 0; ch < 3; ch++) {
    let acc = 0, l = 0, hgh = 255
    for (let v = 0; v < 256; v++) { acc += hist[ch][v]; if (acc > total * 0.008) { l = v; break } }
    acc = 0
    for (let v = 255; v >= 0; v--) { acc += hist[ch][v]; if (acc > total * 0.008) { hgh = v; break } }
    lo[ch] = l; hi[ch] = Math.max(l + 40, hgh)
  }
  const lut = [0, 1, 2].map((ch) => {
    const t = new Uint8ClampedArray(256)
    for (let v = 0; v < 256; v++) {
      let x = (v - lo[ch]) / (hi[ch] - lo[ch]); x = Math.min(1, Math.max(0, x))
      x = Math.pow(x, 0.9) // осветлить средние тона
      const st = x * 255
      t[v] = v + (st - v) * 0.8
    }
    return t
  })
  const sat = 1.14
  const skyTop = h * 0.6
  const skyA = opt.sky === 'sunset' ? [[244, 140, 80], [255, 214, 160]] : [[70, 140, 215], [190, 222, 246]]
  for (let i = 0, p = 0; i < px.length; i += 4, p++) {
    let r = lut[0][px[i]], g = lut[1][px[i + 1]], b = lut[2][px[i + 2]]
    const l = 0.299 * r + 0.587 * g + 0.114 * b
    r = l + (r - l) * sat; g = l + (g - l) * sat; b = l + (b - l) * sat
    r += 4; b -= 3 // чуть теплее
    if (mode === 'sky') {
      const y = Math.floor(p / w)
      if (y < skyTop) {
        const bright = (r + g + b) / 3, mx = Math.max(r, g, b), mn = Math.min(r, g, b)
        const isSky = (b >= r && bright > 120) || (bright > 195 && mx - mn < 40)
        if (isSky) {
          const k = y / skyTop, a = Math.min(1, (1 - k) * 1.1) * 0.75
          const tr = skyA[0][0] + (skyA[1][0] - skyA[0][0]) * k, tg = skyA[0][1] + (skyA[1][1] - skyA[0][1]) * k, tb = skyA[0][2] + (skyA[1][2] - skyA[0][2]) * k
          r = r * (1 - a) + tr * a; g = g * (1 - a) + tg * a; b = b * (1 - a) + tb * a
        }
      }
    }
    if (mode === 'lawn' && g > r * 1.04 && g > b * 1.08) { g = g * 1.12 + 6; r *= 0.9; b *= 0.88 }
    px[i] = r; px[i + 1] = g; px[i + 2] = b
  }
  ctx.putImageData(d, 0, 0)
  return c.toDataURL('image/jpeg', 0.9)
}

export async function thumbOf(src, size = 260) {
  const img = await loadImage(src)
  const s = size / Math.max(img.width, img.height)
  const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.7)
}

// ---------- Картинки: сторис и реклама ----------
function cover(ctx, img, x, y, w, h, zoom = 1) {
  const r = Math.max(w / img.width, h / img.height) * zoom
  const iw = img.width * r, ih = img.height * r
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih)
}
function lines(ctx, text, maxW) {
  const out = []
  String(text || '').split('\n').forEach((para) => {
    let cur = ''
    para.split(/\s+/).forEach((word) => {
      const t = cur ? cur + ' ' + word : word
      if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = word } else cur = t
    })
    if (cur) out.push(cur)
  })
  return out
}
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); ctx.closePath() }

export const THEMES = {
  dark: { name: 'Тёмная', bg: '#17161A', ink: '#FFFFFF', accent: '#E8B84A', sub: '#D9D5CC' },
  light: { name: 'Светлая', bg: '#FFFFFF', ink: '#1B1A17', accent: '#7A5710', sub: '#57524A' },
  gold: { name: 'Золотая', bg: '#E8B84A', ink: '#1B1A17', accent: '#17161A', sub: '#3E3A33' }
}

export async function storyCard(photo, { title, text, footer, theme = 'dark', index, count }) {
  const T = THEMES[theme]
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920
  const ctx = c.getContext('2d')
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, 1080, 1920)
  if (photo) { const img = await loadImage(photo); ctx.save(); roundRect(ctx, 60, 60, 960, 1180, 40); ctx.clip(); cover(ctx, img, 60, 60, 960, 1180); ctx.restore() }
  if (count > 1) {
    for (let i = 0; i < count; i++) { ctx.fillStyle = i === index ? T.accent : (theme === 'light' ? '#E4DDCF' : 'rgba(255,255,255,.35)'); roundRect(ctx, 60 + i * (960 / count), 24, 960 / count - 10, 10, 5); ctx.fill() }
  }
  ctx.fillStyle = T.accent; ctx.font = '800 78px Manrope, Inter, sans-serif'
  let y = 1350
  lines(ctx, title, 960).slice(0, 2).forEach((l) => { ctx.fillText(l, 60, y); y += 92 })
  ctx.fillStyle = T.ink; ctx.font = '500 50px Inter, sans-serif'; y += 18
  lines(ctx, text, 960).slice(0, 5).forEach((l) => { ctx.fillText(l, 60, y); y += 66 })
  if (footer) { ctx.fillStyle = T.sub; ctx.font = '600 42px Inter, sans-serif'; ctx.fillText(footer, 60, 1850) }
  return c.toDataURL('image/jpeg', 0.9)
}

export const AD_FORMATS = {
  post: { name: 'Квадрат · пост', w: 1080, h: 1080 },
  stories: { name: 'Вертикально · сторис', w: 1080, h: 1920 },
  wide: { name: 'Горизонтально · баннер', w: 1600, h: 900 }
}

export async function adImage(photo, { format = 'post', main, second, features, phone, agent, theme = 'dark' }) {
  const F = AD_FORMATS[format], T = THEMES[theme]
  const c = document.createElement('canvas'); c.width = F.w; c.height = F.h
  const ctx = c.getContext('2d')
  const img = photo ? await loadImage(photo) : null
  const pad = Math.round(F.w * 0.06)
  if (format === 'wide') {
    ctx.fillStyle = T.bg; ctx.fillRect(0, 0, F.w, F.h)
    if (img) { ctx.save(); ctx.beginPath(); ctx.rect(F.w * 0.48, 0, F.w * 0.52, F.h); ctx.clip(); cover(ctx, img, F.w * 0.48, 0, F.w * 0.52, F.h); ctx.restore() }
    textBlock(ctx, T, { x: pad, y: pad + 40, w: F.w * 0.48 - pad * 1.5, main, second, features, phone, agent, big: 78 })
  } else {
    if (img) cover(ctx, img, 0, 0, F.w, F.h); else { ctx.fillStyle = T.bg; ctx.fillRect(0, 0, F.w, F.h) }
    const panelH = format === 'stories' ? F.h * 0.46 : F.h * 0.5
    const g = ctx.createLinearGradient(0, F.h - panelH - 160, 0, F.h)
    const base = theme === 'light' ? '255,255,255' : theme === 'gold' ? '232,184,74' : '23,22,26'
    g.addColorStop(0, `rgba(${base},0)`); g.addColorStop(0.28, `rgba(${base},.92)`); g.addColorStop(1, `rgba(${base},1)`)
    ctx.fillStyle = g; ctx.fillRect(0, F.h - panelH - 160, F.w, panelH + 160)
    textBlock(ctx, T, { x: pad, y: F.h - panelH + 40, w: F.w - pad * 2, main, second, features, phone, agent, big: format === 'stories' ? 92 : 80 })
  }
  return c.toDataURL('image/jpeg', 0.9)
}
function textBlock(ctx, T, { x, y, w, main, second, features, phone, agent, big }) {
  ctx.fillStyle = T.ink; ctx.font = `800 ${big}px Manrope, Inter, sans-serif`
  lines(ctx, main, w).slice(0, 2).forEach((l) => { ctx.fillText(l, x, y); y += big * 1.12 })
  if (second) { ctx.fillStyle = T.accent; ctx.font = `700 ${Math.round(big * 0.56)}px Inter, sans-serif`; y += 6; ctx.fillText(second, x, y); y += big * 0.8 }
  const f = String(features || '').split(/[·,\n;]+/).map((s) => s.trim()).filter(Boolean).slice(0, 4)
  if (f.length) { ctx.fillStyle = T.sub; ctx.font = `500 ${Math.round(big * 0.44)}px Inter, sans-serif`; f.forEach((t) => { ctx.fillText('•  ' + t, x, y); y += big * 0.62 }) }
  if (phone || agent) {
    y += 20; ctx.fillStyle = T.accent; roundRect(ctx, x, y, Math.min(w, 760), big * 1.05, 24); ctx.fill()
    ctx.fillStyle = T.accent === '#E8B84A' ? '#1B1A17' : '#FFFFFF'; ctx.font = `700 ${Math.round(big * 0.48)}px Inter, sans-serif`
    ctx.fillText([agent, phone].filter(Boolean).join('  ·  '), x + 28, y + big * 0.68)
  }
}

// ---------- Видео из фото ----------
export function pickMime() {
  const list = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm']
  return (window.MediaRecorder && list.find((m) => MediaRecorder.isTypeSupported(m))) || ''
}
export async function slideshow(photos, { title, sub, cta, theme = 'dark', seconds = 2.6 }, onProgress) {
  const mime = pickMime()
  if (!mime) throw new Error('no-recorder')
  const T = THEMES[theme]
  const imgs = await Promise.all(photos.map(loadImage))
  const W = 720, H = 1280, fps = 30
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const ctx = c.getContext('2d')
  const stream = c.captureStream(fps)
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3_000_000 })
  const chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  const done = new Promise((r) => { rec.onstop = r })
  rec.start()
  const per = seconds * 1000, total = per * imgs.length + 1200
  const t0 = performance.now()
  await new Promise((resolve) => {
    const frame = () => {
      const t = performance.now() - t0
      const k = Math.min(imgs.length - 1, Math.floor(t / per)), local = (t - k * per) / per
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H)
      ctx.globalAlpha = 1; cover(ctx, imgs[k], 0, 0, W, H, 1.04 + local * 0.08)
      if (k + 1 < imgs.length && local > 0.82) { ctx.globalAlpha = (local - 0.82) / 0.18; cover(ctx, imgs[k + 1], 0, 0, W, H, 1.04); ctx.globalAlpha = 1 }
      const g = ctx.createLinearGradient(0, H * 0.55, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.85)')
      ctx.fillStyle = g; ctx.fillRect(0, H * 0.55, W, H * 0.45)
      const a = Math.min(1, t / 600); ctx.globalAlpha = a
      ctx.fillStyle = '#fff'; ctx.font = '800 56px Manrope, Inter, sans-serif'
      let y = H - 300; lines(ctx, title, W - 80).slice(0, 2).forEach((l) => { ctx.fillText(l, 40, y); y += 64 })
      ctx.fillStyle = T.accent === '#17161A' ? '#E8B84A' : T.accent; ctx.font = '700 40px Inter, sans-serif'; ctx.fillText(sub || '', 40, y + 10)
      if (cta) { ctx.fillStyle = '#E8B84A'; roundRect(ctx, 40, H - 130, W - 80, 82, 22); ctx.fill(); ctx.fillStyle = '#1B1A17'; ctx.font = '700 38px Inter, sans-serif'; ctx.fillText(cta, 70, H - 76) }
      ctx.globalAlpha = 1
      onProgress?.(Math.min(1, t / total))
      if (t < total) requestAnimationFrame(frame); else resolve()
    }
    requestAnimationFrame(frame)
  })
  rec.stop(); await done
  const blob = new Blob(chunks, { type: mime.split(';')[0] })
  return { url: URL.createObjectURL(blob), ext: mime.includes('mp4') ? 'mp4' : 'webm', blob }
}

// ---------- Оценка цены (демо-расчёт) ----------
function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 }
function rnd(seed) { let x = seed || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000 } }
const STREETS = ['ул. Лесная', 'ул. Садовая', 'пр. Мира', 'ул. Гагарина', 'ул. Советская', 'ул. Молодёжная', 'ул. Школьная', 'ул. Парковая', 'ул. Новая', 'ул. Речная']

export function basePerM2(city = '') {
  const c = city.toLowerCase()
  if (c.includes('моск')) return 265000
  if (c.includes('петербург') || c.includes('спб')) return 235000
  if (/(казан|екатеринбург|новосибирск|краснодар|сочи|нижн)/.test(c)) return 155000
  return 120000
}

export function analyze({ address, area, floor, price }) {
  const city = (address || '').split(',')[0] || ''
  const base = basePerM2(city)
  const r = rnd(hash(address + '|' + area + '|' + floor))
  const n = 18 + Math.floor(r() * 12)
  const comps = Array.from({ length: n }, () => {
    const a = Math.round(area * (0.86 + r() * 0.28) * 10) / 10
    const fl = Math.max(1, Math.round(floor + (r() - 0.5) * 8))
    const ppm = base * (0.87 + r() * 0.26) * (fl === 1 ? 0.93 : 1)
    const p = Math.round((a * ppm) / 10000) * 10000
    const views = 40 + Math.floor(r() * 520)
    const drop = r() < 0.22 ? Math.round((1 + r() * 5) * 10) / 10 : 0
    return { address: `${STREETS[Math.floor(r() * STREETS.length)]}, ${1 + Math.floor(r() * 40)}`, area: a, floor: fl, price: p, ppm: Math.round(p / a), views, drop }
  })
  // похожесть: ближе по площади — выше
  comps.sort((x, y) => Math.abs(x.area - area) - Math.abs(y.area - area))
  const byPrice = [...comps].sort((a, b) => a.price - b.price)
  const byPpm = [...comps].sort((a, b) => a.ppm - b.ppm)
  const median = byPrice[Math.floor(n / 2)].price
  const ppmMedian = byPpm[Math.floor(n / 2)].ppm
  const cheapest = byPrice[0], priciest = byPrice[n - 1]
  const viewed = [...comps].sort((a, b) => b.views - a.views)[0]
  const drops = comps.filter((c) => c.drop).length
  const below = price ? comps.filter((c) => c.price < price).length : null
  return { comps, median, ppmMedian, min: cheapest.price, max: priciest.price, ppmMin: byPpm[0].ppm, ppmMax: byPpm[n - 1].ppm, cheapest, priciest, viewed, drops, below, count: n, radius: 1 }
}

export function csvOf(res, obj) {
  const rows = [['Адрес', 'Площадь, м²', 'Этаж', 'Цена, ₽', 'Цена за м², ₽', 'Просмотры', 'Снижение цены, %']]
  res.comps.forEach((c) => rows.push([c.address, String(c.area).replace('.', ','), c.floor, c.price, c.ppm, c.views, c.drop ? String(c.drop).replace('.', ',') : '']))
  rows.push([]); rows.push(['Ваш объект', obj.address, obj.area, obj.floor, obj.price || ''])
  return '\ufeff' + rows.map((r) => r.join(';')).join('\n')
}

// ---------- Тексты (демо) ----------
export function makePost(topic, who = 'she', variant = 0) {
  const t = (topic || '').trim() || 'Как продать квартиру быстрее'
  const did = who === 'she' ? 'помогла' : 'помог'
  const was = who === 'she' ? 'сама' : 'сам'
  const v = [
    `${t}\n\nЗа годы работы я ${did} десяткам семей с продажей и покупкой. И вижу одно и то же: решают не громкие обещания, а простые вещи.\n\nВот три из них:\n\n1. Честная цена с первого дня. Завышенная цена отпугивает покупателей, и потом квартиру всё равно приходится снижать.\n2. Хорошие фото. Покупатель решает, звонить или нет, за пару секунд.\n3. Быстрые ответы. Кто перезвонил за час, тот и продал.\n\nЕсли думаете о продаже, напишите мне. Подскажу, с чего начать именно в вашем случае.`,
    `Вопрос, который мне задают почти каждую неделю: «${t.replace(/[.?!]$/, '')}?»\n\nОтвечаю коротко и по делу.\n\nСначала разберитесь, сколько реально стоят похожие квартиры рядом. Не по объявлениям «хочу», а по тем, что действительно продаются.\n\nПотом подготовьте квартиру: уберите лишние вещи, откройте шторы, включите свет. Я ${was} проверяю это перед каждым показом.\n\nИ последнее: не стесняйтесь торговаться, но знайте свою нижнюю границу заранее.\n\nОстались вопросы? Пишите в личные сообщения, отвечу.`,
    `${t}: моё мнение как риелтора\n\nРасскажу без сложных слов.\n\nРынок сейчас любит тех, кто готов. Готов показать квартиру в удобное время, готов назвать адекватную цену и ответить на вопросы покупателя.\n\nЧто я советую клиентам:\n— заранее собрать документы;\n— сделать понятное объявление с хорошими фото;\n— не тянуть с ответами.\n\nЭто кажется мелочами, но именно так квартиры продаются за недели, а не месяцы.\n\nСохраните пост, чтобы не потерять.`
  ]
  return v[variant % v.length]
}

export function houseText(address) {
  const a = address || 'указанному адресу'
  return `Дом по адресу ${a}.\n\nРайон спокойный и обжитой. Во дворе есть детская площадка и место для прогулок.\n\nРядом всё нужное для жизни: продуктовые магазины и аптека в нескольких минутах пешком, школа и детский сад неподалёку.\n\nДо остановки общественного транспорта несколько минут пешком, оттуда удобно добраться до центра.\n\nДля прогулок рядом есть сквер, вечером там тихо.\n\nПодходит семьям с детьми и тем, кто ценит спокойствие и удобную дорогу до работы.`
}

// ---------- Помощники (демо-ответы) ----------
const COACH = [
  [/дорог|цен[аы] высок|снизь|скидк/i, 'Когда клиент говорит «дорого», он чаще всего не уверен, что цена честная.\n\nЧто сказать:\n«Понимаю. Давайте посмотрим, сколько стоят похожие квартиры рядом. Если найдём дешевле с теми же условиями, скажу честно».\n\nИ покажите оценку цены WINNI: шкала со сравнением снимает половину вопросов.'],
  [/подума|не готов|позже|перезвон/i, '«Я подумаю» обычно значит, что остался вопрос, который клиент не задал.\n\nСпросите мягко:\n«Конечно. Скажите, что сейчас больше всего смущает: цена, район или сроки?»\n\nКогда вопрос назван, на него можно ответить. Договоритесь о конкретном времени следующего звонка.'],
  [/без риелтор|сам продам|комисси/i, 'Не спорьте. Покажите, что вы экономите собственнику время и деньги.\n\nПример:\n«Вы правда можете продать сами. Я беру на себя показы, проверку покупателя и документы. По опыту, так квартира продаётся быстрее и дороже. Давайте покажу, как это выглядит на вашем объекте».\n\nХорошо работает готовая презентация квартиры: собственник видит вашу работу до подписания договора.'],
  [/собственник.*(не хочет|против)|не снижа/i, 'Собственнику трудно поверить словам, но легко поверить цифрам.\n\nОтправьте ему отчёт оценки цены и скажите:\n«Вот 20 похожих квартир рядом. Ваша дороже остальных. Предлагаю две недели с текущей ценой, а потом смотрим на звонки вместе».\n\nТак решение остаётся за ним, а вы выглядите экспертом.'],
  [/показ|просмотр/i, 'Перед показом:\n1. Откройте шторы и включите весь свет.\n2. Уберите личные вещи с видных мест.\n3. Проветрите квартиру.\n\nНа показе меньше рассказывайте, больше спрашивайте: «Кто будет жить? Что для вас важно?» Тогда вы покажете то, что нужно именно этому покупателю.']
]
const MENTOR = [
  [/устал|выгор|нет сил|тяжело/i, 'Звучит так, будто вы давно работаете без передышки. Это нормально, что силы заканчиваются.\n\nПопробуйте сегодня одну маленькую вещь: выберите одну задачу, самую важную, и сделайте только её. Остальное подождёт до завтра.\n\nИ запланируйте хотя бы час на себя в эти выходные. Это не лень, это часть работы.'],
  [/отказ|сорвал|не получил|провал/i, 'Сорвавшаяся сделка бьёт по настроению, особенно когда вложено много сил.\n\nПопробуйте отделить себя от результата: вы сделали свою часть работы, а решение принимал другой человек.\n\nЧто из этой истории можно взять в следующий раз? Запишите одну мысль и отпустите остальное.'],
  [/страшно|боюсь|неуверен/i, 'Неуверенность бывает у всех, даже у самых опытных агентов.\n\nВспомните одну сделку, которой вы гордитесь. Что вы тогда сделали хорошо? Эти же качества с вами и сейчас.\n\nИ помните: не нужно знать ответы на всё. Достаточно сказать клиенту: «Хороший вопрос, уточню и вернусь к вам сегодня».']
]
export function assistantReply(kind, text) {
  const list = kind === 'mentor' ? MENTOR : COACH
  const hit = list.find(([re]) => re.test(text))
  if (hit) return hit[1]
  return kind === 'mentor'
    ? 'Спасибо, что поделились. Расскажите чуть подробнее: что сейчас тревожит больше всего? Я рядом и помогу разобраться по шагам.'
    : 'Хорошая ситуация для разбора. Расскажите подробнее: кто клиент (покупатель или собственник), что он сказал дословно и чего вы хотите добиться? Тогда подскажу точные слова.'
}
