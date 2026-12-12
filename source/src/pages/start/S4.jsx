import { useEffect, useRef, useState } from 'react'
import { useStore, uid, go } from '../../store.jsx'
import { Icon } from '../../ui.jsx'
import { greet, FirstPhoto, ReportCard, VideoBonus, TrialCard, FileButton, SAMPLES, useJourney } from './kit.jsx'

// Вариант 4 «Помощник»: знакомый всем формат переписки, как в Telegram.
// Отвечать можно только кнопками, печатать почти ничего не нужно. Первая работа делается прямо в чате.

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const EXAMPLE_ADDR = 'Москва, Профсоюзная ул., 54 м²'

export default function S4() {
  const { state, dispatch } = useStore()
  const [msgs, setMsgs] = useState([])
  const [typing, setTyping] = useState(false)
  const [replies, setReplies] = useState([])
  const [askAddr, setAskAddr] = useState(false)
  const [addr, setAddr] = useState('')
  const stage = useRef('start')
  const box = useRef(null)
  const alive = useRef(true)
  const S = useRef(state); S.current = state // обработчики в кнопках читают свежее состояние
  const { next } = useJourney()

  const push = (m) => setMsgs((l) => [...l, { id: uid(), ...m }])
  const me = (text, extra) => { setReplies([]); setAskAddr(false); push({ who: 'me', text, ...extra }) }
  const bot = async (items, nextReplies = [], opt = {}) => {
    setReplies([])
    for (const it of items) {
      if (!alive.current) return
      setTyping(true); await wait(opt.slow ? 1400 : 650); if (!alive.current) return
      setTyping(false)
      push(typeof it === 'string' ? { who: 'bot', text: it } : { who: 'bot', node: it })
      await wait(160)
    }
    if (alive.current) setReplies(nextReplies)
  }

  const R = {
    photo: { label: 'Улучшить фото объекта', primary: true, act: () => photo() },
    price: { label: 'Конкурентный анализ', act: () => price() },
    about: { label: 'Что ты умеешь?', act: () => about() },
    next: { label: 'Что дальше?', primary: true, act: () => gift() }
  }

  const start = () => {
    const o = S.current.onb
    if (o.trial === 'active') return bot([`${greet()}! Стандарт подключён, на балансе ${S.current.tokens} токенов.`, 'Что сделаем?'], fnReplies())
    if (o.photo || o.price) return bot([`${greet()}! Продолжим с того места, где остановились.`], o.video ? [{ label: 'Подключить за 1 ₽', primary: true, act: () => trial() }] : [R.next, R.photo])
    bot([`${greet()}! Я WINNI, помощник риелтора.`, 'Помогу сделать первую работу прямо здесь, в этом окне. С чего начнём?'], [R.photo, R.price, R.about])
  }
  const about = () => {
    me('Что ты умеешь?')
    bot(['Улучшаю фото объектов, делаю конкурентный анализ, описание объекта, презентации и посты для соцсетей.', `Бесплатно можно попробовать улучшение фото и конкурентный анализ, по ${S.current.gifts.photo} раза.`], [R.photo, R.price])
  }
  const photo = () => {
    me('Улучшить фото объекта')
    stage.current = 'photo'
    bot(['Пришлите фото квартиры или дома. Подойдёт обычный снимок с телефона.'], [{ label: 'Загрузить фото', primary: true, file: true }, { label: 'Взять пример', act: () => photoRun({ ...SAMPLES[0], sample: true }) }])
  }
  const photoRun = (item) => {
    me(null, { img: item.sample ? item.before : item.url, caption: item.sample ? 'Пример: тёмная комната' : null })
    bot([<FirstPhoto key={uid()} initial={item} next={null} quiet onDone={(r) => photoDone(r)} />])
  }
  const photoDone = (r) => {
    bot([r.sample ? 'Готово. Это пример, он не тратит бесплатные попытки.' : 'Готово. Фото сохранено в «Мои работы».'], r.sample ? [{ label: 'Загрузить своё фото', primary: true, file: true }, R.next] : [R.next, { label: 'Ещё фото', act: () => photo() }])
  }
  const price = () => {
    me('Конкурентный анализ')
    bot(['Напишите адрес и площадь квартиры. Этаж и свою цену можно не указывать.', `Например: ${EXAMPLE_ADDR}`], [{ label: 'Взять пример', act: () => priceRun(EXAMPLE_ADDR) }])
    setTimeout(() => alive.current && setAskAddr(true), 1500)
  }
  const priceRun = async (a) => {
    me(a)
    await bot(['Ищу похожие квартиры рядом и сравниваю цены…'], [], { slow: true })
    dispatch({ type: 'onb', value: { price: true } })
    dispatch({ type: 'spend', tokens: 0, gift: 'price', giftCount: 1 })
    dispatch({ type: 'addWork', work: { id: uid(), type: 'price', title: 'Конкурентный анализ, ' + a.split(',').slice(0, 2).join(','), date: Date.now(), data: { city: 'Москва', address: a, area: 54, floor: 7, price: 14300000 } } })
    bot([<ReportCard key={uid()} addr={a} />, 'Отчёт сохранён в «Мои работы». Полный PDF и таблицу Excel делает раздел «Конкурентный анализ».'], [R.next, R.photo])
  }
  const gift = () => {
    me('Что дальше?')
    stage.current = 'video'
    if (S.current.onb.video) return trial(true)
    bot(['У меня для вас подарок.', 'Посмотрите видео о WINNI, и первый месяц тарифа Стандарт будет стоить 1 ₽ вместо 399 ₽.', <VideoBonus key="v" title="Видео о WINNI" compact />])
  }
  const trial = (silent) => {
    if (!silent) me('Подключить за 1 ₽')
    stage.current = 'trial'
    bot(['Подписка за 1 ₽ открыта.', <TrialCard key="t" />])
  }
  const fnReplies = () => [
    { label: 'Презентация объекта', act: () => go('/pres') },
    { label: 'Описание объекта', act: () => go('/house') },
    { label: 'Пост для соцсетей', act: () => go('/post') }
  ]

  // события из карточек внутри чата: видео просмотрено, подписка подключена
  useEffect(() => { if (stage.current === 'video' && state.onb.video) { stage.current = 'trial'; bot(['Спасибо, что посмотрели!', 'Подписка за 1 ₽ открыта.', <TrialCard key="t2" />]) } }, [state.onb.video])
  useEffect(() => { if (stage.current === 'trial' && state.onb.trial === 'active') { stage.current = 'done'; bot([`Стандарт подключён, на балансе ${state.tokens} токенов.`, 'Что сделаем дальше?'], fnReplies()) } }, [state.onb.trial])

  useEffect(() => { alive.current = true; start(); return () => { alive.current = false } }, [])
  useEffect(() => { const el = box.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }) }, [msgs, typing, replies])

  const sendAddr = (e) => { e.preventDefault(); if (addr.trim().length < 6) return; const a = addr.trim(); setAddr(''); priceRun(a) }

  return (
    <div className="st st-chatwrap">
      <div className="st-chat">
        <div className="st-chat-top">
          <span className="ava"><img src="./img/logo.png" alt="" /></span>
          <span><b>WINNI</b><em>помощник риелтора</em></span>
          {next && <span className="st-chat-step">Следующий шаг: {next.title.charAt(0).toLowerCase() + next.title.slice(1)}</span>}
        </div>
        <div className="st-chat-log" ref={box} aria-live="polite">
          {msgs.map((m) => (
            <div key={m.id} className={'st-msg ' + m.who + (m.node ? ' wide' : '')}>
              {m.text && <p>{m.text}</p>}
              {m.img && <figure><img src={m.img} alt="" />{m.caption && <figcaption>{m.caption}</figcaption>}</figure>}
              {m.node}
            </div>
          ))}
          {typing && <div className="st-msg bot typing" aria-label="WINNI печатает"><i /><i /><i /></div>}
        </div>
        <div className="st-chat-bottom">
          {replies.length > 0 && (
            <div className="st-replies">
              {replies.map((r) => r.file
                ? <FileButton key={r.label} className={'st-reply' + (r.primary ? ' primary' : '')} onFile={(f) => photoRun({ ...f, sample: false })}><Icon name="gallery" size={18} />{r.label}</FileButton>
                : <button key={r.label} type="button" className={'st-reply' + (r.primary ? ' primary' : '')} onClick={r.act}>{r.label}</button>)}
            </div>
          )}
          {askAddr && (
            <form className="st-chat-input" onSubmit={sendAddr}>
              <input value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="Город, улица, дом, площадь" aria-label="Адрес и площадь квартиры" />
              <button type="submit" aria-label="Отправить"><Icon name="send" size={20} /></button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
