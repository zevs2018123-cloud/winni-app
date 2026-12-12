import { useState } from 'react'
import Landing from '../Landing.jsx'
import LandingA from './LandingA.jsx'
import LandingB from './LandingB.jsx'
import LandingC from './LandingC.jsx'
import V1 from './V1.jsx'
import V2 from './V2.jsx'
import V2Old from './V2Old.jsx'
import V3 from './V3.jsx'
import V4 from './V4.jsx'

// Переключатель вариантов главной: только для просмотра и выбора, перед запуском убрать
// Варианты A, B, C прошлого раунда остаются доступны по ссылке ?v=a, ?v=b, ?v=c
const VARIANTS = [
  ['2', '2', 'Новый дизайн', V2],
  ['2s', 'Было', '', V2Old],
  ['1', '1', 'Свой объект', V1],
  ['3', '3', 'Путь объекта', V3],
  ['4', '4', 'Агентствам', V4],
  ['cur', 'Текущий', '', Landing]
]
const OLD = [['a', LandingA], ['b', LandingB], ['c', LandingC]]
const KEY = 'winni-landing-v3'
const read = () => { try { return sessionStorage.getItem(KEY) } catch { return null } }
const save = (v) => { try { sessionStorage.setItem(KEY, v) } catch { /* без хранилища просто не запоминаем */ } }

export default function LandingSwitch(props) {
  const known = (id) => VARIANTS.some(([x]) => x === id) || OLD.some(([x]) => x === id)
  const fromUrl = known(props.query?.v) ? props.query.v : null
  const saved = read()
  const [v, setV] = useState(fromUrl || (known(saved) ? saved : '2'))
  const Page = (OLD.find(([id]) => id === v) || [])[1] || (VARIANTS.find(([id]) => id === v) || VARIANTS[0])[3]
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
