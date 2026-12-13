import { useEffect, useState } from 'react'
import { useStore, quote, useSpend, uid, fmt, plural } from '../store.jsx'
import { Icon, FlowTop, CostLine, NoTokens, Processing, PhotoPicker, VoiceButton, DemoNote, Done, Modal, useToast, copyText, shareOrCopy } from '../ui.jsx'
import { thumbOf } from '../lib.js'

export const STYLES = {
  mag: { name: 'Журнал', sub: 'Светлый, крупные фото', bg: '#FFFFFF', ink: '#1B1A17', muted: '#57524A', accent: '#C9A13B', block: '#F2EEE5' },
  cine: { name: 'Кино', sub: 'Тёмный, дорогой', bg: '#17161A', ink: '#FFFFFF', muted: '#C9C4BA', accent: '#E8B84A', block: '#26242B' },
  acc: { name: 'Акцент', sub: 'Светлый, оранжевые блоки', bg: '#FFFFFF', ink: '#1B1A17', muted: '#57524A', accent: '#E07A2E', block: '#FCE6D2' },
  cls: { name: 'Классика', sub: 'Таблица, бордовый цвет', bg: '#FAF6F0', ink: '#2A1A1C', muted: '#5E4B4D', accent: '#7A1F2B', block: '#F1E6E0' }
}

const LINK_DEMO = {
  title: '2-комнатная квартира', address: 'Москва, ул. Лесная, 12', price: 14300000, area: 54, rooms: '2', floor: '5 из 12',
  text: 'Светлая квартира с панорамными окнами и продуманной планировкой. Большая кухня-гостиная, тихая спальня с видом во двор.\n\nВ доме закрытый двор без машин и подземный паркинг. Рядом школа, детский сад, парк и метро в 7 минутах пешком.',
  photos: ['./img/after.webp', './img/after.webp', './img/after.webp']
}

function ListingText(d) {
  return `${d.title}, ${d.area} м²\n${d.address}\nЦена: ${fmt(d.price)} ₽\n\n${d.text}\n\nЗвоните: ${[d.agent, d.phone].filter(Boolean).join(', ')}`
}

