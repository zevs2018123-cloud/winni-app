import { useEffect, useMemo, useState } from 'react'
import { useStore, quote, useSpend, uid, fmt, mln, rub, plural } from '../store.jsx'
import { Icon, FlowTop, CostLine, NoTokens, Processing, DemoNote, useToast, copyText, shareOrCopy } from '../ui.jsx'
import { analyze, csvOf, downloadBlob } from '../lib.js'
import { ensureObject } from '../pages/start/Objects.jsx'

const th = (v) => Math.round(v / 1000).toLocaleString('ru-RU')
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
    dispatch({ type: 'addWork', work: { id: uid(), type: 'price', objectId: (ao && ao.address === o.address ? ao.id : null) || ensureObject(state, dispatch, o.address + (o.area ? ', ' + o.area + ' м²' : '')), title: 'Конкурентный анализ, ' + o.address.split(',').slice(1).join(',').trim(), date: Date.now(), data: o } })
  }

  if (phase === 'work') return <Processing title="Собираем конкурентный анализ" ms={1100} steps={['Ищем дом по адресу', 'Собираем похожие объявления рядом', 'Считаем цену за м²', 'Собираем отчёт для собственника']} onDone={() => setPhase('result')} />
  if (phase === 'result' && obj) return <PriceResult obj={obj} toast={toast} />

  const total = 4
  return (
    <div>
      <FlowTop step={step + 1} total={total} onBack={step > 0 ? () => { setErr(''); setStep(step - 1) } : undefined} back="/home" />
      <div className="stack-l">
        <span className="group-title">Конкурентный анализ</span>
        {step === 0 && (
          <div className="stack">
            <label htmlFor="addr" style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: '1.75rem', lineHeight: 1.2 }}>Где находится квартира?</label>
            <input id="addr" className="input input-xl" value={f.address} onChange={set('address')} placeholder="Город, улица, дом" autoComplete="street-address" onKeyDown={(e) => e.key === 'Enter' && next()} />
            <span className="hint">Например: Москва, ул. Лесная, 12. Анализ работает для многоквартирных домов.</span>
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
            <span className="hint">Можно пропустить, если цены ещё нет. Тогда просто покажем похожие квартиры и их цены.</span>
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
            <button className="btn btn-gold btn-xl" onClick={() => run(true)}>Сделать анализ</button>
            {!f.price && <span className="hint center">Без цены собственника тоже можно</span>}
          </>
        )}
      </div>
      {noTokens > 0 && <NoTokens need={noTokens} onClose={() => setNoTokens(0)} />}
    </div>
  )
}

function ownerText(obj, r) {
  const lines = [
    `Собрал(а) ${r.count} ${plural(r.count, 'похожую квартиру', 'похожие квартиры', 'похожих квартир')} рядом с вашей: ${obj.address}, ${String(obj.area).replace('.', ',')} м².`,
    `Цены от ${mln(r.min)} до ${mln(r.max)} ₽, в середине ${mln(r.median)} ₽.`,
    `Цена за м² от ${rub(r.ppmMin)} до ${rub(r.ppmMax)}.`,
    `Самая дешёвая: ${r.cheapest.address}, ${String(r.cheapest.area).replace('.', ',')} м², ${mln(r.cheapest.price)} ₽.`,
    `Самая дорогая: ${r.priciest.address}, ${String(r.priciest.area).replace('.', ',')} м², ${mln(r.priciest.price)} ₽.`,
    `Больше всего просмотров: ${r.viewed.address}, ${mln(r.viewed.price)} ₽.`
  ]
  if (r.drops) lines.push(`Снижали цену: ${r.drops} из ${r.count}.`)
  if (obj.price) lines.push(`Ваша цена ${mln(obj.price)} ₽. Дешевле неё ${r.below} из ${r.count}.`)
  return lines.join('\n')
}

