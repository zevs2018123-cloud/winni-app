import { useEffect, useMemo, useState } from 'react'
import { useStore, quote, useSpend, uid, fmt, mln, rub, plural } from '../store.jsx'
import { Icon, FlowTop, CostLine, NoTokens, Processing, DemoNote, useToast, copyText, shareOrCopy } from '../ui.jsx'
import { analyze, csvOf, downloadBlob } from '../lib.js'
import { ensureObject } from '../pages/start/Objects.jsx'

const num = (s) => Number(String(s).replace(/\s/g, '').replace(',', '.'))
const range = ([a, b]) => `${(a / 1e6).toLocaleString('ru-RU', { maximumFractionDigits: 1 })}–${(b / 1e6).toLocaleString('ru-RU', { maximumFractionDigits: 1 })} млн ₽`

export default function PriceFlow({ query }) {
  const { state, dispatch } = useStore()
  const spend = useSpend()
  const toast = useToast()
  const [step, setStep] = useState(0)
  const ao = (state.objects || []).find((o) => o.id === state.activeObject)
  const [f, setF] = useState({ address: ao?.address || '', area: ao?.area ? String(ao.area) : '', floor: 5, price: '' })
  const [err, setErr] = useState('')
  const [phase, setPhase] = useState('form')
  const [obj, setObj] = useState(null)
  const [noTokens, setNoTokens] = useState(0)

  useEffect(() => {
    if (query?.work) {
      const w = state.works.find((x) => x.id === query.work)
      if (w?.data?.address) { setObj(w.data); setPhase('result') }
    }
  }, [query?.work])

  const set = (k) => (e) => setF({ ...f, [k]: e.target ? e.target.value : e })
  const fromLink = async () => {
    let text = ''
    try { text = await navigator.clipboard.readText() } catch { /* нет доступа */ }
    if (text && !/cian|циан/i.test(text)) { toast('В буфере не ссылка на ЦИАН. Скопируйте ссылку на квартиру и нажмите снова.', 'info'); return }
    setF({ address: 'Москва, ул. Лесная, 12', area: '54', floor: 5, price: '' })
    toast('Взяли адрес, площадь и этаж из объявления')
    setStep(3)
  }
  const next = () => {
    setErr('')
    if (step === 0 && (f.address.trim().length < 8 || !/\d/.test(f.address))) return setErr('Укажите город, улицу и номер дома. Например: Москва, ул. Лесная, 12')
    if (step === 1) { const a = num(f.area); if (!a || a < 10 || a > 1000) return setErr('Площадь от 10 до 1000 м²') }
    setStep(step + 1)
  }
  const q = quote(state, 'price', 1)
  const run = (withPrice = true) => {
    const p = withPrice ? num(f.price) : 0
    if (withPrice && f.price && (!p || p < 100000)) { setErr('Проверьте цену: например, 14 900 000'); return }
    if (!q.enough) { setNoTokens(q.tokens); return }
    spend(q)
    const o = { address: f.address.trim(), area: num(f.area), floor: f.floor, price: p || null }
    setObj(o); setPhase('work')
    dispatch({ type: 'addWork', work: { id: uid(), type: 'price', objectId: state.activeObject || ensureObject(state, dispatch, o.address + (o.area ? ', ' + o.area + ' м²' : '')), title: 'Конкурентный анализ, ' + o.address.split(',').slice(1).join(',').trim(), date: Date.now(), data: o } })
  }

  if (phase === 'work') return <Processing title="Сравниваем с соседями" sub="Можно закрыть страницу." ms={1100} steps={['Ищем дом по адресу', 'Собираем похожие квартиры рядом', 'Считаем цены за метр', 'Готовим отчёт для собственника']} onDone={() => setPhase('result')} />
  if (phase === 'result' && obj) return <PriceResult obj={obj} toast={toast} />

  const total = 4
  return (
    <div>
      <FlowTop step={step + 1} total={total} onBack={step > 0 ? () => { setErr(''); setStep(step - 1) } : undefined} back="/home" lesson="price" />
      <div className="stack-l">
        <span className="group-title">Оценка цены квартиры</span>
        {step === 0 && (
          <div className="stack">
            <label htmlFor="addr" style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: '1.75rem', lineHeight: 1.2 }}>Где находится квартира?</label>
            <input id="addr" className="input input-xl" value={f.address} onChange={set('address')} placeholder="Город, улица, дом" autoComplete="street-address" onKeyDown={(e) => e.key === 'Enter' && next()} />
            <span className="hint">Например: Москва, ул. Лесная, 12. Оценка работает для многоквартирных домов.</span>
            <button className="btn btn-line" onClick={fromLink}><Icon name="link" />Вставить ссылку на ЦИАН, заполним сами</button>
          </div>
        )}
        {step === 1 && (
          <div className="stack">
            <label htmlFor="area" style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: '1.75rem' }}>Какая площадь?</label>
            <div className="row"><input id="area" className="input input-xl grow" inputMode="decimal" value={f.area} onChange={set('area')} placeholder="54" onKeyDown={(e) => e.key === 'Enter' && next()} autoFocus /><b style={{ fontSize: '1.5rem' }}>м²</b></div>
            <span className="hint">Общая площадь, как в документах</span>
          </div>
        )}
        {step === 2 && (
          <div className="stack">
            <span style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: '1.75rem' }}>На каком этаже?</span>
            <div className="row" style={{ justifyContent: 'center', gap: '1.6rem', padding: '1rem 0' }}>
              <button className="btn btn-line" style={{ width: '4.6rem', height: '4.6rem', fontSize: '2rem', padding: 0 }} onClick={() => setF({ ...f, floor: Math.max(1, f.floor - 1) })} aria-label="Ниже на этаж"><Icon name="minus" size={32} stroke={3} /></button>
              <span style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: '3.4rem', minWidth: '5rem', textAlign: 'center' }} aria-live="polite">{f.floor}</span>
              <button className="btn btn-line" style={{ width: '4.6rem', height: '4.6rem', fontSize: '2rem', padding: 0 }} onClick={() => setF({ ...f, floor: Math.min(100, f.floor + 1) })} aria-label="Выше на этаж"><Icon name="plus" size={32} stroke={3} /></button>
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="stack">
            <label htmlFor="price" style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: '1.75rem', lineHeight: 1.2 }}>Сколько хочет собственник?</label>
            <div className="row"><input id="price" className="input input-xl grow" inputMode="numeric" value={f.price} onChange={(e) => { const d = e.target.value.replace(/\D/g, ''); setF({ ...f, price: d ? fmt(Number(d)) : '' }) }} placeholder="14 900 000" autoFocus /><b style={{ fontSize: '1.5rem' }}>₽</b></div>
            <span className="hint">Можно пропустить, если цены ещё нет. Тогда просто покажем, сколько стоят похожие квартиры.</span>
            <div className="card stack-s" style={{ background: 'var(--bg)' }}>
              <span className="muted">Проверьте:</span>
              <b className="big">{f.address}</b>
              <span className="big">{f.area} м², {f.floor} этаж</span>
            </div>
          </div>
        )}
        {err && <p className="error-text big" role="alert">{err}</p>}
      </div>
      <div className="actionbar">
        {step < 3 ? <button className="btn btn-gold btn-xl" onClick={next}>Дальше</button> : (
          <>
            <CostLine q={q} />
            <button className="btn btn-gold btn-xl" onClick={() => run(true)}>Узнать цену</button>
            {!f.price && <span className="hint center">Без цены собственника тоже можно</span>}
          </>
        )}
      </div>
      {noTokens > 0 && <NoTokens need={noTokens} onClose={() => setNoTokens(0)} />}
    </div>
  )
}

