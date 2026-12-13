import { useEffect, useState } from 'react'
import { useStore, tokensWord, deeds, timesWord, fmt, go, plural } from '../store.jsx'
import { Icon, Modal, useToast } from '../ui.jsx'
import { PLANS, PACKS, SUPPORT_URL } from '../data.js'

const SIZES = [[1, 'Обычный'], [1.12, 'Крупный'], [1.25, 'Очень крупный']]

export default function Cabinet({ query }) {
  const { state, dispatch } = useStore()
  const toast = useToast()
  const [year, setYear] = useState(true)
  const [buy, setBuy] = useState(null)
  const [autopayOff, setAutopayOff] = useState(false)
  const [edit, setEdit] = useState(false)
  const [c, setC] = useState(state.contacts)
  const [notify, setNotify] = useState('normal')
  const plan = PLANS.find((p) => p.id === state.plan.id) || PLANS[0]
  const until = new Date(state.plan.until).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })

  useEffect(() => { if (query?.tab) setTimeout(() => document.getElementById(query.tab)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80) }, [query?.tab])

  const confirmBuy = () => {
    if (buy.kind === 'pack') { dispatch({ type: 'addTokens', tokens: buy.tokens }); toast(`Готово: +${tokensWord(buy.tokens)}`) }
    else { dispatch({ type: 'plan', plan: { id: buy.plan.id, autopay: true }, tokens: state.tokens + buy.plan.tokens }); toast(`Тариф «${buy.plan.name}» подключён`) }
    setBuy(null)
  }

  return (
    <div className="stack-l">
      <h1>Кабинет</h1>

      <section className="card stack-s">
        <div className="row-between"><div><span className="stepline">Ваша визитка</span><h2>{state.contacts.name || state.user?.name || 'Имя пока не указано'}</h2></div><button className="btn btn-ghost" onClick={() => setEdit(!edit)}>{edit ? 'Свернуть' : 'Изменить'}</button></div>
        {!edit && <p className="soft big">{[state.contacts.agency, state.contacts.phone, state.contacts.tg].filter(Boolean).join(' · ') || 'Добавьте телефон и агентство.'}</p>}
        {!edit && <p className="muted">Эти данные сами подставятся в презентации и рекламные картинки.</p>}
        {edit && (
          <form className="stack-s" onSubmit={(e) => { e.preventDefault(); dispatch({ type: 'contacts', value: c }); dispatch({ type: 'userName', name: c.name }); setEdit(false); toast('Сохранено') }}>
            <div className="field"><label htmlFor="cn">Имя и фамилия</label><input id="cn" className="input" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} autoComplete="name" /></div>
            <div className="field"><label htmlFor="ca">Агентство <span className="muted">(необязательно)</span></label><input id="ca" className="input" value={c.agency || ''} onChange={(e) => setC({ ...c, agency: e.target.value })} placeholder="АН «Дом»" autoComplete="organization" /></div>
            <div className="field"><label htmlFor="cp">Телефон для клиентов</label><input id="cp" className="input" type="tel" inputMode="tel" placeholder="+7 900 000-00-00" value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value })} autoComplete="tel" /></div>
            <div className="field"><label htmlFor="ct">Telegram или сайт <span className="muted">(необязательно)</span></label><input id="ct" className="input" value={c.tg || ''} onChange={(e) => setC({ ...c, tg: e.target.value })} placeholder="t.me/irina_realty" /></div>
            <button className="btn btn-gold" type="submit">Сохранить</button>
          </form>
        )}
      </section>

      <section className="card stack-s" id="balance">
        <span className="muted big">Сейчас на счёте</span>
        <b style={{ fontFamily: 'var(--font-h)', fontSize: '2.3rem', lineHeight: 1.1 }}>{tokensWord(state.tokens)}</b>
        {state.plan.id !== 'none' && <span className="muted" style={{ marginTop: '.4rem' }}>Этого хватит примерно на:</span>}
        {state.plan.id !== 'none' && <div>
          {deeds(state.tokens).map((d) => (
            <div key={d.label} className="row-between" style={{ minHeight: '3rem', borderTop: '1px solid var(--line)', fontSize: '1.05rem' }}><span>{d.label}</span><b>{timesWord(d.n)}</b></div>
          ))}
        </div>}
        {(state.gifts.photo > 0 || state.gifts.price > 0) && <div className="card card-cream">{state.plan.id === 'none' ? 'Бесплатно' : 'Плюс бесплатно'}: улучшение фото {timesWord(state.gifts.photo)}, конкурентный анализ {timesWord(state.gifts.price)}.</div>}
        <details>
          <summary style={{ minHeight: '3rem', display: 'flex', alignItems: 'center', fontWeight: 700, color: 'var(--gold-ink)', cursor: 'pointer' }}>Как тратятся токены?</summary>
          <p className="soft big">Каждая функция стоит сколько-то токенов. Цену видно на кнопке до запуска. Если не получилось, токены возвращаются. Токены тарифа обновляются раз в месяц. Докупленные отдельно не сгорают.</p>
        </details>
      </section>

      {state.plan.id === 'none' ? (
      <section className="card card-cream stack-s">
        <b className="big">Подписки пока нет</b>
        <p className="big">Сейчас работает бесплатный старт: {timesWord(state.gifts.photo)} улучшить фото и {timesWord(state.gifts.price)} сделать конкурентный анализ. За просмотр видео о WINNI первый месяц тарифа Стандарт стоит 1 ₽.</p>
        <a className="btn btn-dark" style={{ alignSelf: 'flex-start' }} href="#/home">Как получить месяц за 1 ₽</a>
      </section>
      ) : (
      <section className="card card-cream stack-s">
        <b className="big">Тариф «{plan.name}» до {until}</b>
        {state.plan.autopay
          ? <><p className="big">{until} спишем {fmt(plan.month)} ₽ и продлим ещё на месяц.</p><button className="btn btn-ghost" style={{ alignSelf: 'flex-start', padding: 0 }} onClick={() => setAutopayOff(true)}>Отключить автопродление</button></>
          : <><p className="big">Автопродление выключено. Тариф доработает до {until}.</p><button className="btn btn-dark" style={{ alignSelf: 'flex-start' }} onClick={() => { dispatch({ type: 'plan', plan: { autopay: true } }); toast('Автопродление включено') }}>Включить снова</button></>}
      </section>
      )}

      <section className="stack" id="plans">
        <h2>{state.plan.id === 'none' ? 'Тарифы' : 'Сменить тариф'}</h2>
        <div className="seg" role="group" aria-label="Период оплаты">
          <button className={!year ? 'on' : ''} onClick={() => setYear(false)}>На месяц</button>
          <button className={year ? 'on' : ''} onClick={() => setYear(true)}>На год, дешевле</button>
        </div>
        {year && <p className="soft big">В декабре год стоит как 8 месяцев. Платите один раз, токены приходят каждый месяц.</p>}
        {PLANS.map((p) => (
          <div key={p.id} className="card stack-s" style={p.best ? { border: '3px solid var(--gold-ring)' } : null}>
            <div className="row-between"><h3 style={{ fontSize: '1.45rem' }}>{p.name}</h3>{p.id === state.plan.id ? <span className="badge badge-green">Ваш тариф</span> : p.best && <span className="badge">Советуем</span>}</div>
            <span className="muted">{p.who}</span>
            <div><b style={{ fontFamily: 'var(--font-h)', fontSize: '1.9rem' }}>{fmt(year ? p.year : p.month)} ₽</b> <span className="muted">{year ? `за год, ≈ ${fmt(Math.round(p.year / 12))} ₽ в месяц` : 'в месяц'}</span></div>
            <p className="big">{fmt(p.tokens)} токенов в месяц, это примерно <b>{Math.floor(p.tokens / 8)} фото</b> или <b>{Math.floor(p.tokens / 16)} {plural(Math.floor(p.tokens / 16), 'конкурентный анализ', 'конкурентных анализа', 'конкурентных анализов')}</b></p>
            <button className={'btn ' + (p.best ? 'btn-gold' : 'btn-soft')} onClick={() => setBuy({ kind: 'plan', plan: p, price: year ? p.year : p.month, year })}>Выбрать «{p.name}»</button>
          </div>
        ))}
      </section>

      <section className="card stack" id="topup">
        <div className="stack-s"><h2>Докупить токены</h2><p className="soft big">Если не хватило до конца месяца. Тариф не меняется, купленные токены не сгорают.</p></div>
        <div style={{ display: 'grid', gap: '.6rem', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
          {PACKS.map((p) => (
            <button key={p.tokens} className="choice" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '.2rem' }} onClick={() => setBuy({ kind: 'pack', tokens: p.tokens, price: p.price })}>
              <b style={{ fontSize: '1.25rem' }}>{fmt(p.tokens)} токенов</b>
              <span className="muted">≈ {Math.floor(p.tokens / 8)} фото</span>
              <span style={{ fontWeight: 700, color: 'var(--gold-ink)' }}>{fmt(p.price)} ₽</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card stack" id="settings">
        <h2>Удобство</h2>
        <div className="stack-s">
          <span className="label">Размер текста</span>
          <div className="seg" role="group" aria-label="Размер текста">
            {SIZES.map(([v, l]) => <button key={v} className={state.scale === v ? 'on' : ''} onClick={() => dispatch({ type: 'scale', value: v })} style={{ fontSize: `${v}rem` }}>{l}</button>)}
          </div>
          <p className="soft">Так будет выглядеть текст на всех экранах. Меняется сразу.</p>
        </div>
        <div className="stack-s">
          <span className="label">Сообщения от WINNI</span>
          {[['normal', 'Обычно', 'Готовые работы, оплата и полезные советы'], ['important', 'Только важное', 'Готовые работы и оплата'], ['week', 'Не чаще раза в неделю', 'Советы и акции раз в неделю']].map(([id, t, s]) => (
            <button key={id} className={'choice' + (notify === id ? ' on' : '')} onClick={() => { setNotify(id); toast('Сохранено') }} role="radio" aria-checked={notify === id}>
              <span className="radio" /><span><b>{t}</b><span className="sub">{s}</span></span>
            </button>
          ))}
        </div>
      </section>

      <section className="stack-s">
        <h2>Помощь</h2>
        <div className="list">
          <button className="list-row" onClick={() => { go('/home'); setTimeout(() => dispatch({ type: 'tour', value: 'run' }), 250) }}><Icon name="star" /><span className="grow"><b>Пройти экскурсию заново</b><span className="sub">Покажем, где что находится</span></span></button>
          <a className="list-row" href={SUPPORT_URL} target="_blank" rel="noreferrer"><Icon name="chat" /><span className="grow"><b>Написать в поддержку</b><span className="sub">Ответит живой человек</span></span></a>
          <a className="list-row" href="#/about"><Icon name="info" /><span className="grow"><b>О сервисе и частые вопросы</b></span></a>
        </div>
      </section>

      <div className="stack-s">
        <button className="btn btn-line" onClick={() => { dispatch({ type: 'logout' }); go('/') }}><Icon name="logout" />Выйти</button>
        <button className="btn btn-ghost" onClick={() => { localStorage.clear(); dispatch({ type: 'reset' }); go('/') }}>Сбросить демо и начать как новый пользователь</button>
      </div>

      {buy && (
        <Modal title="Проверьте перед оплатой" onClose={() => setBuy(null)}>
          <div className="stack">
            <div className="card stack-s">
              {buy.kind === 'pack'
                ? <><div className="row-between big"><span>Пакет</span><b>{tokensWord(buy.tokens)}</b></div><div className="row-between big"><span>К оплате</span><b>{fmt(buy.price)} ₽</b></div><p className="soft">Разовая покупка. Тариф и дата платежа не меняются.</p></>
                : <><div className="row-between big"><span>Тариф</span><b>{buy.plan.name}, {buy.year ? 'год' : 'месяц'}</b></div><div className="row-between big"><span>К оплате</span><b>{fmt(buy.price)} ₽</b></div><p className="soft">Подписка продлевается сама. Отключить можно в любой момент здесь, в Кабинете.</p></>}
            </div>
            <div className="demo-note"><Icon name="info" size={20} />Демо-версия: деньги не списываются, токены начислятся сразу.</div>
            <button className="btn btn-gold btn-xl" onClick={confirmBuy}>Оплатить {fmt(buy.price)} ₽</button>
            <button className="btn btn-line" onClick={() => setBuy(null)}>Отмена</button>
          </div>
        </Modal>
      )}
      {autopayOff && (
        <Modal title="Отключить автопродление?" onClose={() => setAutopayOff(false)}>
          <div className="stack">
            <p className="big">Тариф доработает до {until}. После этого новые токены не придут, но ваши работы сохранятся.</p>
            <button className="btn btn-gold btn-xl" onClick={() => setAutopayOff(false)}>Оставить автопродление</button>
            <button className="btn btn-line" onClick={() => { dispatch({ type: 'plan', plan: { autopay: false } }); setAutopayOff(false); toast('Автопродление отключено') }}>Да, отключить</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
