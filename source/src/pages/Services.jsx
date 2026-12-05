import { useMemo, useState } from 'react'
import { SERVICES, GROUPS, SEARCH_WORDS } from '../data.js'
import { Icon, VoiceButton } from '../ui.jsx'
import { tokensWord } from '../store.jsx'

export function priceLabel(s) {
  if (s.costText) return s.costText
  if (!s.cost) return 'Бесплатно'
  return tokensWord(s.cost)
}

export default function Services() {
  const [q, setQ] = useState('')
  const found = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return null
    const words = t.split(/\s+/).filter((w) => w.length > 2).map((w) => w.slice(0, Math.max(3, w.length - 2)))
    return SERVICES.filter((s) => {
      const hay = (s.title + ' ' + s.sub + ' ' + (SEARCH_WORDS[s.id] || '')).toLowerCase()
      return words.some((w) => hay.includes(w))
    })
  }, [q])

  const Row = ({ s }) => (
    <a className="list-row" href={'#' + s.route}>
      <span className="ico" style={{ flex: 'none', width: '2.8rem', height: '2.8rem', borderRadius: 14, background: 'var(--cream)', color: 'var(--gold-ink)', display: 'grid', placeItems: 'center' }}><Icon name={s.icon} size={24} /></span>
      <span className="grow"><b>{s.title}</b><span className="sub">{s.sub}</span><span className="price" style={!s.cost && !s.costText ? { color: 'var(--green)' } : null}>{priceLabel(s)}</span></span>
      <Icon name="right" stroke={2.6} style={{ color: 'var(--muted)', flex: 'none' }} />
    </a>
  )

  return (
    <div className="stack-l">
      <div className="stack-s">
        <h1>Все функции</h1>
        <p className="big muted">Напишите или скажите, что нужно сделать. Или выберите из списка.</p>
      </div>
      <div className="stack-s">
        <label className="row" style={{ background: '#0D1016', border: '1.5px solid var(--line-2)', borderRadius: 18, padding: '0 1rem', minHeight: '3.7rem' }}>
          <Icon name="search" style={{ color: 'var(--muted)' }} />
          <input className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Например: убрать надпись с фото" aria-label="Что нужно сделать" style={{ border: 0, outline: 0, fontSize: '1.1rem', minHeight: '3.4rem', background: 'transparent', color: 'var(--text)' }} />
          {q && <button className="close" style={{ width: '2.6rem', height: '2.6rem' }} onClick={() => setQ('')} aria-label="Очистить"><Icon name="x" size={20} /></button>}
        </label>
        <VoiceButton onText={setQ} label="Сказать голосом" />
      </div>

      {found && (
        <section className="stack-s">
          <h2 className="group-title">{found.length ? 'Нашлось' : 'Ничего не нашлось'}</h2>
          {found.length ? <div className="list">{found.map((s) => <Row key={s.id} s={s} />)}</div> : <p className="big soft">Попробуйте сказать иначе, например «фото», «цена», «пост». Или напишите нам через «Помощь».</p>}
        </section>
      )}

      {!found && GROUPS.map((g) => (
        <section key={g.id} className="stack-s">
          <h2 className="group-title">{g.title}</h2>
          <div className="list">{SERVICES.filter((s) => s.group === g.id).map((s) => <Row key={s.id} s={s} />)}</div>
        </section>
      ))}
    </div>
  )
}