export function Slides({ d, styleId = 'mag' }) {
  const S = STYLES[styleId]
  const page = { background: S.bg, color: S.ink, fontFamily: 'var(--font)' }
  const h = { fontFamily: 'var(--font-h)', fontWeight: 800, lineHeight: 1.1, margin: 0 }
  const photos = d.photos.length ? d.photos : ['./img/after.webp']
  const pos = ['center', 'left center', 'right bottom', 'center top']
  return (
    <div className="slides">
      <div className="slide" style={page}>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: '1.55fr 1fr' }}>
          <img src={photos[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ padding: '2.2em 1.8em', display: 'flex', flexDirection: 'column', gap: '.8em' }}>
            <span style={{ fontSize: '.85em', letterSpacing: '.15em', textTransform: 'uppercase', color: S.accent, fontWeight: 800 }}>Продаётся</span>
            <h2 style={{ ...h, fontSize: '2.3em' }}>{String(d.title).replace(/-/g, '\u2011')}</h2>
            <span style={{ fontSize: '1.1em', color: S.muted }}>{d.address}</span>
            <div style={{ marginTop: 'auto', background: styleId === 'acc' ? S.accent : S.block, color: styleId === 'acc' ? '#fff' : S.ink, padding: '.8em 1em', borderRadius: '.6em' }}>
              <div style={{ fontSize: '.85em', opacity: .85 }}>Цена</div>
              <div style={{ ...h, fontSize: '1.9em' }}>{fmt(d.price)} ₽</div>
            </div>
          </div>
        </div>
      </div>
      <div className="slide" style={page}>
        <div style={{ position: 'absolute', inset: 0, padding: '2.2em', display: 'grid', gridTemplateColumns: '1fr 1.1fr', gap: '2em' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1em' }}>
            <h2 style={{ ...h, fontSize: '1.9em', color: styleId === 'cls' ? S.accent : S.ink }}>О квартире</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.6em' }}>
              {[['Площадь', d.area + ' м²'], ['Комнат', d.rooms], ['Этаж', d.floor], ['Цена за м²', fmt(Math.round(d.price / (d.area || 1))) + ' ₽']].map(([k, v]) => (
                <div key={k} style={{ background: S.block, borderRadius: '.5em', padding: '.6em .8em', borderLeft: styleId === 'cls' ? `.25em solid ${S.accent}` : 0 }}>
                  <div style={{ fontSize: '.8em', color: S.muted }}>{k}</div><b style={{ fontSize: '1.2em' }}>{v}</b>
                </div>
              ))}
            </div>
            <p style={{ fontSize: '.98em', lineHeight: 1.5, whiteSpace: 'pre-line', margin: 0, color: S.ink, overflow: 'hidden' }}>{d.text}</p>
          </div>
          <img src={photos[1 % photos.length]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '.6em', objectPosition: photos.length > 1 ? 'center' : pos[1] }} />
        </div>
      </div>
      <div className="slide" style={page}>
        <div style={{ position: 'absolute', inset: 0, padding: '1.4em', display: 'grid', gridTemplateColumns: '1.3fr 1fr', gridTemplateRows: '1fr 1fr', gap: '.8em' }}>
          <img src={photos[0]} alt="" style={{ gridRow: '1 / 3', width: '100%', height: '100%', objectFit: 'cover', borderRadius: '.5em', objectPosition: photos.length > 2 ? 'center' : pos[2] }} />
          <img src={photos[2 % photos.length]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '.5em', objectPosition: photos.length > 2 ? 'center' : pos[3] }} />
          <img src={photos[(photos.length > 3 ? 3 : 1) % photos.length]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '.5em', objectPosition: photos.length > 3 ? 'center' : pos[1] }} />
        </div>
      </div>
      <div className="slide" style={{ ...page, background: styleId === 'cine' ? S.bg : S.block }}>
        <div style={{ position: 'absolute', inset: 0, padding: '2.4em', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1em' }}>
          <span style={{ fontSize: '.9em', letterSpacing: '.15em', textTransform: 'uppercase', color: S.accent, fontWeight: 800 }}>Приглашаю на показ</span>
          <h2 style={{ ...h, fontSize: '2.6em' }}>{d.agent || 'Ваше имя'}</h2>
          <span style={{ fontSize: '1.7em', fontWeight: 700 }}>{d.phone || 'Ваш телефон'}</span>
          <span style={{ fontSize: '1.05em', color: S.muted }}>Позвоните или напишите, отвечу на вопросы и покажу квартиру в удобное время.</span>
        </div>
      </div>
    </div>
  )
}

