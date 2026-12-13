import { useEffect, useState } from 'react'
import { useStore, quote, useSpend, uid } from '../store.jsx'
import { Icon, FlowTop, CostLine, NoTokens, Processing, VoiceButton, DemoNote, Done, useToast, copyText, shareOrCopy } from '../ui.jsx'
import { POST_TOPICS } from '../data.js'
import { makePost } from '../lib.js'

export default function PostFlow({ query }) {
  const { state, dispatch } = useStore()
  const spend = useSpend()
  const toast = useToast()
  const [topic, setTopic] = useState('')
  const [who, setWho] = useState('she')
  const [phase, setPhase] = useState('form')
  const [text, setText] = useState('')
  const [variant, setVariant] = useState(0)
  const [err, setErr] = useState('')
  const [noTokens, setNoTokens] = useState(0)

  useEffect(() => {
    if (query?.work) { const w = state.works.find((x) => x.id === query.work); if (w?.data?.text) { setText(w.data.text); setPhase('result') } }
  }, [query?.work])

  const q = quote(state, 'post', 1)
  const run = (v = variant) => {
    if (topic.trim().length < 4) { setErr('Напишите тему поста хотя бы парой слов'); return }
    if (!q.enough) { setNoTokens(q.tokens); return }
    setErr(''); spend(q)
    const t = makePost(topic, who, v)
    setText(t); setPhase('work')
    dispatch({ type: 'addWork', work: { id: uid(), type: 'post', title: 'Пост для соцсетей: ' + topic.trim().slice(0, 40), date: Date.now(), data: { text: t } } })
  }

  if (phase === 'work') return <Processing title="Пишем пост" ms={900} steps={['Разбираем тему', 'Подбираем живые примеры', 'Пишем простым языком']} note={false} onDone={() => setPhase('result')} />

  if (phase === 'result') return (
    <div>
      <FlowTop back="/home" />
      <div className="stack-l">
        <Done title="Пост готов!" sub="Можно поправить текст прямо здесь, потом скопировать." />
        <textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} style={{ minHeight: '22rem', fontSize: '1.08rem' }} aria-label="Текст поста" />
        <button className="btn btn-gold btn-xl" onClick={() => copyText(text, toast)}><Icon name="copy" />Скопировать текст</button>
        <button className="btn btn-line" onClick={() => shareOrCopy({ title: 'Пост', text }, toast)}><Icon name="share" />Поделиться</button>
        {topic && <button className="btn btn-soft" onClick={() => { const v = variant + 1; setVariant(v); run(v) }}><Icon name="refresh" />{state.plan.id === 'none' ? 'Другой вариант' : 'Другой вариант · 3 токена'}</button>}
        <DemoNote>Демо-версия: текст собран по шаблону. В рабочей версии пост пишет AI WINNI по вашей теме и свежим новостям рынка.</DemoNote>
        <button className="btn btn-ghost" onClick={() => { setTopic(''); setPhase('form') }}>Написать новый пост</button>
      </div>
    </div>
  )

  return (
    <div>
      <FlowTop back="/services" title="Пост для соцсетей" sub="Напишите тему или скажите её голосом. Текст напишет WINNI." />
      <div className="stack-l">
        <div className="field">
          <label htmlFor="tp">О чём пост?</label>
          <textarea id="tp" className="textarea" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Например: как подготовить квартиру к показу" />
          <VoiceButton onText={(t) => setTopic((o) => (o ? o + ' ' : '') + t)} label="Сказать тему голосом" />
        </div>
        <div className="stack-s">
          <span className="label">Нет идей? Возьмите готовую тему:</span>
          <div className="chips">{POST_TOPICS.map((t) => <button key={t} className="chip" onClick={() => setTopic(t)}>{t}</button>)}</div>
        </div>
        <div className="stack-s">
          <span className="label">От чьего лица писать?</span>
          <div className="seg"><button className={who === 'she' ? 'on' : ''} onClick={() => setWho('she')}>От женщины</button><button className={who === 'he' ? 'on' : ''} onClick={() => setWho('he')}>От мужчины</button></div>
        </div>
        {err && <p className="error-text big" role="alert">{err}</p>}
      </div>
      <div className="actionbar">
        <CostLine q={q} />
        <button className="btn btn-gold btn-xl" onClick={() => run()}>Написать пост</button>
      </div>
      {noTokens > 0 && <NoTokens need={noTokens} onClose={() => setNoTokens(0)} />}
    </div>
  )
}
