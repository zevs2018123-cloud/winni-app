import { useEffect, useState } from 'react'
import { useStore, quote, useSpend, uid, go } from '../store.jsx'
import { Icon, FlowTop, CostLine, NoTokens, BeforeAfter, Processing, VoiceButton, DemoNote, PhotoPicker, useToast } from '../ui.jsx'
import { PHOTO_MODES } from '../data.js'
import { enhance, thumbOf, download } from '../lib.js'

const SAMPLE = { id: 'sample', url: './img/before.webp', sample: true, name: 'primer.jpg' }

export async function shareImage(url, name, toast) {
  try {
    const blob = await (await fetch(url)).blob()
    const file = new File([blob], name, { type: blob.type || 'image/jpeg' })
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Фото квартиры' }); return }
  } catch (e) { if (e && e.name === 'AbortError') return }
  download(url, name)
  toast('Фото скачано. Отправьте его клиенту из галереи.', 'download')
}

export default function PhotoFlow({ query }) {
  const { state, dispatch } = useStore()
  const spend = useSpend()
  const toast = useToast()
  const [step, setStep] = useState('upload')
  const [files, setFiles] = useState([])
  const [mode, setMode] = useState(['smart', 'mark', 'sky', 'lawn'].includes(query?.mode) ? query.mode : 'smart')
  const [sky, setSky] = useState('day')
  const [wish, setWish] = useState('')
  const [results, setResults] = useState([])
  const [cur, setCur] = useState(0)
  const [noTokens, setNoTokens] = useState(0)
  const [rated, setRated] = useState(false)

  useEffect(() => {
    if (query?.work) {
      const w = state.works.find((x) => x.id === query.work)
      if (w && w.data?.after) { setResults([{ before: w.data.before, after: w.data.after, name: w.title }]); setStep('result') }
    }
  }, [query?.work])

  const q = quote(state, 'photo', files.length || 1)
  const run = () => {
    if (mode === 'custom' && wish.trim().length < 5) { toast('Напишите, что поменять на фото', 'info'); return }
    if (!q.enough) { setNoTokens(q.tokens); return }
    spend(q)
    setStep('work')
    Promise.all(files.map(async (f) => ({ before: f.url, after: f.sample ? './img/after.webp' : await enhance(f.url, mode, { sky }), sample: f.sample, name: f.name })))
      .then(async (res) => {
        setResults(res)
        for (const [k, r] of res.entries()) {
          const thumb = r.sample ? './img/after.webp' : await thumbOf(r.after)
          dispatch({ type: 'addWork', work: { id: uid(), type: 'photo', title: res.length > 1 ? `Фото квартиры ${k + 1}` : 'Фото квартиры', date: Date.now(), thumb, data: r.sample ? { before: r.before, after: r.after } : { before: await thumbOf(r.before, 900), after: await thumbOf(r.after, 900) } } })
        }
      })
  }

  if (step === 'upload') return (
    <div>
      <FlowTop step={1} total={2} title="Загрузите фото квартиры" sub="Можно одно или сразу несколько. Обычные фото с телефона подходят." lesson="photo" />
      <div className="stack-l">
        <PhotoPicker files={files} setFiles={setFiles} max={10} sample={() => setFiles([SAMPLE])} />
        {files.length === 0 && (
          <div className="card stack-s">
            <b className="big">Лучше всего получаются фото, где:</b>
            {['телефон держали горизонтально', 'видна вся комната, а не угол', 'снимали днём, фото не размытое'].map((t) => (
              <div key={t} className="row big" style={{ alignItems: 'flex-start' }}><Icon name="check" stroke={3} style={{ color: 'var(--green)', flex: 'none', marginTop: 2 }} />{t}</div>
            ))}
          </div>
        )}
      </div>
      {files.length > 0 && (
        <div className="actionbar">
          <p className="cost">Загружено фото: <b>{files.length}</b></p>
          <button className="btn btn-gold btn-xl" onClick={() => setStep('choose')}>Дальше</button>
        </div>
      )}
    </div>
  )

  if (step === 'choose') return (
    <div>
      <FlowTop step={2} total={2} onBack={() => setStep('upload')} title="Что сделать с фото?" lesson="photo" />
      <div className="stack-l">
        <div className="row" style={{ gap: '.5rem', overflowX: 'auto', paddingBottom: 4 }}>
          {files.map((f, i) => <img key={f.id} src={f.url} alt={'Фото ' + (i + 1)} style={{ width: '5.4rem', height: '4rem', objectFit: 'cover', borderRadius: 12, flex: 'none' }} />)}
          <button className="thumb" onClick={() => setStep('upload')} aria-label="Добавить или убрать фото" style={{ width: '5.4rem', height: '4rem', flex: 'none', border: '2px dashed var(--gold-ring)', display: 'grid', placeItems: 'center', color: 'var(--gold-ink)', background: 'var(--cream-2)' }}><Icon name="plus" /></button>
        </div>
        <div className="stack-s" role="radiogroup" aria-label="Что сделать с фото">
          {PHOTO_MODES.map((m) => (
            <button key={m.id} className={'choice' + (mode === m.id ? ' on' : '')} role="radio" aria-checked={mode === m.id} onClick={() => setMode(m.id)}>
              <span className="radio" />
              <span className="grow"><span className="row wrap" style={{ gap: '.5rem' }}><b>{m.title}</b>{m.best && <span className="badge">Советуем</span>}</span><span className="sub">{m.sub}</span></span>
            </button>
          ))}
        </div>
        {mode === 'sky' && (
          <div className="stack-s">
            <span className="label">Какое небо сделать?</span>
            <div className="seg"><button className={sky === 'day' ? 'on' : ''} onClick={() => setSky('day')}>Голубое, днём</button><button className={sky === 'sunset' ? 'on' : ''} onClick={() => setSky('sunset')}>Закат</button></div>
          </div>
        )}
        {mode === 'custom' && (
          <div className="field">
            <label htmlFor="wish">Что изменить на фото?</label>
            <textarea id="wish" className="textarea" value={wish} onChange={(e) => setWish(e.target.value)} placeholder="Например: убрать сумку с пола и сделать свет теплее" />
            <VoiceButton onText={(t) => setWish((w) => (w ? w + ' ' : '') + t)} />
          </div>
        )}
      </div>
      <div className="actionbar">
        <CostLine q={q} />
        <button className="btn btn-gold btn-xl" onClick={run}>Улучшить {files.length > 1 ? files.length + ' фото' : 'фото'}</button>
      </div>
      {noTokens > 0 && <NoTokens need={noTokens} onClose={() => setNoTokens(0)} />}
    </div>
  )

  if (step === 'work') return (
    <Processing title="Улучшаем ваши фото" sub={`Обычно это 1–2 минуты. Фото: ${files.length}.`} ms={1100}
      steps={['Фото загружены', mode === 'mark' ? 'Убираем надписи' : mode === 'sky' ? 'Меняем небо' : mode === 'lawn' ? 'Освежаем газон' : 'Убираем лишние вещи', 'Выравниваем свет и цвета', 'Сохраняем готовые фото']}
      onDone={() => { setCur(0); setStep('result') }} />
  )

  const r = results[cur] || results[0]
  if (!r) return <Processing title="Почти готово" sub="Сохраняем фото" steps={['Сохраняем']} ms={800} onDone={() => {}} note={false} />
  return (
    <div>
      <FlowTop back="/home" />
      <div className="stack-l">
        <div className="stack-s">
          <h1>Готово! Сравните</h1>
          <p className="big muted">Двигайте белую линию, чтобы увидеть разницу.</p>
        </div>
        <BeforeAfter key={cur} before={r.before} after={r.after} hint={false} />
        {results.length > 1 && (
          <div className="stack-s">
            <div className="row" style={{ gap: '.5rem', overflowX: 'auto' }}>
              {results.map((x, i) => (
                <button key={i} onClick={() => setCur(i)} aria-label={'Фото ' + (i + 1)} aria-pressed={i === cur} style={{ padding: 0, borderRadius: 14, overflow: 'hidden', flex: 'none', width: '6rem', height: '4.5rem', border: i === cur ? '3px solid var(--gold-ring)' : '2px solid var(--line)' }}>
                  <img src={x.after} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
            <span className="muted">Фото {cur + 1} из {results.length}</span>
          </div>
        )}
        {!r.sample && r.before !== './img/before.webp' && <DemoNote>Демо-версия: здесь упрощённая обработка в браузере. В рабочей версии фото обрабатывает AI WINNI и убирает вещи, надписи, меняет небо.</DemoNote>}
        <div className="btns">
          <button className="btn btn-gold btn-xl" onClick={() => download(r.after, `winni-foto-${cur + 1}.jpg`)}><Icon name="download" />Скачать это фото</button>
          <button className="btn btn-line" onClick={() => shareImage(r.after, `winni-foto-${cur + 1}.jpg`, toast)}><Icon name="share" />Отправить клиенту</button>
          {results.length > 1 && <button className="btn btn-soft" onClick={() => results.forEach((x, i) => setTimeout(() => download(x.after, `winni-foto-${i + 1}.jpg`), i * 400))}>Скачать все {results.length} фото</button>}
          <button className="btn btn-ghost" onClick={() => { setFiles([{ id: 'redo', url: r.before, name: r.name, sample: r.sample }]); setStep('choose') }}>Не нравится? Переделать это фото</button>
        </div>
        <section className="card stack-s">
          <b className="big">Что дальше с этими фото?</b>
          <a className="list-row" style={{ borderRadius: 14, background: 'var(--bg)', borderTop: 0 }} href="#/pres?own=1"><span className="grow"><b>Сделать презентацию</b></span><Icon name="right" /></a>
          <a className="list-row" style={{ borderRadius: 14, background: 'var(--bg)', borderTop: 0 }} href="#/stories"><span className="grow"><b>Сделать картинки для сторис</b></span><Icon name="right" /></a>
          <a className="list-row" style={{ borderRadius: 14, background: 'var(--bg)', borderTop: 0 }} href="#/photo" onClick={() => { setFiles([]); setStep('upload') }}><span className="grow"><b>Улучшить другие фото</b></span><Icon name="right" /></a>
        </section>
        {!rated ? (
          <section className="stack-s center">
            <b className="big">Как вам результат?</b>
            <div className="row"><button className="btn btn-line grow" onClick={() => { setRated(true); toast('Спасибо! Рады, что понравилось') }}>Нравится</button><button className="btn btn-line grow" onClick={() => { setRated(true); toast('Спасибо, передадим команде', 'info') }}>Не очень</button></div>
          </section>
        ) : <p className="center muted big">Спасибо за оценку!</p>}
      </div>
    </div>
  )
}
