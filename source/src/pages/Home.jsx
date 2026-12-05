import { useStore, tokensWord, deeds, timesWord, plural } from '../store.jsx'
import { Icon, Promo } from '../ui.jsx'
import { SERVICES, LESSONS } from '../data.js'
import { WorkRow } from './Works.jsx'

function greet() {
  const h = new Date().getHours()
  if (h < 5) return 'Доброй ночи'
  if (h < 12) return 'Доброе утро'
  if (h < 18) return 'Добрый день'
  return 'Добрый вечер'
}

function FirstSteps() {
  const { state, dispatch } = useStore()
  if (state.hints.firstSteps) return null
  const mine = (t) => state.works.some((w) => w.type === t && !w.id.startsWith('w-sample'))
  const steps = [
    { done: mine('photo'), title: 'Улучшите первое фото', sub: 'Бесплатно, около минуты', to: '#/photo' },
    { done: mine('price'), title: 'Оцените цену квартиры', sub: 'Бесплатно, 4 простых вопроса', to: '#/price' },
    { done: !!state.watched.intro, title: 'Посмотрите видео о WINNI', sub: 'Одна минута, с субтитрами', to: '#/learn?play=intro' }
  ]
  const n = steps.filter((x) => x.done).length
  const next = steps.findIndex((x) => !x.done)
  if (n === steps.length) return (
    <section className="card card-green row-between wrap">
      <b className="big row"><Icon name="check" stroke={3} />Первые шаги пройдены. Вы молодец!</b>
      <button className="btn btn-ghost" onClick={() => dispatch({ type: 'hint', id: 'firstSteps' })}>Скрыть</button>
    </section>
  )
  return (
    <section className="card stack-s" aria-label="Первые шаги">
      <div className="row-between">
        <div><span className="stepline">Первые шаги · {n} из {steps.length}</span><h2 style={{ marginTop: '.2rem' }}>С чего начать</h2></div>
        <button className="btn btn-ghost" onClick={() => dispatch({ type: 'hint', id: 'firstSteps' })}>Скрыть</button>
      </div>
      <div className="progress" aria-hidden="true">{steps.map((x, i) => <span key={i} className={x.done ? 'on' : ''} />)}</div>
      <div>
        {steps.map((x, i) => (
          <a key={i} href={x.to} className={'check-step' + (x.done ? ' done' : i === next ? ' next' : '')}>
            <span className="num">{x.done ? <Icon name="check" size={18} stroke={3} /> : i + 1}</span>
            <span className="grow"><b className="big">{x.title}</b><br /><span className="muted small">{x.sub}</span></span>
            {i === next && <span className="btn btn-gold pulse" style={{ minHeight: '2.6rem', padding: '.3rem .9rem', fontSize: '.95rem' }}>Начать</span>}
          </a>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  const { state, dispatch } = useStore()
  const main = SERVICES.filter((s) => s.main)
  const d = deeds(state.tokens)
  const gifts = state.gifts.photo + state.gifts.price
  const learned = LESSONS.filter((l) => state.watched[l.id]).length
  return (
    <div className="stack-l">
      <div className="stack-s">
        <h1>{greet()}, {state.user?.name}!</h1>
        <p className="big muted">Что сделаем сегодня?</p>
      </div>

      <FirstSteps />
      {!state.hints.promo && <Promo onClose={() => dispatch({ type: 'hint', id: 'promo' })} />}

      <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))' }}>
        <section className="card stack-s" data-tour="balance" aria-label="Баланс">
          <div className="row-between"><span className="muted big">Ваш баланс</span><a href="#/cabinet?tab=topup" style={{ fontWeight: 700 }}>Пополнить</a></div>
          <b style={{ fontFamily: 'var(--font-h)', fontSize: '2.2rem', lineHeight: 1.1 }}>{tokensWord(state.tokens)}</b>
          <span className="muted">Этого хватит примерно на:</span>
          <div className="row wrap" style={{ gap: '.5rem' }}>
            <span className="pill">{d[0].n} фото</span>
            <span className="pill">{d[1].n} {plural(d[1].n, 'оценку', 'оценки', 'оценок')} цены</span>
            <span className="pill">{d[3].n} {plural(d[3].n, 'пост', 'поста', 'постов')}</span>
          </div>
        </section>
        {gifts > 0 ? (
          <section className="card card-cream stack-s">
            <div className="row"><Icon name="gift" size={30} style={{ color: 'var(--gold-ink)' }} /><b className="big">Ваши подарки</b></div>
            <p className="big">Бесплатно: <b>{timesWord(state.gifts.photo)}</b> улучшить фото и <b>{timesWord(state.gifts.price)}</b> оценить цену.</p>
            <a className="btn btn-dark" href="#/photo" style={{ alignSelf: 'flex-start' }}>Использовать</a>
          </section>
        ) : (
          <section className="card card-cream stack-s">
            <div className="row"><Icon name="lesson" size={30} style={{ color: 'var(--gold-ink)' }} /><b className="big">Видеоуроки</b></div>
            <p className="big">Посмотрено {learned} из {LESSONS.length}. Каждый урок около минуты.</p>
            <a className="btn btn-dark" href="#/learn" style={{ alignSelf: 'flex-start' }}>Смотреть</a>
          </section>
        )}
      </div>

      <section className="stack" aria-labelledby="main-tasks">
        <h2 id="main-tasks">Главные дела</h2>
        <div className="tasks" data-tour="tasks">
          {main.map((s) => (
            <a key={s.id} className="task" href={'#' + s.route}>
              <span className="ico"><Icon name={s.icon} size={30} /></span>
              <span className="grow"><b>{s.title}</b><span className="sub">{s.sub}</span></span>
              <Icon name="right" className="chev" stroke={2.6} />
            </a>
          ))}
        </div>
        <a className="btn btn-line btn-block" href="#/services">Все функции (ещё {SERVICES.length - main.length})</a>
      </section>

      <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', alignItems: 'start' }}>
        <section className="stack-s">
          <div className="row-between"><h2>Последние работы</h2><a href="#/works" style={{ fontWeight: 700 }}>Все</a></div>
          {state.works.length === 0 && <p className="muted big">Здесь появится всё, что вы сделаете.</p>}
          {state.works.slice(0, 3).map((w) => <WorkRow key={w.id} w={w} />)}
        </section>
        <section className="card stack-s" data-tour="learn">
          <h2>Учимся за минуту</h2>
          <p className="soft">Короткие видео с субтитрами. Можно смотреть без звука.</p>
          {LESSONS.slice(0, 3).map((l) => (
            <a key={l.id} className="row" href={'#/learn?play=' + l.id} style={{ minHeight: '3.2rem', textDecoration: 'none', color: 'var(--text)', fontWeight: 600 }}>
              <span style={{ width: '2.5rem', height: '2.5rem', borderRadius: '50%', background: state.watched[l.id] ? 'var(--green)' : 'var(--gold-grad)', color: 'var(--on-gold)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={state.watched[l.id] ? 'check' : 'play'} size={18} stroke={2.8} /></span>
              <span className="grow">{l.title}</span>
            </a>
          ))}
          <a href="#/learn" style={{ fontWeight: 700 }}>Все уроки</a>
        </section>
      </div>
    </div>
  )
}
