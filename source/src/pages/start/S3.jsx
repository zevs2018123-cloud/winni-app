import { useEffect, useState } from 'react'
import { useStore } from '../../store.jsx'
import { Icon } from '../../ui.jsx'
import { SUPPORT_URL } from '../../data.js'
import { greet, useJourney, FirstPhoto, PriceFirst, VideoBonus, TrialCard, FnList, LessonLink } from './kit.jsx'

// Вариант 3 «Маршрут»: путь из пяти шагов прямо на главной. Каждый шаг раскрывается
// на месте и делается здесь же, без переходов. Пройденные шаги сворачиваются с галочкой.

function Ring({ n, total }) {
  const r = 26, c = 2 * Math.PI * r
  return (
    <div className="st-ring" aria-label={`Пройдено ${n} из ${total}`}>
      <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r={r} className="bg" /><circle cx="32" cy="32" r={r} className="fg" style={{ strokeDasharray: c, strokeDashoffset: c * (1 - n / total) }} /></svg>
      <b>{n}<span>/{total}</span></b>
    </div>
  )
}

export default function S3() {
  const { state } = useStore()
  const { steps, n, total } = useJourney(true)
  const firstOpen = steps.find((s) => !s.done)?.id
  // открытый шаг не меняется сам, пока человек смотрит результат: дальше только по кнопке
  const [open, setOpen] = useState(() => firstOpen || 'none')
  const goNext = () => setOpen(steps.find((s) => !s.done)?.id || 'none')
  useEffect(() => { if (open === 'video' && state.onb.video) setOpen('trial') }, [state.onb.video])
  const cur = open === 'none' ? null : open
  const nextBtn = <button type="button" className="st-btn st-btn-gold" onClick={goNext}>Следующий шаг<Icon name="right" size={18} /></button>
  const body = (id) => {
    if (id === 'photo') return <><FirstPhoto compact next={({ sample, again }) => <div className="st-row">{nextBtn}{sample && <button type="button" className="st-btn st-btn-line" onClick={again}>На своём фото</button>}</div>} /><LessonLink id="photo" /></>
    if (id === 'price') return <><PriceFirst next={nextBtn} /><LessonLink id="price" /></>
    if (id === 'video') return <VideoBonus title="Видео о WINNI" />
    if (id === 'trial') return <TrialCard />
    return null
  }
  return (
    <div className="st st-home">
      <div className="st-path-head">
        <div>
          <h1 className="st-h1">{greet()}!</h1>
          <p className="st-lead">{n < total ? 'Пройдите шаги по порядку, и WINNI готов к работе. Каждый шаг делается прямо здесь.' : 'Старт пройден. Все функции открыты.'}</p>
        </div>
        <Ring n={n} total={total} />
      </div>
      <div className="st-split">
        <ol className="st-path">
          {steps.map((s, k) => {
            const isOpen = cur === s.id && s.id !== 'account'
            return (
              <li key={s.id} className={(s.done ? 'done' : '') + (isOpen ? ' open' : '') + (s.id === firstOpen ? ' now' : '')}>
                <button type="button" className="st-node" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? 'none' : s.id)} disabled={s.id === 'account'}>
                  <span className="dot">{s.done ? <Icon name="check" size={18} stroke={3.2} /> : k + 1}</span>
                  <span className="t"><b>{s.title}</b><em>{s.done ? 'Готово' : s.sub}</em></span>
                  {s.id === 'trial' && !s.done && <span className="st-pill-gold">1 ₽</span>}
                  {(s.id === 'photo' || s.id === 'price') && !s.done && <span className="st-pill">Бесплатно</span>}
                </button>
                {isOpen && <div className="st-node-body">{body(s.id)}</div>}
              </li>
            )
          })}
        </ol>
        <aside className="st-side">
          {n === total ? (
            <section className="st-card"><h2 className="st-h3">Что сделать дальше</h2><FnList /></section>
          ) : (
            <section className="st-card st-goal">
              <span className="st-kicker"><Icon name="gift" size={16} />В конце пути</span>
              <b className="st-goal-h">Стандарт на месяц за 1 ₽</b>
              <ul className="st-ticks"><li>Все функции WINNI</li><li>250 токенов на месяц</li><li>Откроется после видео о WINNI</li></ul>
            </section>
          )}
          <section className="st-card st-help">
            <b>Что-то непонятно?</b>
            <p>Напишите нам в Telegram. Ответит живой человек.</p>
            <a className="st-btn st-btn-line" href={SUPPORT_URL} target="_blank" rel="noreferrer"><Icon name="send" size={18} />Написать в поддержку</a>
          </section>
        </aside>
      </div>
    </div>
  )
}
