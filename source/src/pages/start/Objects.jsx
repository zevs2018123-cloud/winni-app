import { useEffect, useState } from 'react'
import { useStore, uid, go } from '../../store.jsx'
import { Icon, Modal } from '../../ui.jsx'
import { FnIcon } from '../landing/fnIcons.jsx'

// «Мои объекты»: всё по одной квартире в одном месте. По каждому объекту видно,
// что уже готово и что ещё можно сделать, одной кнопкой напротив каждого пункта.

export const OBJ_ITEMS = [
  { type: 'photo', to: '/photo', title: 'Фото объекта', free: 'photo' },
  { type: 'price', to: '/price', title: 'Конкурентный анализ', free: 'price' },
  { type: 'house', to: '/house', title: 'Описание объекта' },
  { type: 'pres', to: '/pres', title: 'Презентация объекта' },
  { type: 'post', to: '/post', title: 'Пост для соцсетей' },
  { type: 'stories', to: '/stories', title: 'Сторис объекта' },
  { type: 'video', to: '/video', title: 'Видео-сторис' }
]
const ICON_ROUTE = { house: '/house', stories: '/stories', video: '/video' }
const ROOMS = ['Студия', '1-комн.', '2-комн.', '3-комн.', '4-комн. и больше', 'Дом', 'Другое']

// Адрес из строки задач: «Москва, Профсоюзная ул., 54 м²» → адрес и площадь
export function parseAddress(text) {
  const t = String(text || '').trim()
  const m = t.match(/,?\s*(\d+(?:[.,]\d+)?)\s*(?:м²|м2|кв\.?\s*м|м)\s*$/i)
  return { address: (m ? t.slice(0, m.index) : t).replace(/[,\s]+$/, ''), area: m ? Number(m[1].replace(',', '.')) : null }
}

const same = (a, b) => a.toLowerCase().replace(/[^а-яёa-z0-9]/g, '') === b.toLowerCase().replace(/[^а-яёa-z0-9]/g, '')

// Найти объект по адресу или завести новый. Возвращает id объекта
export function ensureObject(state, dispatch, text) {
  const { address, area } = parseAddress(text)
  if (!address || /^https?:/i.test(address)) return null
  const found = (state.objects || []).find((o) => same(o.address, address))
  if (found) return found.id
  const obj = { id: uid(), address, area, rooms: null, date: Date.now() }
  dispatch({ type: 'addObject', obj })
  return obj.id
}

function AddObject({ onClose }) {
  const { state, dispatch } = useStore()
  const [address, setAddress] = useState('')
  const [area, setArea] = useState('')
  const [rooms, setRooms] = useState('')
  const [err, setErr] = useState('')
  const save = (e) => {
    e.preventDefault()
    if (address.trim().length < 6) { setErr('Напишите город, улицу и дом. Например: Москва, ул. Лесная, 12'); return }
    const p = parseAddress(address)
    const a = area ? Number(String(area).replace(',', '.')) || null : p.area
    const found = (state.objects || []).find((o) => same(o.address, p.address))
    if (found) { dispatch({ type: 'updObject', id: found.id, value: { area: a ?? found.area, rooms: rooms || found.rooms } }); onClose(found.id); return }
    const obj = { id: uid(), address: p.address, area: a, rooms: rooms || null, date: Date.now() }
    dispatch({ type: 'addObject', obj })
    onClose(obj.id)
  }
  return (
    <Modal title="Новый объект" onClose={() => onClose(null)}>
      <form className="stack" onSubmit={save}>
        <label className="ob-field"><span>Адрес объекта</span><input className="input input-xl" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Город, улица, дом" autoFocus autoComplete="street-address" /></label>
        {err && <span className="err">{err}</span>}
        <div className="ob-two">
          <label className="ob-field"><span>Площадь, м²</span><input className="input input-xl" inputMode="decimal" value={area} onChange={(e) => setArea(e.target.value)} placeholder="Например, 54" /></label>
          <label className="ob-field"><span>Что это</span>
            <select className="input input-xl" value={rooms} onChange={(e) => setRooms(e.target.value)}><option value="">Можно не выбирать</option>{ROOMS.map((r) => <option key={r}>{r}</option>)}</select>
          </label>
        </div>
        <button className="btn btn-gold btn-xl" type="submit">Добавить объект</button>
      </form>
    </Modal>
  )
}

