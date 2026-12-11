import { useState } from 'react'
import Landing from '../Landing.jsx'
import LandingA from './LandingA.jsx'
import LandingB from './LandingB.jsx'
import LandingC from './LandingC.jsx'

// Переключатель вариантов главной: только для просмотра и выбора, перед запуском убрать
const VARIANTS = [
  ['a', 'A', 'Студия', LandingA],
  ['b', 'B', 'Тёплый', LandingB],
  ['c', 'C', 'Строгий', LandingC],
  ['cur', 'Текущий', '', Landing]
]
const KEY = 'winni-landing-variant'
const read = () => { try { return sessionStorage.getItem(KEY) } catch { return null } }
const save = (v) => { try { sessionStorage.setItem(KEY, v) } catch { /* без хранилища просто не запоминаем */ } }

export default function LandingSwitch(props) {
  const fromUrl = VARIANTS.some(([id]) => id === props.query?.v) ? props.query.v : null
  const [v, setV] = useState(fromUrl || read() || 'a')
  const Page = (VARIANTS.find(([id]) => id === v) || VARIANTS[0])[3]
  const pick = (id) => { setV(id); save(id); window.scrollTo({ top: 0 }) }
  return (
    <>
      <Page {...props} />
      <div className="vsw" role="group" aria-label="Вариант главной">
        <span className="vsw-label">Вариант</span>
        {VARIANTS.map(([id, short, name]) => (
          <button key={id} className={v === id ? 'on' : ''} onClick={() => pick(id)} title={name || short}>
            {short}{name && <em>{name}</em>}
          </button>
        ))}
      </div>
    </>
  )
}
