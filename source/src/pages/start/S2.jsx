import { useState } from 'react'
import { useStore } from '../../store.jsx'
import { Icon, BeforeAfter } from '../../ui.jsx'
import { FnIcon } from '../landing/fnIcons.jsx'
import { greet, SAMPLES, Working, FileButton, FirstPhoto, VideoBonus, TrialCard, FnList, Steps, Focus, LessonLink, NEXT_FN } from './kit.jsx'

// Вариант 2 «Пример сразу»: после входа ничего не надо выбирать. На экране уже лежит тёмное фото
// и одна кнопка. Человек видит результат раньше, чем успевает разобраться в меню.

function Demo({ onOwn, onSkip }) {
  const { state } = useStore()
  const [phase, setPhase] = useState('intro')
  const s = SAMPLES[0]
  if (phase === 'intro') return (
    <div className="st-demo">
      <h1 className="st-h1">Нажмите кнопку и посмотрите, что сделает WINNI</h1>
      <div className="st-hero-photo">
        <img src={s.before} alt="Тёмное фото комнаты" />
        <span className="st-tag">Обычное фото с телефона</span>
        <button type="button" className="st-btn st-btn-gold st-btn-xl st-float" onClick={() => setPhase('work')}><FnIcon to="/photo" size={22} />Улучшить фото</button>
      </div>
    </div>
  )
  if (phase === 'work') return (
    <div className="st-demo">
      <h1 className="st-h1">WINNI улучшает фото</h1>
      <Working img={s.before} steps={['Выравниваю свет', 'Убираю лишнее', 'Проверяю цвета']} done={() => setPhase('done')} />
    </div>
  )
  return (
    <div className="st-demo">
      <h1 className="st-h1">Готово. Сравните до и после</h1>
      <BeforeAfter before={s.before} after={s.after} ratio="4 / 3" />
      <div className="st-sheet-dark">
        <b>Теперь на вашем фото</b>
        <p>Бесплатно {state.gifts.photo} фото. Квартира, дом, двор: подойдёт обычный снимок.</p>
        <div className="st-row">
          <FileButton className="st-btn st-btn-gold st-btn-xl" onFile={onOwn}><Icon name="gallery" />Загрузить своё фото</FileButton>
          <button type="button" className="st-btn st-btn-line" onClick={onSkip}>Позже</button>
        </div>
      </div>
    </div>
  )
}

function FirstRun({ close }) {
  const { state } = useStore()
  const o = state.onb
  const [stage, setStage] = useState('demo')
  const [own, setOwn] = useState(null)
  return (
    <Focus onClose={close} closeLabel={stage === 'gift' ? 'На главную' : 'Пропустить'}>
      {stage === 'demo' && <Demo onOwn={(f) => { setOwn(f); setStage('own') }} onSkip={() => setStage('gift')} />}
      {stage === 'own' && (
        <div className="st-demo">
          <h1 className="st-h1">Ваше первое фото</h1>
          <FirstPhoto initial={own} next={<button type="button" className="st-btn st-btn-gold st-btn-xl" onClick={() => setStage('gift')}>Дальше<Icon name="right" size={20} /></button>} />
        </div>
      )}
      {stage === 'gift' && (
        <div className="st-gift">
          <span className="st-kicker"><Icon name="gift" size={18} />Подарок</span>
          <h1 className="st-h1">Месяц всех функций за 1 ₽</h1>
          <p className="st-lead">Посмотрите видео о WINNI, и тариф Стандарт на первый месяц будет стоить 1 ₽.</p>
          {o.video
            ? <div className="st-gift-solo"><VideoBonus /><TrialCard /></div>
            : <div className="st-gift-grid"><VideoBonus title="Видео о WINNI" /><TrialCard /></div>}
          {state.onb.trial === 'active' && <button type="button" className="st-btn st-btn-gold st-btn-xl" onClick={close}>Перейти на главную</button>}
        </div>
      )}
    </Focus>
  )
}

export default function S2() {
  const { state, dispatch } = useStore()
  const o = state.onb
  const [focus, setFocus] = useState(!o.seen2)
  const close = () => { dispatch({ type: 'onb', value: { seen2: true } }); setFocus(false) }
  const t = o.trial
  return (
    <div className="st st-home">
      <div className="st-hello">
        <h1 className="st-h1">{greet()}!</h1>
        <Steps dense />
      </div>
      <div className="st-split">
        <section className="st-card">
          <div className="st-row-between"><h2 className="st-h2">Улучшение фото объекта</h2><LessonLink id="photo" /></div>
          <FirstPhoto compact next={({ again }) => <button type="button" className="st-btn st-btn-line" onClick={again}>Улучшить ещё фото</button>} />
        </section>
        <aside className="st-side">
          {t === 'active'
            ? <section className="st-card"><TrialCard /></section>
            : !o.video
              ? <section className="st-card"><span className="st-kicker"><Icon name="gift" size={16} />Подарок</span><VideoBonus title="Месяц Стандарта за 1 ₽" compact /></section>
              : <section className="st-card"><TrialCard compact /></section>}
        </aside>
      </div>
      <section className="st-sec">
        <h2 className="st-h3">{t === 'active' ? 'Что ещё умеет WINNI' : 'Другие функции'}</h2>
        <FnList items={[{ to: '/price', title: 'Конкурентный анализ', free: 'price', sub: 'Похожие квартиры рядом с ценами' }, ...NEXT_FN]} cols={2} />
      </section>
      {focus && <FirstRun close={close} />}
    </div>
  )
}