export default function PresFlow({ query }) {
  const { state, dispatch } = useStore()
  const spend = useSpend()
  const toast = useToast()
  const [step, setStep] = useState(query?.own ? 'own' : 'choose')
  const [way, setWay] = useState(query?.own ? 'own' : 'link')
  const [link, setLink] = useState('')
  const [found, setFound] = useState(null)
  const [files, setFiles] = useState([])
  const ao = (state.objects || []).find((o) => o.id === state.activeObject)
  const [own, setOwn] = useState({ address: ao?.address || '', price: '', area: ao?.area ? String(ao.area) : '', rooms: ({ 'Студия': 'Студия', '1-комн.': '1', '2-комн.': '2', '3-комн.': '3', '4-комн. и больше': '4+' })[ao?.rooms] || '2', floor: '', text: '' })
  const [styleId, setStyleId] = useState('mag')
  const [agent, setAgent] = useState({ name: state.contacts.name || state.user?.name || '', phone: state.contacts.phone || '' })
  const [wm, setWm] = useState(false)
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  const [noTokens, setNoTokens] = useState(0)
  const [editor, setEditor] = useState(false)

  useEffect(() => {
    if (query?.work) {
      const w = state.works.find((x) => x.id === query.work)
      if (w?.data?.title) { setData(w.data); setStyleId(w.data.styleId || 'mag'); setStep('result') }
    }
  }, [query?.work])

  const none = state.plan.id === 'none'
  const cost = way === 'link' ? 3 + (wm ? 20 : 0) : 55
  const q = quote(state, 'pres', 1, cost)

  const checkLink = (val) => {
    const v = (val ?? link).trim()
    setErr('')
    if (!/(cian\.ru|avito\.ru|циан|авито)/i.test(v)) { setFound(null); setErr('Это не похоже на ссылку ЦИАН или Авито. Скопируйте адрес страницы с квартирой.'); return }
    setFound(LINK_DEMO)
  }
  const paste = async () => {
    try { const t = await navigator.clipboard.readText(); setLink(t); checkLink(t) } catch { toast('Не получилось вставить. Нажмите на поле и выберите «Вставить».', 'info') }
  }
  const toStyle = () => {
    setErr('')
    if (way === 'link' && !found) { setErr('Сначала вставьте ссылку на объявление'); return }
    if (way === 'own') {
      if (!files.length) { setErr('Добавьте хотя бы одно фото объекта'); return }
      if (own.address.trim().length < 8) { setErr('Укажите адрес: город, улица, дом'); return }
      if (!Number(String(own.price).replace(/\D/g, ''))) { setErr('Укажите цену'); return }
      if (!Number(String(own.area).replace(',', '.'))) { setErr('Укажите площадь'); return }
    }
    setStep('style')
  }
  const run = async () => {
    if (!q.enough) { setNoTokens(q.tokens); return }
    if (agent.phone) dispatch({ type: 'contacts', value: { phone: agent.phone, name: agent.name } })
    spend(q)
    const base = way === 'link' ? found : {
      title: own.rooms === 'Студия' ? 'Квартира-студия' : `${own.rooms}-комнатная квартира`, address: own.address.trim(),
      price: Number(String(own.price).replace(/\D/g, '')), area: Number(String(own.area).replace(',', '.')), rooms: own.rooms, floor: own.floor || '—',
      text: own.text.trim() || 'Уютная квартира в хорошем доме. Удобная планировка, рядом магазины, школа и транспорт.', photos: []
    }
    let photos = base.photos
    if (way === 'own') photos = await Promise.all(files.slice(0, 8).map((f) => thumbOf(f.url, 1400)))
    const d = { ...base, photos, agent: agent.name, phone: agent.phone, styleId }
    setData(d); setStep('work')
    dispatch({ type: 'addWork', work: { id: uid(), type: 'pres', title: 'Презентация объекта: ' + d.address.split(',').slice(1).join(',').trim(), date: Date.now(), thumb: way === 'own' ? await thumbOf(photos[0]) : photos[0], data: d } })
  }
  const print = () => { toast('В окне печати выберите «Сохранить как PDF»', 'info'); setTimeout(() => window.print(), 400) }

  if (step === 'choose') return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <FlowTop back="/services" title="Презентация объекта" sub="PDF с фото, ценой и описанием. Его удобно отправить покупателю или собственнику." />
      <div className="stack-l">
        <h2>Объявление уже есть на ЦИАН или Авито?</h2>
        <button className="task" onClick={() => { setWay('link'); setStep('link') }}>
          <span className="ico"><Icon name="link" size={30} /></span>
          <span className="grow"><b>Да, есть ссылка</b><span className="sub">Вставите ссылку, фото и текст возьмём оттуда{none ? '' : ' · 3 токена'}</span></span>
          <Icon name="right" className="chev" />
        </button>
        <button className="task" onClick={() => { setWay('own'); setStep('own') }}>
          <span className="ico"><Icon name="camera" size={30} /></span>
          <span className="grow"><b>Нет, сделаю из своих фото</b><span className="sub">Загрузите фото и расскажите об объекте голосом{none ? '' : ' · 55 токенов'}</span></span>
          <Icon name="right" className="chev" />
        </button>
        <details className="card pr-sample">
          <summary>Посмотреть пример готовой презентации</summary>
          <div style={{ marginTop: '.8rem' }}><Slides d={{ ...LINK_DEMO, agent: 'Ирина Соколова', phone: '+7 900 000-00-00' }} styleId="mag" /></div>
        </details>
        <button className="btn btn-ghost" onClick={() => setEditor(true)}>Собрать слайды вручную (для опытных)</button>
      </div>
      {editor && (
        <Modal title="Ручной редактор слайдов" onClose={() => setEditor(false)}>
          <div className="stack">
            <p className="big">Редактор для тонкой настройки: менять порядок слайдов, текст и фото на каждой странице. Удобнее всего на компьютере.</p>
            <p className="soft">Обычно он не нужен: WINNI сам раскладывает фото и текст, а цену и описание можно поправить после сборки.</p>
            <a className="btn btn-gold" href="https://app.winnibot.ru/web/tools/presentations" target="_blank" rel="noreferrer">Открыть редактор в WINNI</a>
            <button className="btn btn-line" onClick={() => setEditor(false)}>Понятно, сделаю проще</button>
          </div>
        </Modal>
      )}
    </div>
  )

  if (step === 'link' || step === 'own') return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <FlowTop step={1} total={2} onBack={() => setStep('choose')} title={step === 'link' ? 'Вставьте ссылку на объявление' : 'Фото и рассказ об объекте'} />
      <div className="stack-l">
        {step === 'link' ? (
          <div className="stack">
            <div className="field">
              <label htmlFor="lnk">Ссылка на ЦИАН или Авито</label>
              <input id="lnk" className="input" type="url" inputMode="url" value={link} onChange={(e) => { setLink(e.target.value); setFound(null) }} onBlur={() => link && checkLink()} placeholder="https://cian.ru/sale/flat/..." />
            </div>
            <button className="btn btn-dark" onClick={paste}><Icon name="copy" />Вставить скопированную ссылку</button>
            {found && (
              <div className="card card-green row">
                <img src={found.photos[0]} alt="" style={{ width: '5rem', height: '3.8rem', objectFit: 'cover', borderRadius: 10 }} />
                <span><b className="big">Объявление найдено</b><br />{found.title}, {found.area} м², {fmt(found.price)} ₽</span>
              </div>
            )}
            <details className="card"><summary style={{ fontWeight: 700, cursor: 'pointer', minHeight: '2.6rem', display: 'flex', alignItems: 'center' }}>Как скопировать ссылку?</summary><p className="soft big" style={{ marginTop: '.5rem' }}>Откройте объявление в приложении ЦИАН или Авито, нажмите «Поделиться» и выберите «Скопировать ссылку». Потом вернитесь сюда и нажмите тёмную кнопку выше.</p></details>
          </div>
        ) : (
          <div className="stack-l">
            <PhotoPicker files={files} setFiles={setFiles} max={12} title="Добавьте фото объекта" />
            <div className="field"><label htmlFor="pa">Адрес</label><input id="pa" className="input" value={own.address} onChange={(e) => setOwn({ ...own, address: e.target.value })} placeholder="Москва, ул. Лесная, 12" /></div>
            <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
              <div className="field"><label htmlFor="pp">Цена, ₽</label><input id="pp" className="input" inputMode="numeric" value={own.price} onChange={(e) => { const d = e.target.value.replace(/\D/g, ''); setOwn({ ...own, price: d ? fmt(Number(d)) : '' }) }} placeholder="14 300 000" /></div>
              <div className="field"><label htmlFor="par">Площадь, м²</label><input id="par" className="input" inputMode="decimal" value={own.area} onChange={(e) => setOwn({ ...own, area: e.target.value })} placeholder="54" /></div>
            </div>
            <div className="stack-s"><span className="label">Комнат</span>
              <div className="seg">{['Студия', '1', '2', '3', '4+'].map((r) => <button key={r} className={own.rooms === r ? 'on' : ''} onClick={() => setOwn({ ...own, rooms: r })}>{r}</button>)}</div>
            </div>
            <div className="field"><label htmlFor="pf">Этаж</label><input id="pf" className="input" value={own.floor} onChange={(e) => setOwn({ ...own, floor: e.target.value })} placeholder="5 из 12" /></div>
            <div className="field">
              <label htmlFor="pt">Расскажите о квартире</label>
              <textarea id="pt" className="textarea" value={own.text} onChange={(e) => setOwn({ ...own, text: e.target.value })} placeholder="Ремонт, вид из окна, что рядом, почему здесь хорошо жить" />
              <VoiceButton onText={(t) => setOwn((o) => ({ ...o, text: (o.text ? o.text + ' ' : '') + t }))} label="Рассказать голосом" />
              <span className="hint">Пишите как есть, WINNI сам оформит красиво.</span>
            </div>
          </div>
        )}
        {err && <p className="error-text big" role="alert">{err}</p>}
      </div>
      <div className="actionbar"><button className="btn btn-gold btn-xl" onClick={toStyle}>Дальше</button></div>
    </div>
  )

  if (step === 'style') return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <FlowTop step={2} total={2} onBack={() => setStep(way)} title="Выберите вид и контакты" />
      <div className="stack-l">
        <div style={{ display: 'grid', gap: '.7rem', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          {Object.entries(STYLES).map(([id, S]) => (
            <button key={id} className={'choice' + (styleId === id ? ' on' : '')} style={{ flexDirection: 'column', alignItems: 'stretch', gap: '.5rem' }} onClick={() => setStyleId(id)} aria-pressed={styleId === id}>
              <span aria-hidden="true" style={{ position: 'relative', display: 'block', aspectRatio: '297/210', borderRadius: 10, overflow: 'hidden', background: S.bg, border: '1px solid var(--line)' }}>
                <img src="./img/after.webp" alt="" style={{ position: 'absolute', left: 0, top: 0, width: '60%', height: '100%', objectFit: 'cover' }} />
                <span style={{ position: 'absolute', right: '6%', top: '14%', width: '28%', height: '10%', background: S.ink, borderRadius: 2 }} />
                <span style={{ position: 'absolute', right: '6%', bottom: '12%', width: '28%', height: '22%', background: id === 'acc' ? S.accent : S.block, borderRadius: 3, outline: id === 'cls' ? `2px solid ${S.accent}` : 0 }} />
              </span>
              <b>{S.name}</b><span className="sub" style={{ marginTop: 0 }}>{S.sub}</span>
            </button>
          ))}
        </div>
        <div className="card stack">
          <b className="big">Ваши контакты на последней странице</b>
          <div className="field"><label htmlFor="an">Имя</label><input id="an" className="input" value={agent.name} onChange={(e) => setAgent({ ...agent, name: e.target.value })} autoComplete="name" /></div>
          <div className="field"><label htmlFor="ap">Телефон</label><input id="ap" className="input" type="tel" inputMode="tel" value={agent.phone} onChange={(e) => setAgent({ ...agent, phone: e.target.value })} placeholder="+7 900 000-00-00" autoComplete="tel" /></div>
          {way === 'link' && (
            <label className="row" style={{ alignItems: 'flex-start', cursor: 'pointer', fontSize: '1.05rem' }}>
              <input type="checkbox" checked={wm} onChange={() => setWm(!wm)} style={{ width: 26, height: 26, accentColor: 'var(--gold-ink)', flex: 'none' }} />
              <span>Убрать надписи ЦИАН с фото <span className="muted">(+20 токенов)</span></span>
            </label>
          )}
        </div>
      </div>
      <div className="actionbar">
        <CostLine q={q} />
        <button className="btn btn-gold btn-xl" onClick={run}>Сделать презентацию</button>
      </div>
      {noTokens > 0 && <NoTokens need={noTokens} onClose={() => setNoTokens(0)} />}
    </div>
  )

  if (step === 'work') return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <Processing title="Собираем презентацию" ms={1000} steps={way === 'link' ? ['Открываем объявление', 'Забираем фото и описание', 'Раскладываем по страницам', 'Готовим PDF'] : ['Смотрим ваши фото', 'Разбираем ваш рассказ', 'Раскладываем по страницам', 'Готовим PDF']} onDone={() => setStep('result')} />
    </div>
  )

  if (!data) return null
  const listing = ListingText(data)
  return (
    <div style={{ maxWidth: 860, margin: '0 auto' }}>
      <FlowTop back="/home" />
      <div className="stack-l">
        <Done title="Презентация готова!" sub={`${data.photos.length || 1} ${plural(data.photos.length || 1, 'фото', 'фото', 'фото')}, 4 страницы, вид «${STYLES[data.styleId || styleId].name}»`} />
        <div className="btns">
          <button className="btn btn-gold btn-xl" onClick={print}><Icon name="download" />Скачать PDF</button>
          <button className="btn btn-line" onClick={() => shareOrCopy({ title: data.title, text: listing }, toast)}><Icon name="share" />Отправить клиенту</button>
          <button className="btn btn-soft" onClick={() => copyText(listing, toast)}><Icon name="copy" />Скопировать текст для объявления</button>
        </div>
        <div className="printable deck"><Slides d={data} styleId={data.styleId || styleId} /></div>
        <DemoNote>Демо-версия: PDF сохраняется через окно печати. В рабочей версии WINNI присылает готовый файл, а текст пишет AI.</DemoNote>
        <a className="btn btn-dark" href="#/photo">Улучшить фото для следующей презентации</a>
      </div>
    </div>
  )
}
