import { useEffect, useState } from 'react'
import { useStore } from '../../store.jsx'
import { Icon } from '../../ui.jsx'
import { FnIcon } from '../landing/fnIcons.jsx'
import { WorkRow } from '../Works.jsx'
import { greet, useJourney, FirstPhoto, PriceFirst, VideoBonus, TrialCard, FnList, LessonLink, Steps, Focus, KEY_FN } from './kit.jsx'

// Вариант 1 «Одна задача»: после входа один вопрос, сразу первая работа, потом подарок.
// На главной всегда виден только один следующий шаг.

function Question({ onPick }) {
  const { state } = useStore()
  return (
    <div className="st-q">
      <h1 className="st-h1">Что нужно сделать сейчас?</h1>
      <p className="st-lead">Выберите одно. Остальное покажем потом.</p>
      <div className="st-q-cards">
        <button type="button" className="st-q-card" onClick={() => onPick('photo')}>
          <span className="ico"><FnIcon to="/photo" size={30} /></span>
          <b>Улучшить фото объекта</b>
          <span>Тёмное, с водяным знаком или пасмурное фото станет аккуратным</span>
          <em>Бесплатно: {state.gifts.photo} фото</em>
        </button>
        <button type="button" className="st-q-card" onClick={() => onPick('price')}>
          <span className="ico"><FnIcon to="/price" size={30} /></span>
          <b>Конкурентный анализ</b>
          <span>Похожие квартиры рядом с ценами, отчёт для собственника</span>
          <em>Бесплатно: {state.gifts.price} анализа</em>
        </button>
      </div>
    </div>
  )
}

function FirstRun({ close }) {
  const { state, dispatch } = useStore()
  const o = state.onb
  const [stage, setStage] = useState(o.task ? 'task' : 'q')
  const pick = (task) => { dispatch({ type: 'onb', value: { task } }); setStage('task') }
  const doneBtn = <button type="button" className="st-btn st-btn-gold st-btn-xl" onClick={() => setStage('gift')}>Дальше<Icon name="right" size={20} /></button>
  return (
    <Focus onClose={close} closeLabel={stage === 'gift' ? 'На главную' : 'Пропустить'}>
      {stage === 'q' && <Question onPick={pick} />}
      {stage === 'task' && (
        <div className="st-task">
          <button type="button" className="st-back" onClick={() => setStage('q')}><Icon name="left" size={18} />Другая задача</button>
          <h1 className="st-h1">{o.task === 'price' ? 'Конкурентный анализ' : 'Улучшение фото объекта'}</h1>
          <p className="st-lead">{o.task === 'price' ? 'Напишите адрес и площадь. WINNI найдёт похожие квартиры рядом и сравнит цены.' : 'Загрузите фото квартиры или дома. WINNI выровняет свет и цвета.'}</p>
          {o.task === 'price'
            ? <PriceFirst next={doneBtn} />
            : <FirstPhoto next={({ sample, again }) => (
                <div className="st-row">
                  {doneBtn}
                  {sample && <button type="button" className="st-btn st-btn-line" onClick={again}>Попробовать на своём фото</button>}
                </div>
              )} />}
          <LessonLink id={o.task === 'price' ? 'price' : 'photo'} label="Посмотреть, как это работает" />
        </div>
      )}
      {stage === 'gift' && (
        <div className="st-gift">
          <span className="st-kicker"><Icon name="gift" size={18} />Подарок за первую работу</span>
          <h1 className="st-h1">Месяц всех функций за 1 ₽</h1>
          <p className="st-lead">Посмотрите видео о WINNI. После него откроется тариф Стандарт за 1 ₽ на первый месяц.</p>
          {o.video
            ? <div className="st-gift-solo"><VideoBonus /><TrialCard /></div>
            : <div className="st-gift-grid"><VideoBonus title="Видео о WINNI" /><TrialCard /></div>}
          {o.trial === 'active' && <button type="button" className="st-btn st-btn-gold st-btn-xl" onClick={close}>Перейти на главную</button>}
        </div>
      )}
    </Focus>
  )
}

function NextCard() {
  const { state } = useStore()
  const o = state.onb
  const { steps, next } = useJourney()
  // показанный шаг меняется по кнопке «Дальше», чтобы результат не пропадал сразу после работы
  const [pin, setPin] = useState(next?.id || 'done')
  useEffect(() => { if (pin === 'video' && o.video) setPin('trial') }, [o.video])
  const advance = () => setPin(steps.find((s) => !s.done)?.id || 'done')
  const more = <button type="button" className="st-btn st-btn-gold" onClick={advance}>Дальше<Icon name="right" size={18} /></button>
  if (pin === 'done') return (
    <section className="st-card st-next">
      <span className="st-kicker"><Icon name="check" size={16} stroke={3} />Старт пройден</span>
      <h2 className="st-h2">Что сделать дальше</h2>
      <FnList cols={2} />
    </section>
  )
  if (pin === 'photo') return (
    <section className="st-card st-next">
      <span className="st-kicker">Следующий шаг</span>
      <h2 className="st-h2">Сделайте первую работу</h2>
      <p className="st-lead">Начните с фото: это бесплатно.</p>
      <FirstPhoto compact next={({ sample, again }) => <div className="st-row">{more}{sample && <button type="button" className="st-btn st-btn-line" onClick={again}>На своём фото</button>}</div>} />
    </section>
  )
  if (pin === 'video') return (
    <section className="st-card st-next">
      <span className="st-kicker">Следующий шаг</span>
      <h2 className="st-h2">Посмотрите видео и получите месяц за 1 ₽</h2>
      <VideoBonus title="Видео о WINNI" />
    </section>
  )
  return (
    <section className="st-card st-next">
      <span className="st-kicker">Следующий шаг</span>
      <h2 className="st-h2">{o.trial === 'active' ? 'Готово, Стандарт подключён' : 'Подключите Стандарт за 1 ₽'}</h2>
      <TrialCard />
      {o.trial === 'active' && more}
    </section>
  )
}

export default function S1() {
  const { state, dispatch } = useStore()
  const o = state.onb
  const [focus, setFocus] = useState(!o.seen1)
  const close = () => { dispatch({ type: 'onb', value: { seen1: true } }); setFocus(false) }
  return (
    <div className="st st-home">
      <div className="st-hello">
        <h1 className="st-h1">{greet()}!</h1>
        <Steps dense />
      </div>
      <NextCard key={focus ? 'focus' : 'home'} />
      <section className="st-sec">
        <h2 className="st-h3">Все функции</h2>
        <FnList items={KEY_FN} cols={2} />
        <a className="st-link" href="#/services">Ещё функции<Icon name="right" size={16} /></a>
      </section>
      {state.works.length > 0 && (
        <section className="st-sec">
          <div className="st-row-between"><h2 className="st-h3">Мои работы</h2><a className="st-link" href="#/works">Все</a></div>
          {state.works.slice(0, 3).map((w) => <WorkRow key={w.id} w={w} />)}
        </section>
      )}
      {focus && <FirstRun close={close} />}
    </div>
  )
}
