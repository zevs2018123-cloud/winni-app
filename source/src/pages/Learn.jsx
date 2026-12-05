import { useEffect, useRef, useState } from 'react'
import { useStore, go } from '../store.jsx'
import { Icon, Modal } from '../ui.jsx'
import { LESSONS, SERVICES } from '../data.js'

const t2s = (t) => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') }
const SPEEDS = [1, 1.25, 0.75]

export function VideoPlayer({ lesson, onEnded }) {
  const v = useRef(null)
  const box = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [dur, setDur] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [cc, setCc] = useState(true)
  const [failed, setFailed] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const el = v.current; if (!el) return
    const tr = el.textTracks && el.textTracks[0]
    if (tr) tr.mode = cc ? 'showing' : 'hidden'
  }, [cc, started])

  const toggle = () => {
    const el = v.current; if (!el) return
    if (el.paused) { el.play().catch(() => setFailed(true)); setStarted(true) } else el.pause()
  }
  const seek = (s) => { const el = v.current; if (el) { el.currentTime = s; setTime(s) } }
  const nextSpeed = () => { const i = (SPEEDS.indexOf(speed) + 1) % SPEEDS.length; setSpeed(SPEEDS[i]); if (v.current) v.current.playbackRate = SPEEDS[i] }
  const full = () => { const el = box.current; if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el) }

  if (failed) {
    return (
      <div className="card stack center" style={{ alignItems: 'center' }}>
        <Icon name="alert" size={44} style={{ color: 'var(--red)' }} />
        <p className="big">Видео не загрузилось. Проверьте интернет и попробуйте ещё раз.</p>
        <button className="btn btn-gold" onClick={() => { setFailed(false); setStarted(false) }}>Попробовать снова</button>
      </div>
    )
  }
  return (
    <div ref={box} style={{ borderRadius: 18, overflow: 'hidden', background: '#000' }}>
      <div className="player">
        <video ref={v} src={lesson.src} poster={lesson.poster} playsInline preload="metadata" crossOrigin="anonymous"
          onClick={toggle} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
          onEnded={() => { setPlaying(false); onEnded?.() }} onError={() => setFailed(true)}>
          {lesson.vtt && <track kind="subtitles" srcLang="ru" label="Русские субтитры" src={lesson.vtt} default />}
        </video>
        {!playing && <button className="bigplay" onClick={toggle} aria-label="Смотреть"><Icon name="play" size={40} /></button>}
      </div>
      <div className="controls">
        <input className="bar" type="range" min="0" max={dur || 0} step="0.1" value={time} onChange={(e) => seek(Number(e.target.value))} aria-label="Перемотка" style={{ background: `linear-gradient(90deg, var(--gold) ${dur ? (time / dur) * 100 : 0}%, #232836 0)` }} />
        <div className="row-between wrap" style={{ gap: '.5rem' }}>
          <div className="row" style={{ gap: '.5rem' }}>
            <button className="cbtn on" onClick={toggle} aria-label={playing ? 'Пауза' : 'Смотреть'}><Icon name={playing ? 'pause' : 'play'} size={22} stroke={2.6} /></button>
            <button className="cbtn" onClick={() => seek(Math.max(0, time - 10))} aria-label="Назад на 10 секунд">−10 с</button>
            <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{t2s(time)} / {t2s(dur)}</span>
          </div>
          <div className="row" style={{ gap: '.5rem' }}>
            <button className="cbtn" onClick={nextSpeed} aria-label="Скорость">{String(speed).replace('.', ',')}×</button>
            <button className={'cbtn' + (cc ? ' on' : '')} onClick={() => setCc(!cc)} aria-pressed={cc}><Icon name="cc" size={22} />Субтитры</button>
            <button className="cbtn" onClick={full} aria-label="На весь экран"><Icon name="full" size={22} /></button>
          </div>
        </div>
      </div>
      {lesson.chapters && (
        <div style={{ background: 'var(--card)', padding: '.6rem' }}>
          {lesson.chapters.map(([s, label]) => (
            <button key={s} className={'chapter' + (time >= s && (lesson.chapters.find(([n]) => n > s)?.[0] ?? 1e9) > time ? ' on' : '')} onClick={() => { seek(s); v.current?.play() }}>
              <span className="t">{t2s(s)}</span>{label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function VideoModal({ lesson, onClose }) {
  const { state, dispatch } = useStore()
  const [ended, setEnded] = useState(false)
  const idx = LESSONS.findIndex((l) => l.id === lesson.id)
  const next = LESSONS[idx + 1]
  const svc = SERVICES.find((s) => s.lesson === lesson.id)
  return (
    <Modal title={lesson.title} onClose={onClose} wide>
      <div className="stack">
        <VideoPlayer lesson={lesson} key={lesson.id} onEnded={() => { if (state.user) dispatch({ type: 'watched', id: lesson.id }); setEnded(true) }} />
        {ended && (
          <div className="card card-green row wrap" style={{ justifyContent: 'space-between' }}>
            <b className="big row"><Icon name="check" stroke={3} />Урок пройден</b>
            <div className="row wrap">
              {svc && state.user && <button className="btn btn-gold" onClick={() => { onClose(); go(svc.route) }}>Попробовать сейчас</button>}
              {next && state.user && <a className="btn btn-line" href={'#/learn?play=' + next.id} onClick={() => setEnded(false)}>Следующий урок</a>}
            </div>
          </div>
        )}
        <p className="soft big">{lesson.sub}. Субтитры включены, можно смотреть без звука. Скорость меняется кнопкой «1×».</p>
      </div>
    </Modal>
  )
}

export default function Learn({ query }) {
  const { state } = useStore()
  const open = LESSONS.find((l) => l.id === query?.play)
  const done = LESSONS.filter((l) => state.watched[l.id]).length
  return (
    <div className="stack-l">
      <div className="stack-s">
        <h1>Видеоуроки</h1>
        <p className="big muted">По минуте на каждую функцию. С субтитрами, можно без звука.</p>
      </div>
      <div className="card stack-s">
        <div className="row-between"><b className="big">Пройдено {done} из {LESSONS.length}</b>{done === LESSONS.length && <span className="badge badge-green">Всё изучено</span>}</div>
        <div className="progress" aria-hidden="true">{LESSONS.map((l) => <span key={l.id} className={state.watched[l.id] ? 'on' : ''} />)}</div>
      </div>
      <div style={{ display: 'grid', gap: '.8rem', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 420px), 1fr))' }}>
        {LESSONS.map((l, i) => (
          <a key={l.id} className="lesson" href={'#/learn?play=' + l.id} style={{ textDecoration: 'none' }}>
            <span className="pv"><img src={l.poster} alt="" /><span className="play"><Icon name="play" size={20} /></span></span>
            <span className="grow stack-s" style={{ gap: '.2rem' }}>
              <span className="muted small">Урок {i + 1}{l.dur ? ' · ' + l.dur : ''}</span>
              <b className="big">{l.title}</b>
              <span className="soft small">{l.sub}</span>
              {state.watched[l.id] && <span style={{ color: 'var(--green)', fontWeight: 700 }} className="row small"><Icon name="check" size={18} stroke={3} />Просмотрено</span>}
            </span>
          </a>
        ))}
      </div>
      {open && <VideoModal lesson={open} onClose={() => go('/learn')} />}
    </div>
  )
}
