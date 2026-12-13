import { useEffect, useRef, useState } from 'react'
import { Icon, FlowTop, VoiceButton, DemoNote } from '../ui.jsx'
import { assistantReply } from '../lib.js'

const KINDS = {
  coach: {
    title: 'AI-помощник: бизнес-тренер', sub: 'Разбор рабочих ситуаций, задачи и стратегия', hello: 'Здравствуйте! Разберём рабочую ситуацию: трудный клиент, возражение, план на неделю. Опишите ситуацию своими словами или выберите пример ниже.',
    chips: ['Клиент говорит «дорого»', 'Покупатель: «я подумаю»', 'Собственник хочет продавать без риелтора', 'Собственник не хочет снижать цену', 'Как провести показ']
  },
  mentor: {
    title: 'AI-помощник: ментор', sub: 'Поддержка, мотивация и уверенность в работе', hello: 'Здравствуйте. Здесь можно спокойно выговориться. Расскажите, что сейчас происходит, а я помогу разложить всё по полочкам.',
    chips: ['Устал(а), нет сил', 'Сорвалась сделка', 'Боюсь звонить клиентам']
  }
}

export default function Assistant({ kind = 'coach' }) {
  const K = KINDS[kind]
  const [msgs, setMsgs] = useState([{ me: false, text: K.hello }])
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const end = useRef(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [msgs, typing])
  const send = (t) => {
    const v = (t ?? text).trim(); if (!v || typing) return
    setText(''); setMsgs((m) => [...m, { me: true, text: v }]); setTyping(true)
    setTimeout(() => { setTyping(false); setMsgs((m) => [...m, { me: false, text: assistantReply(kind, v) }]) }, 1100)
  }
  return (
    <div>
      <FlowTop back="/services" title={K.title} sub={K.sub} />
      <div className="chat" aria-live="polite">
        {msgs.map((m, i) => <div key={i} className={'msg ' + (m.me ? 'me' : 'bot')}>{m.text}</div>)}
        {typing && <div className="msg bot"><span className="typing" aria-label="Печатает"><i /><i /><i /></span></div>}
        {msgs.length === 1 && <div className="chips">{K.chips.map((c) => <button key={c} className="chip" onClick={() => send(c)}>{c}</button>)}</div>}
        <div ref={end} />
      </div>
      <div className="actionbar">
        <form className="row" onSubmit={(e) => { e.preventDefault(); send() }}>
          <input className="input grow" value={text} onChange={(e) => setText(e.target.value)} placeholder="Напишите сообщение" aria-label="Сообщение" />
          <button className="btn btn-gold" type="submit" aria-label="Отправить" style={{ minWidth: '3.5rem', padding: '.7rem' }}><Icon name="send" /></button>
        </form>
        <VoiceButton onText={(t) => send(t)} label="Сказать голосом" />
      </div>
      <div style={{ marginTop: '1rem' }}><DemoNote>Демо-версия: ответы из заготовок. В рабочей версии отвечает AI-помощник WINNI и помнит ваши прошлые разговоры.</DemoNote></div>
    </div>
  )
}
