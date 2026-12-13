import { useEffect, useState } from 'react'
import { useStore, quote, useSpend, uid } from '../store.jsx'
import { Icon, FlowTop, CostLine, NoTokens, Processing, DemoNote, Done, useToast, copyText } from '../ui.jsx'
import { houseText, downloadBlob } from '../lib.js'
import { ensureObject } from '../pages/start/Objects.jsx'

export default function HouseFlow({ query }) {
  const { state, dispatch } = useStore()
  const spend = useSpend()
  const toast = useToast()
  const ao = (state.objects || []).find((o) => o.id === state.activeObject)
  const [addr, setAddr] = useState(() => ao?.address || '')
  const [phase, setPhase] = useState('form')
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const [noTokens, setNoTokens] = useState(0)
  useEffect(() => { if (query?.work) { const w = state.works.find((x) => x.id === query.work); if (w?.data?.text) { setText(w.data.text); setPhase('result') } } }, [query?.work])
  const q = quote(state, 'house', 1)
  const run = () => {
    if (addr.trim().length < 10 || !/\d/.test(addr)) { setErr('Укажите полный адрес: город, улица, дом'); return }
    if (!q.enough) { setNoTokens(q.tokens); return }
    setErr(''); spend(q)
    const t = houseText(addr.trim()); setText(t); setPhase('work')
    dispatch({ type: 'addWork', work: { id: uid(), type: 'house', objectId: (ao && ao.address === addr.trim() ? ao.id : null) || ensureObject(state, dispatch, addr.trim()), title: 'Описание объекта: ' + addr.trim(), date: Date.now(), data: { text: t } } })
  }
  const word = () => {
    const html = `<html><head><meta charset="utf-8"></head><body style="font-family:Arial;font-size:14pt">${text.split('\n').map((l) => `<p>${l.replace(/</g, '&lt;')}</p>`).join('')}</body></html>`
    downloadBlob(new Blob(['﻿' + html], { type: 'application/msword' }), 'winni-opisanie.doc')
  }
  if (phase === 'work') return <Processing title="Изучаем дом и район" ms={1000} steps={['Ищем дом на карте', 'Смотрим, что рядом', 'Пишем описание']} note={false} onDone={() => setPhase('result')} />
  if (phase === 'result') return (
    <div>
      <FlowTop back="/home" />
      <div className="stack-l">
        <Done title="Описание готово!" sub="Подойдёт для объявления и презентации." />
        <textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} style={{ minHeight: '20rem' }} aria-label="Описание" />
        <button className="btn btn-gold btn-xl" onClick={() => copyText(text, toast)}><Icon name="copy" />Скопировать текст</button>
        <button className="btn btn-line" onClick={word}><Icon name="download" />Скачать в Word</button>
        <DemoNote>Демо-версия: здесь общий текст. В рабочей версии WINNI проверяет реальные школы, магазины и транспорт рядом по картам.</DemoNote>
      </div>
    </div>
  )
  return (
    <div>
      <FlowTop back="/services" title="Описание объекта" sub="Введите адрес. WINNI опишет дом и то, что рядом: транспорт, школы, магазины, парки." />
      <div className="stack-l">
        <div className="field"><label htmlFor="ha">Полный адрес</label><input id="ha" className="input input-xl" value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="Город, улица, дом" /><span className="hint">Например: Москва, ул. Лесная, 12</span></div>
        {err && <p className="error-text big" role="alert">{err}</p>}
      </div>
      <div className="actionbar"><CostLine q={q} /><button className="btn btn-gold btn-xl" onClick={run}>Сделать описание</button></div>
      {noTokens > 0 && <NoTokens need={noTokens} onClose={() => setNoTokens(0)} />}
    </div>
  )
}
