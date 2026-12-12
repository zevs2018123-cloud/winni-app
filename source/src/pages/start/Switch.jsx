import { useEffect } from 'react'
import { useStore } from '../../store.jsx'
import Home from '../Home.jsx'
import S1 from './S1.jsx'
import S2 from './S2.jsx'
import S3 from './S3.jsx'
import S4 from './S4.jsx'
import Home2 from './Home2.jsx'

// Переключатель вариантов стартовой страницы: только для просмотра и выбора, перед запуском убрать.
// «Заново» возвращает демо в состояние нового пользователя сразу после регистрации.
const VARIANTS = [
  ['new', 'Новая', '', Home2],
  ['1', '1', 'Одна задача', S1],
  ['2', '2', 'Пример сразу', S2],
  ['3', '3', 'Маршрут', S3],
  ['4', '4', 'Помощник', S4],
  ['old', 'Было', '', Home]
]

export default function StartSwitch({ query }) {
  const { state, dispatch } = useStore()
  const known = (id) => VARIANTS.some(([x]) => x === id)
  useEffect(() => { if (known(query?.s) && query.s !== state.startPick) dispatch({ type: 'startV', value: query.s }) }, [query?.s])
  const v = VARIANTS.find(([id]) => id === (state.startPick || 'new')) || VARIANTS[0]
  const Page = v[3]
  return (
    <>
      <Page key={v[0] + '-' + (state.onb?.k || 0)} query={query} />
      <div className="vsw vsw-st" role="group" aria-label="Вариант стартовой страницы">
        <span className="vsw-label">Старт</span>
        {VARIANTS.map(([id, short, name]) => (
          <button key={id} className={v[0] === id ? 'on' : ''} onClick={() => { dispatch({ type: 'startV', value: id }); window.scrollTo({ top: 0 }) }} title={name || short}>
            {short}{name && <em>{name}</em>}
          </button>
        ))}
        <button className="vsw-reset" onClick={() => { dispatch({ type: 'fresh' }); window.scrollTo({ top: 0 }) }} title="Вернуть демо к состоянию нового пользователя">Заново</button>
      </div>
    </>
  )
}