function ObjectCard({ o, open, onToggle }) {
  const { state, dispatch } = useStore()
  const works = state.works.filter((w) => w.objectId === o.id)
  const active = state.plan.id !== 'none'
  const done = OBJ_ITEMS.filter((it) => works.some((w) => w.type === it.type)).length
  const start = (it) => {
    const lockedItem = !it.free && !active
    if (lockedItem) { document.getElementById('gift')?.scrollIntoView({ behavior: 'smooth' }); return }
    dispatch({ type: 'activeObject', id: o.id })
    go(it.to)
  }
  const sub = [o.rooms, o.area ? String(o.area).replace('.', ',') + ' м²' : null].filter(Boolean).join(', ')
  return (
    <article className={'ob-card' + (open ? ' open' : '')}>
      <button type="button" className="ob-head" onClick={onToggle} aria-expanded={open}>
        <span className="ob-ico"><Icon name="home2" size={24} /></span>
        <span className="ob-t"><b>{o.address}</b><em>{sub || 'Площадь не указана'}</em><span className="ob-count-m">Готово {done} из {OBJ_ITEMS.length}</span></span>
        <span className="ob-count"><b>{done}</b> из {OBJ_ITEMS.length} готово</span>
        <Icon name={open ? 'up' : 'down'} size={20} className="ob-chev" />
      </button>
      {open && (
        <ul className="ob-list">
          {OBJ_ITEMS.map((it) => {
            const ws = works.filter((w) => w.type === it.type)
            const last = ws[0]
            const lockedItem = !it.free && !active
            return (
              <li key={it.type} className={ws.length ? 'ready' : ''}>
                <span className="ob-it-ico"><FnIcon to={ICON_ROUTE[it.type] || it.to} size={20} /></span>
                <span className="ob-it-t">
                  <b>{it.title}</b>
                  <em>{ws.length ? (it.type === 'photo' && ws.length > 1 ? `Готово, ${ws.length} фото` : 'Готово') : lockedItem ? 'По подписке' : it.free && !active && state.gifts[it.free] > 0 ? 'Бесплатно' : 'Ещё нет'}</em>
                </span>
                {ws.length
                  ? <a className="ob-btn ob-open" href={'#' + it.to + '?work=' + last.id}>Открыть</a>
                  : lockedItem
                    ? <button type="button" className="ob-btn ob-lock" onClick={() => start(it)} aria-label={it.title + ': по подписке, подключить за 1 ₽'}><Icon name="lock" size={16} /><span>1 ₽</span></button>
                    : <button type="button" className="ob-btn ob-make" onClick={() => start(it)}>Сделать</button>}
              </li>
            )
          })}
        </ul>
      )}
    </article>
  )
}

export default function MyObjects() {
  const { state } = useStore()
  const [adding, setAdding] = useState(false)
  const objects = state.objects || []
  const [openId, setOpenId] = useState(objects[0]?.id || null)
  useEffect(() => { if (objects[0]?.id) setOpenId(objects[0].id) }, [objects[0]?.id]) // новый объект сразу раскрыт
  const loose = state.works.filter((w) => !w.objectId).length
  const closeAdd = (id) => { setAdding(false); if (id) setOpenId(id) }
  return (
    <section className="vd-wrap vd-sec" id="objects">
      <div className="ap-sec-head">
        <h2 className="vd-h2">Мои объекты</h2>
        {objects.length > 0 && <button type="button" className="vd-btn vd-btn-line" onClick={() => setAdding(true)}><Icon name="plus" size={18} />Добавить объект</button>}
      </div>
      <p className="ob-lead">Всё по одной квартире в одном месте: фото, анализ, описание, презентация, посты и сторис. Напротив каждого пункта видно, что уже готово. Пункты «По подписке» открываются с тарифом Стандарт, первый месяц стоит 1 ₽.</p>
      {objects.length === 0 ? (
        <div className="ob-empty">
          <span className="ob-ico big"><Icon name="home2" size={30} /></span>
          <div>
            <b>Пока нет ни одного объекта</b>
            <p>Добавьте адрес квартиры, и здесь появится список того, что можно для неё сделать. Объект появится и сам, когда вы сделаете конкурентный анализ по адресу.</p>
          </div>
          <button type="button" className="vd-btn vd-btn-gold" onClick={() => setAdding(true)}><Icon name="plus" size={18} />Добавить объект</button>
        </div>
      ) : (
        <div className="ob-cards">
          {objects.map((o) => <ObjectCard key={o.id} o={o} open={openId === o.id} onToggle={() => setOpenId(openId === o.id ? null : o.id)} />)}
        </div>
      )}
      {loose > 0 && <a className="vd-link ob-loose" href="#/works?obj=none">Работы без объекта: {loose}<Icon name="right" size={16} /></a>}
      {adding && <AddObject onClose={closeAdd} />}
    </section>
  )
}