function ownerText(obj, r) {
  const rec = range(r.rec)
  const base = `Мы сравнили вашу квартиру с ${r.count} похожими квартирами рядом. Обычно они стоят около ${mln(r.median)} ₽.`
  if (r.verdict === 'high') return `${base}\n\nВаша цена ${mln(obj.price)} ₽ выше рынка примерно на ${r.diff}%. Покупатели сравнивают объявления и чаще звонят туда, где дешевле.\n\nПредлагаю выставить квартиру за ${rec}. Так мы получим больше звонков и показов, а торг будет с позиции силы.`
  if (r.verdict === 'low') return `${base}\n\nВаша цена ${mln(obj.price)} ₽ ниже рынка примерно на ${Math.abs(r.diff)}%. Квартира продастся быстро, но вы можете потерять деньги.\n\nПредлагаю цену ${rec}.`
  if (r.verdict === 'ok') return `${base}\n\nВаша цена ${mln(obj.price)} ₽ в рынке. Это хорошая цена для продажи в разумный срок.`
  return `${base}\n\nПредлагаю выставить квартиру за ${rec}.`
}

function PriceResult({ obj, toast }) {
  const r = useMemo(() => analyze(obj), [obj])
  const [all, setAll] = useState(false)
  const span = r.max - r.min || 1
  const pos = (v) => Math.min(100, Math.max(0, ((v - r.min) / span) * 100))
  const mpos = (v) => Math.min(92, Math.max(8, pos(v)))
  const V = {
    high: { t: `Цена собственника выше рынка на ${r.diff}%`, c: 'var(--orange)', bg: 'var(--orange-bg)', icon: 'up' },
    low: { t: `Цена ниже рынка на ${Math.abs(r.diff || 0)}%`, c: 'var(--green)', bg: 'var(--green-bg)', icon: 'down' },
    ok: { t: 'Цена в рынке', c: 'var(--green)', bg: 'var(--green-bg)', icon: 'check' },
    none: { t: 'Сколько стоят похожие квартиры', c: 'var(--gold-ink)', bg: 'var(--cream)', icon: 'chart' }
  }[r.verdict]
  const txt = ownerText(obj, r)
  const csv = () => downloadBlob(new Blob([csvOf(r, obj)], { type: 'text/csv;charset=utf-8' }), 'winni-ocenka.csv')
  const pdf = () => { toast('В окне печати выберите «Сохранить как PDF»', 'info'); setTimeout(() => window.print(), 400) }
  const comps = all ? r.comps : r.comps.slice(0, 5)
  return (
    <div>
      <FlowTop back="/home" />
      <div className="stack-l">
        <div className="stack-s">
          <h1>Оценка готова</h1>
          <span className="big muted">{obj.address} · {obj.area} м² · {obj.floor} этаж</span>
        </div>

        <section className="card stack">
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <span style={{ flex: 'none', width: '3rem', height: '3rem', borderRadius: '50%', background: V.bg, color: V.c, display: 'grid', placeItems: 'center' }}><Icon name={V.icon} stroke={2.8} /></span>
            <h2 style={{ fontSize: '1.5rem' }}>{V.t}</h2>
          </div>
          <div>
            <div className="gauge">
              <span className="track" />
              <span className="zone" style={{ left: pos(r.rec[0]) + '%', width: Math.max(3, pos(r.rec[1]) - pos(r.rec[0])) + '%' }} />
              {obj.price && <span className="mark" style={{ left: mpos(obj.price) + '%' }}><b style={{ background: V.c }}>Ваша</b><i style={{ background: V.c }} /></span>}
            </div>
            <div className="row-between muted"><span>{mln(r.min)}</span><span>{mln(r.max)}</span></div>
            <div className="row wrap small" style={{ gap: '1rem', marginTop: '.4rem' }}>
              <span className="row" style={{ gap: '.4rem' }}><span style={{ width: 18, height: 10, borderRadius: 3, background: 'var(--green)' }} />советуем</span>
              {obj.price && <span className="row" style={{ gap: '.4rem' }}><span style={{ width: 4, height: 16, background: V.c }} />цена собственника</span>}
            </div>
          </div>
          <div className="card card-green stack-s">
            <span style={{ fontWeight: 600 }}>Советуем выставить</span>
            <b style={{ fontFamily: 'var(--font-h)', fontSize: '1.8rem' }}>{range(r.rec)}</b>
          </div>
          <p className="big soft">Рядом продаются {r.count} {plural(r.count, 'похожая квартира', 'похожие квартиры', 'похожих квартир')}. Обычно они стоят около {mln(r.median)} ₽{obj.price ? `, собственник просит ${mln(obj.price)} ₽` : ''}.</p>
        </section>

        <section className="stack-s">
          <h2>Забрать результат</h2>
          <div className="btns">
          <button className="btn btn-gold btn-xl" onClick={pdf}><Icon name="download" />Отчёт для собственника (PDF)</button>
          <button className="btn btn-line" onClick={() => shareOrCopy({ title: 'Оценка квартиры', text: txt }, toast)}><Icon name="share" />Отправить собственнику</button>
          <button className="btn btn-soft" onClick={csv}><Icon name="chart" />Таблица для себя (Excel)</button>
          </div>
        </section>

        <details className="card">
          <summary style={{ minHeight: '3rem', display: 'flex', alignItems: 'center', fontWeight: 700, fontSize: '1.1rem', cursor: 'pointer' }}>Что сказать собственнику</summary>
          <p className="big soft" style={{ whiteSpace: 'pre-line', margin: '.5rem 0 1rem' }}>{txt}</p>
          <button className="btn btn-line btn-block" onClick={() => copyText(txt, toast)}><Icon name="copy" />Скопировать текст</button>
        </details>

        <section className="card stack-s">
          <h2>Самые похожие квартиры</h2>
          {comps.map((c, i) => (
            <div key={i} className="row-between" style={{ minHeight: '3.6rem', borderTop: i ? '1px solid var(--line)' : 0, padding: '.3rem 0' }}>
              <span><b style={{ display: 'block' }}>{c.address}</b><span className="muted">{String(c.area).replace('.', ',')} м² · {c.floor} этаж</span></span><b style={{ whiteSpace: 'nowrap' }}>{mln(c.price)}</b>
            </div>
          ))}
          <button className="btn btn-ghost" style={{ alignSelf: 'flex-start', padding: 0 }} onClick={() => setAll(!all)}>{all ? 'Свернуть' : `Показать все ${r.count}`}</button>
        </section>

        <DemoNote>Демо-версия: цифры примерные и считаются в браузере. В рабочей версии WINNI берёт реальные объявления ЦИАН рядом с домом.</DemoNote>
        <a className="btn btn-dark btn-xl" href="#/pres">Сделать презентацию этой квартиры<Icon name="right" /></a>
      </div>

      <div className="printable report" aria-hidden="true" style={{ position: 'fixed', left: '-9999px', top: 0, width: '800px' }}>
        <div style={{ padding: '32px', fontFamily: 'var(--font)', color: '#1B1A17' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px solid #E8B84A', paddingBottom: 12 }}>
            <b style={{ fontFamily: 'var(--font-h)', fontSize: 26 }}>Оценка рыночной цены</b><span>WINNI · {new Date().toLocaleDateString('ru-RU')}</span>
          </div>
          <p style={{ fontSize: 18, margin: '18px 0 4px' }}><b>{obj.address}</b></p>
          <p style={{ fontSize: 16, margin: 0 }}>{obj.area} м², {obj.floor} этаж{obj.price ? `, цена собственника ${rub(obj.price)}` : ''}</p>
          <div style={{ background: '#E3F1E7', borderRadius: 12, padding: 16, margin: '18px 0' }}>
            <div style={{ fontSize: 15 }}>Рекомендуемая цена</div>
            <div style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: 30 }}>{rub(r.rec[0])} – {rub(r.rec[1])}</div>
            <div style={{ fontSize: 15 }}>Медиана по {r.count} похожим квартирам: {rub(r.median)}</div>
          </div>
          <p style={{ whiteSpace: 'pre-line', fontSize: 15, lineHeight: 1.5 }}>{txt}</p>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, marginTop: 14 }}>
            <thead><tr style={{ background: '#F2EEE5' }}><th style={{ textAlign: 'left', padding: 6 }}>Адрес</th><th style={{ padding: 6 }}>м²</th><th style={{ padding: 6 }}>Этаж</th><th style={{ textAlign: 'right', padding: 6 }}>Цена</th><th style={{ textAlign: 'right', padding: 6 }}>за м²</th></tr></thead>
            <tbody>{r.comps.slice(0, 15).map((c, i) => <tr key={i} style={{ borderTop: '1px solid #E4DDCF' }}><td style={{ padding: 6 }}>{c.address}</td><td style={{ textAlign: 'center' }}>{c.area}</td><td style={{ textAlign: 'center' }}>{c.floor}</td><td style={{ textAlign: 'right', padding: 6 }}>{rub(c.price)}</td><td style={{ textAlign: 'right', padding: 6 }}>{rub(c.ppm)}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