function Plaque({ tone, label, value, sub }) {
  return (
    <div className={'ca-pl' + (tone ? ' t-' + tone : '')}>
      <span className="ca-pl-l">{label}</span>
      <b className="ca-pl-v">{value}</b>
      {sub && <span className="ca-pl-s">{sub}</span>}
    </div>
  )
}

function PriceResult({ obj, toast }) {
  const r = useMemo(() => analyze(obj), [obj])
  const [all, setAll] = useState(false)
  const txt = ownerText(obj, r)
  const csv = () => downloadBlob(new Blob([csvOf(r, obj)], { type: 'text/csv;charset=utf-8' }), 'winni-konkurentnyj-analiz.csv')
  const pdf = () => { toast('В окне печати выберите «Сохранить как PDF»', 'info'); setTimeout(() => window.print(), 400) }
  const comps = all ? r.comps : r.comps.slice(0, 6)
  const maxP = r.max
  const tagOf = (c) => c === r.cheapest ? ['Дешевле всех', 'g'] : c === r.priciest ? ['Дороже всех', 'r'] : c === r.viewed ? ['Чаще смотрят', 'b'] : c.drop ? [`Снижали на ${String(c.drop).replace('.', ',')}%`, ''] : null
  const sq = (a) => String(a).replace('.', ',') + ' м²'
  return (
    <div>
      <FlowTop back="/home" />
      <div className="stack-l">
        <div className="stack-s">
          <h1>Конкурентный анализ готов</h1>
          <span className="big muted">{obj.address}, {sq(obj.area)}, {obj.floor} этаж</span>
        </div>

        <section className="ca-grid">
          <Plaque tone="g" label="Дешевле всех" value={mln(r.cheapest.price) + ' ₽'} sub={`${r.cheapest.address}, ${sq(r.cheapest.area)}`} />
          <Plaque tone="r" label="Дороже всех" value={mln(r.priciest.price) + ' ₽'} sub={`${r.priciest.address}, ${sq(r.priciest.area)}`} />
          <Plaque tone="b" label="Чаще смотрят" value={fmt(r.viewed.views) + ' просмотров'} sub={`${r.viewed.address}, ${mln(r.viewed.price)} ₽`} />
          <Plaque label="Цена за м²" value={`${th(r.ppmMin)}–${th(r.ppmMax)} тыс. ₽`} sub={`В середине ${th(r.ppmMedian)} тыс. ₽`} />
        </section>

        <section className="card stack-s">
          <p className="big soft">Рядом {r.count} {plural(r.count, 'похожая квартира', 'похожие квартиры', 'похожих квартир')}. Цены от {mln(r.min)} до {mln(r.max)} ₽, в середине {mln(r.median)} ₽.{r.drops ? ` Снижали цену: ${r.drops}.` : ''}</p>
          {obj.price && <p className="big">Цена собственника <b>{mln(obj.price)} ₽</b>. Дешевле неё {r.below} из {r.count}.</p>}
        </section>

        <section className="stack-s">
          <h2>Забрать результат</h2>
          <div className="btns">
          <button className="btn btn-gold btn-xl" onClick={pdf}><Icon name="download" />Отчёт для собственника (PDF)</button>
          <button className="btn btn-line" onClick={() => shareOrCopy({ title: 'Конкурентный анализ', text: txt }, toast)}><Icon name="share" />Отправить собственнику</button>
          <button className="btn btn-soft" onClick={csv}><Icon name="chart" />Таблица для себя (Excel)</button>
          </div>
        </section>

        <details className="card">
          <summary style={{ minHeight: '3rem', display: 'flex', alignItems: 'center', fontWeight: 700, fontSize: '1.1rem', cursor: 'pointer' }}>Текст для собственника</summary>
          <p className="big soft" style={{ whiteSpace: 'pre-line', margin: '.5rem 0 1rem' }}>{txt}</p>
          <button className="btn btn-line btn-block" onClick={() => copyText(txt, toast)}><Icon name="copy" />Скопировать текст</button>
        </details>

        <section className="card stack-s">
          <h2>Похожие квартиры</h2>
          <div className="ca-rows">
            {comps.map((c, i) => {
              const tag = tagOf(c)
              return (
                <div key={i} className="ca-row">
                  <div className="ca-row-l">
                    <b>{mln(c.price)} ₽</b>
                    <span>{c.address}, {sq(c.area)}, {c.floor} эт.</span>
                    {tag && <em className={'ca-tag t-' + tag[1]}>{tag[0]}</em>}
                  </div>
                  <div className="ca-row-r"><span>{rub(c.ppm)} за м²</span><span>{fmt(c.views)} просм.</span></div>
                  <i className="ca-bar"><i style={{ width: Math.round((c.price / maxP) * 100) + '%' }} /></i>
                </div>
              )
            })}
          </div>
          <button className="btn btn-ghost" style={{ alignSelf: 'flex-start', padding: 0 }} onClick={() => setAll(!all)}>{all ? 'Свернуть' : `Показать все ${r.count}`}</button>
        </section>

        <DemoNote>Демо-версия: цифры условные и считаются в браузере. В рабочей версии WINNI берёт реальные объявления ЦИАН рядом с домом.</DemoNote>
        <a className="btn btn-dark btn-xl" href="#/pres">Сделать презентацию объекта<Icon name="right" /></a>
      </div>

      <div className="printable report" aria-hidden="true" style={{ position: 'fixed', left: '-9999px', top: 0, width: '800px' }}>
        <div style={{ padding: '32px', fontFamily: 'var(--font)', color: '#1B1A17' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px solid #E8B84A', paddingBottom: 12 }}>
            <b style={{ fontFamily: 'var(--font-h)', fontSize: 26 }}>Конкурентный анализ</b><span>WINNI · {new Date().toLocaleDateString('ru-RU')}</span>
          </div>
          <p style={{ fontSize: 18, margin: '18px 0 4px' }}><b>{obj.address}</b></p>
          <p style={{ fontSize: 16, margin: 0 }}>{obj.area} м², {obj.floor} этаж{obj.price ? `, цена собственника ${rub(obj.price)}` : ''}</p>
          <div style={{ background: '#E3F1E7', borderRadius: 12, padding: 16, margin: '18px 0' }}>
            <div style={{ fontSize: 15 }}>Цены {r.count} похожих квартир рядом</div>
            <div style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: 30 }}>{rub(r.min)} – {rub(r.max)}</div>
            <div style={{ fontSize: 15 }}>В середине: {rub(r.median)}. Цена за м²: {rub(r.ppmMin)} – {rub(r.ppmMax)}</div>
          </div>
          <p style={{ whiteSpace: 'pre-line', fontSize: 15, lineHeight: 1.5 }}>{txt}</p>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, marginTop: 14 }}>
            <thead><tr style={{ background: '#F2EEE5' }}><th style={{ textAlign: 'left', padding: 6 }}>Адрес</th><th style={{ padding: 6 }}>м²</th><th style={{ padding: 6 }}>Этаж</th><th style={{ textAlign: 'right', padding: 6 }}>Цена</th><th style={{ textAlign: 'right', padding: 6 }}>за м²</th><th style={{ textAlign: 'right', padding: 6 }}>Просмотры</th></tr></thead>
            <tbody>{r.comps.slice(0, 15).map((c, i) => <tr key={i} style={{ borderTop: '1px solid #E4DDCF' }}><td style={{ padding: 6 }}>{c.address}</td><td style={{ textAlign: 'center' }}>{c.area}</td><td style={{ textAlign: 'center' }}>{c.floor}</td><td style={{ textAlign: 'right', padding: 6 }}>{rub(c.price)}</td><td style={{ textAlign: 'right', padding: 6 }}>{rub(c.ppm)}</td><td style={{ textAlign: 'right', padding: 6 }}>{c.views}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
