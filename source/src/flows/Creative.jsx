import { useState } from 'react'
import { useStore, quote, useSpend, uid } from '../store.jsx'
import { Icon, FlowTop, CostLine, NoTokens, Processing, PhotoPicker, VoiceButton, DemoNote, Done, useToast } from '../ui.jsx'
import { storyCard, adImage, slideshow, download, thumbOf, THEMES, AD_FORMATS } from '../lib.js'
import { shareImage } from './PhotoFlow.jsx'

function ThemePick({ value, onChange }) {
  return (
    <div className="stack-s">
      <span className="label">Цвет оформления</span>
      <div className="seg">{Object.entries(THEMES).map(([id, t]) => <button key={id} className={value === id ? 'on' : ''} onClick={() => onChange(id)}>{t.name}</button>)}</div>
    </div>
  )
}

// ---------- Картинки для сторис ----------
const STORY_TITLES = ['Продаётся квартира', 'Внутри', 'Детали', 'Что рядом', 'Почему здесь хорошо', 'Приглашаю на показ']
export function StoriesFlow() {
  const { state, dispatch } = useStore()
  const spend = useSpend(); const toast = useToast()
  const [files, setFiles] = useState([])
  const [text, setText] = useState('')
  const [theme, setTheme] = useState('dark')
  const [phase, setPhase] = useState('form')
  const [cards, setCards] = useState([])
  const [err, setErr] = useState('')
  const [noTokens, setNoTokens] = useState(0)
  const n = Math.max(1, files.length)
  const q = quote(state, 'stories', 1, 15 + 10 * n)
  const run = async () => {
    if (!files.length) return setErr('Добавьте от 1 до 6 фото')
    if (text.trim().length < 15) return setErr('Опишите квартиру хотя бы одним предложением')
    if (!q.enough) { setNoTokens(q.tokens); return }
    setErr(''); spend(q); setPhase('work')
    const sentences = text.trim().split(/(?<=[.!?])\s+/).filter(Boolean)
    const per = Math.ceil(sentences.length / files.length) || 1
    const footer = [state.contacts.name || state.user?.name, state.contacts.phone].filter(Boolean).join(' · ')
    const out = []
    for (let i = 0; i < files.length; i++) {
      const part = sentences.slice(i * per, i * per + per).join(' ') || sentences[sentences.length - 1]
      out.push(await storyCard(files[i].url, { title: i === files.length - 1 && files.length > 1 ? STORY_TITLES[5] : STORY_TITLES[Math.min(i, 4)], text: part, footer, theme, index: i, count: files.length }))
    }
    setCards(out)
    dispatch({ type: 'addWork', work: { id: uid(), type: 'stories', title: `Сторис объекта: ${files.length} шт.`, date: Date.now(), thumb: await thumbOf(out[0], 200), data: {} } })
  }
  if (phase !== 'form' && !cards.length) return <Processing title="Делаем сторис" ms={900} steps={['Разбираем описание', 'Расставляем фото', 'Оформляем картинки']} note={false} onDone={() => setPhase('result')} />
  if (cards.length) return (
    <div>
      <FlowTop back="/home" />
      <div className="stack-l">
        <Done title="Сторис готовы!" sub="Нажмите на картинку, чтобы скачать её отдельно." />
        <div style={{ display: 'grid', gap: '.6rem', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}>
          {cards.map((c, i) => <button key={i} onClick={() => download(c, `winni-storis-${i + 1}.jpg`)} style={{ padding: 0, border: 0, borderRadius: 14, overflow: 'hidden', boxShadow: 'var(--shadow)' }} aria-label={'Скачать сторис ' + (i + 1)}><img src={c} alt={'Сторис ' + (i + 1)} /></button>)}
        </div>
        <button className="btn btn-gold btn-xl" onClick={() => cards.forEach((c, i) => setTimeout(() => download(c, `winni-storis-${i + 1}.jpg`), i * 400))}><Icon name="download" />Скачать все</button>
        <button className="btn btn-line" onClick={() => shareImage(cards[0], 'winni-storis-1.jpg', toast)}><Icon name="share" />Отправить</button>
        <button className="btn btn-ghost" onClick={() => { setCards([]); setPhase('form') }}>Сделать ещё</button>
      </div>
    </div>
  )
  return (
    <div>
      <FlowTop back="/services" title="Сторис объекта" sub="Каждое фото станет отдельной сторис с текстом. Внизу ваше имя и телефон." />
      <div className="stack-l">
        <PhotoPicker files={files} setFiles={setFiles} max={6} title="Добавьте от 1 до 6 фото" />
        <div className="field">
          <label htmlFor="st">Опишите объект</label>
          <textarea id="st" className="textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder="Светлая двушка с видом на парк. Новый ремонт, большая кухня. Рядом школа и метро." />
          <VoiceButton onText={(t) => setText((o) => (o ? o + ' ' : '') + t)} label="Рассказать голосом" />
        </div>
        <ThemePick value={theme} onChange={setTheme} />
        {err && <p className="error-text big" role="alert">{err}</p>}
      </div>
      <div className="actionbar"><CostLine q={q} /><button className="btn btn-gold btn-xl" onClick={run}>Сделать {files.length || ''} сторис</button></div>
      {noTokens > 0 && <NoTokens need={noTokens} onClose={() => setNoTokens(0)} />}
    </div>
  )
}

// ---------- Рекламная картинка ----------
export function AdFlow() {
  const { state, dispatch } = useStore()
  const spend = useSpend(); const toast = useToast()
  const [files, setFiles] = useState([])
  const [f, setF] = useState({ format: 'post', main: '', second: '', features: '', theme: 'dark' })
  const [img, setImg] = useState(null)
  const [err, setErr] = useState('')
  const [noTokens, setNoTokens] = useState(0)
  const q = quote(state, 'ad', 1)
  const run = async () => {
    if (!files.length) return setErr('Добавьте фото квартиры')
    if (f.main.trim().length < 3) return setErr('Напишите главный текст, например «2-комнатная у парка»')
    if (!q.enough) { setNoTokens(q.tokens); return }
    setErr(''); spend(q)
    const out = await adImage(files[0].url, { ...f, phone: state.contacts.phone, agent: state.contacts.name || state.user?.name })
    setImg(out)
    dispatch({ type: 'addWork', work: { id: uid(), type: 'ad', title: 'Рекламный креатив: ' + f.main.slice(0, 40), date: Date.now(), thumb: await thumbOf(out, 220), data: {} } })
  }
  if (img) return (
    <div>
      <FlowTop back="/home" />
      <div className="stack-l">
        <Done title="Креатив готов!" />
        <img src={img} alt="Рекламный креатив" style={{ borderRadius: 18, boxShadow: 'var(--shadow)', maxHeight: '70vh', objectFit: 'contain', margin: '0 auto' }} />
        <button className="btn btn-gold btn-xl" onClick={() => download(img, 'winni-reklama.jpg')}><Icon name="download" />Скачать</button>
        <button className="btn btn-line" onClick={() => shareImage(img, 'winni-reklama.jpg', toast)}><Icon name="share" />Отправить</button>
        <button className="btn btn-ghost" onClick={() => setImg(null)}>Изменить текст или формат</button>
      </div>
    </div>
  )
  return (
    <div>
      <FlowTop back="/services" title="Рекламный креатив" sub="Фото объекта, крупный текст и ваш телефон. Для поста, сторис или баннера." />
      <div className="stack-l">
        <PhotoPicker files={files} setFiles={setFiles} single title="Добавьте одно фото объекта" />
        <div className="stack-s"><span className="label">Где разместите?</span>
          <div className="stack-s">{Object.entries(AD_FORMATS).map(([id, F]) => <button key={id} className={'choice' + (f.format === id ? ' on' : '')} onClick={() => setF({ ...f, format: id })} role="radio" aria-checked={f.format === id}><span className="radio" /><b>{F.name}</b></button>)}</div>
        </div>
        <div className="field"><label htmlFor="am">Главный текст</label><input id="am" className="input" value={f.main} onChange={(e) => setF({ ...f, main: e.target.value })} placeholder="2-комнатная у парка" maxLength={60} /></div>
        <div className="field"><label htmlFor="as">Цена или подзаголовок</label><input id="as" className="input" value={f.second} onChange={(e) => setF({ ...f, second: e.target.value })} placeholder="14,3 млн ₽" maxLength={40} /></div>
        <div className="field"><label htmlFor="af">Особенности <span className="muted">(необязательно)</span></label><input id="af" className="input" value={f.features} onChange={(e) => setF({ ...f, features: e.target.value })} placeholder="вид на парк, новый ремонт, паркинг" /><span className="hint">Через запятую, до 4 пунктов</span></div>
        <ThemePick value={f.theme} onChange={(t) => setF({ ...f, theme: t })} />
        {!state.contacts.phone && <p className="hint">Совет: добавьте телефон в «Кабинете», и он появится на картинке.</p>}
        {err && <p className="error-text big" role="alert">{err}</p>}
      </div>
      <div className="actionbar"><CostLine q={q} /><button className="btn btn-gold btn-xl" onClick={run}>Сделать креатив</button></div>
      {noTokens > 0 && <NoTokens need={noTokens} onClose={() => setNoTokens(0)} />}
    </div>
  )
}

// ---------- Видео из фото ----------
export function VideoFlow() {
  const { state, dispatch } = useStore()
  const toast = useToast()
  const [files, setFiles] = useState([])
  const [f, setF] = useState({ title: '', sub: '', theme: 'dark' })
  const [prog, setProg] = useState(null)
  const [vid, setVid] = useState(null)
  const [err, setErr] = useState('')
  const none = state.plan.id === 'none'
  const [gate, setGate] = useState(false)
  const run = async () => {
    if (files.length < 2) return setErr('Добавьте хотя бы 2 фото')
    if (none) { setGate(true); return }
    if (f.title.trim().length < 3) return setErr('Напишите заголовок, например адрес или название ЖК')
    setErr(''); setProg(0)
    try {
      const cta = state.contacts.phone ? 'Звоните: ' + state.contacts.phone : 'Пишите, покажу квартиру'
      const out = await slideshow(files.slice(0, 8).map((x) => x.url), { ...f, cta }, setProg)
      setVid(out)
      dispatch({ type: 'addWork', work: { id: uid(), type: 'video', title: 'Видео-сторис: ' + f.title.slice(0, 40), date: Date.now(), thumb: await thumbOf(files[0].url, 220), data: {} } })
    } catch { setErr('Этот браузер не умеет записывать видео. Откройте сайт в Chrome или на Android.'); setProg(null) }
  }
  if (vid) return (
    <div>
      <FlowTop back="/home" />
      <div className="stack-l">
        <Done title="Видео-сторис готово!" />
        <video src={vid.url} controls playsInline style={{ width: '100%', maxWidth: 360, margin: '0 auto', borderRadius: 18, background: '#000' }} />
        <button className="btn btn-gold btn-xl" onClick={() => download(vid.url, 'winni-video.' + vid.ext)}><Icon name="download" />Скачать видео</button>
        <button className="btn btn-line" onClick={async () => { const file = new File([vid.blob], 'winni-video.' + vid.ext, { type: vid.blob.type }); if (navigator.canShare?.({ files: [file] })) navigator.share({ files: [file] }).catch(() => {}); else { download(vid.url, 'winni-video.' + vid.ext); toast('Видео скачано') } }}><Icon name="share" />Отправить</button>
        <button className="btn btn-ghost" onClick={() => { setVid(null); setProg(null) }}>Сделать другое</button>
      </div>
    </div>
  )
  if (prog != null) return (
    <div className="stack-l center" style={{ alignItems: 'center', paddingTop: '2rem' }}>
      <div className="spinner" />
      <h1>Монтируем видео</h1>
      <p className="big muted">Не закрывайте страницу, пока идёт монтаж.</p>
      <div style={{ width: '100%', maxWidth: 420, height: 14, borderRadius: 8, background: '#232836' }}><div style={{ width: `${Math.round(prog * 100)}%`, height: '100%', borderRadius: 8, background: 'var(--gold-grad)', transition: 'width .2s' }} /></div>
    </div>
  )
  return (
    <div>
      <FlowTop back="/services" title="Видео-сторис объекта" sub="Вертикальный ролик: фото сменяют друг друга, внизу заголовок, цена и ваш телефон." />
      <div className="stack-l">
        <PhotoPicker files={files} setFiles={setFiles} max={8} title="Добавьте от 2 до 8 фото" />
        <div className="field"><label htmlFor="vt">Заголовок</label><input id="vt" className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="ЖК «Лесной», 2-комнатная" maxLength={50} /></div>
        <div className="field"><label htmlFor="vs">Цена или подпись</label><input id="vs" className="input" value={f.sub} onChange={(e) => setF({ ...f, sub: e.target.value })} placeholder="14,3 млн ₽" maxLength={30} /></div>
        {err && <p className="error-text big" role="alert">{err}</p>}
      </div>
      <div className="actionbar">{none ? <p className="cost"><b>Открывается с подпиской.</b> Первый месяц тарифа Стандарт стоит 1 ₽.</p> : <p className="cost"><b>Входит в тариф</b>, токены не списываются</p>}<button className="btn btn-gold btn-xl" onClick={run}>Сделать видео-сторис</button></div>
      {gate && <NoTokens need={1} onClose={() => setGate(false)} />}
    </div>
  )
}

// ---------- Деловые фото ----------
export function PortraitsFlow() {
  const { state } = useStore()
  const [files, setFiles] = useState([])
  const scenes = [['indoor', 'Деловой кадр в интерьере'], ['city', 'В городе, на прогулке'], ['life', 'Живой кадр в кафе или сквере']]
  const [on, setOn] = useState({ indoor: true, city: true, life: true })
  const count = Object.values(on).filter(Boolean).length
  return (
    <div>
      <FlowTop back="/services" title="Личная AI-фотосессия" sub="Деловые портреты из ваших обычных фото: для аватарки, визитки и соцсетей." />
      <div className="stack-l">
        <figure className="card pt-ex" style={{ margin: 0 }}>
          <div className="pt-ex-col"><span className="label">Ваши фото</span><div className="pt-ex-row"><img src="./img/flow/woman-bad-1.webp" alt="" /><img src="./img/flow/woman-bad-2.webp" alt="" /></div></div>
          <div className="pt-ex-col"><span className="label">Портреты</span><div className="pt-ex-row"><img src="./img/flow/woman-1.webp" alt="" /><img src="./img/flow/woman-2.webp" alt="" /></div></div>
          <figcaption className="muted">Пример: обычные фото и портреты после обработки</figcaption>
        </figure>
        <PhotoPicker files={files} setFiles={setFiles} max={5} title="Добавьте 3–5 своих фото" />
        <div className="card stack-s"><b className="big">Какие фото лучше:</b><span className="soft big">Свежие, лицо хорошо видно, разные ракурсы, хороший свет. Можно портрет и фото по пояс.</span></div>
        <div className="stack-s"><span className="label">Какие кадры сделать</span>
          {scenes.map(([id, t]) => (
            <label key={id} className={'choice' + (on[id] ? ' on' : '')} style={{ cursor: 'pointer' }}>
              <input type="checkbox" checked={on[id]} onChange={() => setOn({ ...on, [id]: !on[id] })} style={{ width: 26, height: 26, accentColor: 'var(--gold-ink)' }} /><b>{t}</b>
            </label>
          ))}
        </div>
        <DemoNote>Портреты создаёт AI WINNI на сервере, поэтому в демо-версии этот шаг открывается в WINNI. Цена: 8 токенов за кадр.</DemoNote>
      </div>
      <div className="actionbar">
        {state.plan.id === 'none' ? <p className="cost"><b>Открывается с подпиской.</b> Первый месяц тарифа Стандарт стоит 1 ₽.</p> : <p className="cost">{count} {count === 1 ? 'кадр' : 'кадра'} × 8 = <b>{count * 8} токенов</b></p>}
        <a className={'btn btn-gold btn-xl' + (files.length && count ? '' : ' is-disabled')} href={files.length && count ? 'https://app.winnibot.ru/web/tools/pro-photosession' : undefined} target="_blank" rel="noreferrer" aria-disabled={!(files.length && count)}>{files.length ? 'Создать портреты в WINNI' : 'Сначала добавьте фото'}</a>
      </div>
    </div>
  )
}
