import { useState } from 'react'
import { useStore } from '../store.jsx'
import { Icon, Modal, useToast } from '../ui.jsx'

const TYPES = {
  photo: { label: 'Улучшение фото', icon: 'camera', route: '/photo' },
  price: { label: 'Конкурентный анализ', icon: 'chart', route: '/price' },
  pres: { label: 'Презентация объекта', icon: 'slides', route: '/pres' },
  post: { label: 'Пост для соцсетей', icon: 'pen', route: '/post' },
  house: { label: 'Описание объекта', icon: 'home2', route: '/house' },
  stories: { label: 'Сторис объекта', icon: 'phone', route: '/stories' },
  ad: { label: 'Рекламный креатив', icon: 'image', route: '/ad' },
  video: { label: 'Видео-сторис', icon: 'film', route: '/video' },
  portraits: { label: 'Личная AI-фотосессия', icon: 'user', route: '/portraits' }
}

export function whenText(t) {
  const diff = Date.now() - t
  const day = 864e5
  if (diff < 6e4) return 'только что'
  if (diff < 36e5) return Math.floor(diff / 6e4) + ' мин назад'
  const d = new Date(t), now = new Date()
  if (d.toDateString() === now.toDateString()) return 'сегодня в ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  if (diff < 2 * day && new Date(now - day).toDateString() === d.toDateString()) return 'вчера'
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
}

export function WorkRow({ w, onDelete }) {
  const { state } = useStore()
  const T = TYPES[w.type] || TYPES.photo
  const obj = w.objectId && (state.objects || []).find((o) => o.id === w.objectId)
  return (
    <div className="row" style={{ background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 18, padding: '.7rem' }}>
      <a href={'#' + T.route + '?work=' + w.id} className="row grow" style={{ textDecoration: 'none', color: 'var(--text)' }}>
        {w.thumb
          ? <img src={w.thumb} alt="" style={{ width: '5rem', height: '3.8rem', objectFit: 'cover', borderRadius: 12, flex: 'none' }} />
          : <span style={{ width: '5rem', height: '3.8rem', borderRadius: 12, background: 'var(--cream)', color: 'var(--gold-ink)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={T.icon} size={28} /></span>}
        <span className="grow" style={{ minWidth: 0 }}>
          <b style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', fontSize: '1.06rem', lineHeight: 1.3, overflow: 'hidden', overflowWrap: 'anywhere' }}>{w.title}</b>
          {obj && <span style={{ display: 'block', color: 'var(--soft)', fontSize: '.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Объект: {obj.address}</span>}
          <span style={{ color: 'var(--green)', fontWeight: 600, fontSize: '.95rem' }}>Готово, {whenText(w.date)}</span>
        </span>
        <Icon name="right" className="chev" stroke={2.6} style={{ color: 'var(--muted)', flex: 'none' }} />
      </a>
      {onDelete && <button className="close" style={{ width: '2.8rem', height: '2.8rem' }} aria-label={'Удалить: ' + w.title} onClick={() => onDelete(w)}><Icon name="x" size={20} /></button>}
    </div>
  )
}

export default function Works({ query }) {
  const { state, dispatch } = useStore()
  const toast = useToast()
  const [f, setF] = useState('all')
  const objects = state.objects || []
  const [ob, setOb] = useState(query?.obj || 'all')
  const [del, setDel] = useState(null)
  const tabs = [['all', 'Все'], ['photo', 'Фото'], ['price', 'Анализ'], ['pres', 'Презентации'], ['text', 'Описания и посты'], ['social', 'Сторис и креативы']]
  const match = (w) => f === 'all' || w.type === f || (f === 'text' && ['post', 'house'].includes(w.type)) || (f === 'social' && ['stories', 'ad', 'video', 'portraits'].includes(w.type))
  const matchObj = (w) => ob === 'all' || (ob === 'none' ? !objects.some((o) => o.id === w.objectId) : w.objectId === ob)
  const list = state.works.filter((w) => match(w) && matchObj(w))
  return (
    <div className="stack-l">
      <div className="stack-s">
        <h1>Мои работы</h1>
        <p className="big muted">Всё, что вы сделали. Нажмите, чтобы открыть, скачать или отправить.</p>
      </div>
      <div className="row wrap" style={{ gap: '.5rem' }} role="group" aria-label="Фильтр">
        {tabs.map(([id, l]) => <button key={id} className={'chip' + (f === id ? ' on' : '')} style={f === id ? { background: 'var(--gold-grad)', color: 'var(--on-gold)', borderColor: 'transparent' } : null} onClick={() => setF(id)} aria-pressed={f === id}>{l}</button>)}
      </div>
      {objects.length > 0 && (
        <label className="wk-obj">
          <span>Объект</span>
          <select className="input" value={ob} onChange={(e) => setOb(e.target.value)}>
            <option value="all">Все объекты</option>
            {objects.map((o) => <option key={o.id} value={o.id}>{o.address}</option>)}
            <option value="none">Без объекта</option>
          </select>
        </label>
      )}
      {list.length === 0 && state.works.length > 0 ? (
        <div className="card stack center" style={{ alignItems: 'center', padding: '2rem 1rem' }}>
          <p className="big">По этому фильтру работ нет.</p>
          <button className="btn btn-line" onClick={() => { setF('all'); setOb('all') }}>Показать все работы</button>
        </div>
      ) : list.length === 0 ? (
        <div className="card stack center" style={{ alignItems: 'center', padding: '2rem 1rem' }}>
          <Icon name="folder" size={48} style={{ color: 'var(--gold-ink)' }} />
          <p className="big">Здесь пока пусто.</p>
          <a className="btn btn-gold" href="#/photo">Улучшить первое фото</a>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '.7rem', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 380px), 1fr))' }}>
          {list.map((w) => <WorkRow key={w.id} w={w} onDelete={setDel} />)}
        </div>
      )}
      {del && (
        <Modal title="Удалить работу?" onClose={() => setDel(null)}>
          <div className="stack">
            <p className="big">«{del.title}» исчезнет из списка. Если вы уже скачали файл, он останется у вас.</p>
            <button className="btn btn-dark btn-xl" onClick={() => { dispatch({ type: 'delWork', id: del.id }); setDel(null); toast('Удалено') }}>Да, удалить</button>
            <button className="btn btn-line" onClick={() => setDel(null)}>Оставить</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
