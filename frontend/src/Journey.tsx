import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Repeat, RotateCcw, X } from 'lucide-react'
import { foodPaths, routes } from './geometry'
import { digestionStages, digestive } from './knowledge'
import { messages, useLanguage } from './i18n'
import { Shape, Torso } from './shapes'

const duration = 7000
export default function Journey({ onClose }: { onClose: () => void }) {
  const locale = useLanguage((s) => s.locale)
  const t = messages[locale]
  const modal = useRef<HTMLDialogElement>(null)
  const path = useRef<SVGPathElement>(null)
  const marker = useRef<SVGGElement>(null)
  const bar = useRef<HTMLProgressElement>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [loop, setLoop] = useState(false)
  const [done, setDone] = useState(false)
  const elapsed = useRef(0)
  const steps = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const row = steps.current
    const active = row?.querySelector('[aria-current]')
    if (row && active && row.scrollWidth > row.clientWidth) {
      const item = active.getBoundingClientRect()
      row.scrollLeft +=
        item.left - row.getBoundingClientRect().left + (item.width - row.clientWidth) / 2
    }
  }, [index, locale])
  const stage = digestionStages[index]
  const [title, description] = stage[locale]
  const id = stage.id
  useEffect(() => {
    const dialog = modal.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  function jump(i: number) {
    elapsed.current = 0
    setIndex(i)
    setDone(false)
    setPlaying(true)
  }
  useEffect(() => {
    const line = path.current!
    const length = line.getTotalLength()
    const dot = marker.current!
    const progress = bar.current!
    let frame = 0
    let last = performance.now()
    function tick(now: number) {
      if (playing) elapsed.current += Math.max(0, now - last)
      last = now
      const fraction = Math.min(1, elapsed.current / duration)
      const point = line.getPointAtLength(length * fraction)
      dot.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ')')
      line.style.strokeDashoffset = String(1 - fraction)
      progress.value = index + fraction
      if (!playing) return
      if (fraction === 1) {
        if (index + 1 < digestionStages.length) jump(index + 1)
        else if (loop) jump(0)
        else {
          setDone(true)
          setPlaying(false)
        }
      } else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [index, playing, loop])
  const source = digestive.sources[0]
  return (
    <dialog className="journey" ref={modal} aria-labelledby="journey-title" onCancel={onClose}>
      <div className="journey-head">
        <h2 id="journey-title">{t.journey}</h2>
        <button aria-label={t.close} onClick={onClose}>
          <X />
        </button>
      </div>
      <div className="journey-grid">
        <svg
          key={id}
          viewBox="0 -115 600 660"
          aria-label={title}
          className="journey-map"
          ref={(node) => {
            if (node) {
              if (playing) node.unpauseAnimations()
              else node.pauseAnimations()
            }
          }}
        >
          <Torso />
          <path
            d="M229 -115 Q218 -41 254 -7 Q300 26 346 -7 Q382 -41 371 -115"
            fill="url(#skin)"
            stroke="#c9afa0"
          />
          <path
            d="M290 -73 Q271 -59 300 -60 Q329 -59 310 -73"
            fill="none"
            stroke="#c9afa0"
            strokeWidth="2"
          />
          <path d="M300 -22 Q306 -14 306 14 V104" fill="none" stroke="#aa554e" strokeWidth="23" />
          <path d="M300 -22 Q306 -14 306 14 V104" fill="none" stroke="#ed9881" strokeWidth="19" />
          <ellipse
            cx="300"
            cy="-31"
            rx="35"
            ry="16"
            fill="#7e343a"
            stroke="#db776b"
            strokeWidth="5"
          />
          <path d="M272 -37 Q300 -49 328 -37 Q300 -28 272 -37" fill="white" />
          <path d="M276 -23 Q300 -34 324 -23 Q300 -12 276 -23" fill="#e98078" />
          <Shape id="stomach" />
          <Shape id="small" />
          <Shape id="large" />
          <g opacity={id === 'duodenum' ? 1 : 0.46}>
            <Shape id="liver" />
            <Shape id="pancreas" />
            <Shape id="duct" />
            <Shape id="gallbladder" />
          </g>
          {id === 'duodenum' &&
            [routes[1], 'M380 250 Q339 265 265 274'].map((d, i) => (
              <circle key={d} r="6" fill={i ? '#fff7b0' : '#a1eb47'} stroke="#765335">
                <animateMotion path={d} dur="1.7s" repeatCount="indefinite" />
              </circle>
            ))}
          <path
            d={foodPaths[id]}
            stroke="#155853"
            strokeWidth="11"
            strokeLinecap="round"
            opacity=".48"
            fill="none"
          />
          <path
            ref={path}
            d={foodPaths[id]}
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset="1"
            stroke="#0c9485"
            strokeLinecap="round"
            strokeWidth="7"
            fill="none"
          />
          {id === 'absorb' &&
            [
              { d: 'M249 370 Q142 327 107 370', color: '#b74545', x: 76, label: t.blood },
              { d: 'M346 379 Q446 330 493 370', color: '#087f73', x: 524, label: t.lymph },
            ].map(({ d, color, x, label }) => (
              <g key={d}>
                <path d={d} stroke={color} fill="none" strokeWidth="3" strokeDasharray="6 5" />
                {[0, 1, 2].map((i) => (
                  <circle key={i} r="6" fill={color} stroke="white">
                    <animateMotion
                      path={d}
                      begin={i * -0.5 + 's'}
                      dur="1.6s"
                      repeatCount="indefinite"
                    />
                  </circle>
                ))}
                <text x={x} y="398" textAnchor="middle" fontSize="24" fontWeight="700" fill={color}>
                  {label}
                </text>
              </g>
            ))}
          <g ref={marker}>
            <circle r="16" fill="#006b63" opacity=".35" />
            <circle r="10" fill="#ffce52" stroke="#075d56" strokeWidth="4" />
            <circle cx="-3" cy="-3" r="3" fill="white" />
          </g>
        </svg>
        <div className="journey-info">
          <div className="journey-actions">
            <button className="primary" onClick={() => (done ? jump(0) : setPlaying(!playing))}>
              {done ? <RotateCcw /> : playing ? <Pause /> : <Play />}
              {done ? t.replay : playing ? t.pause : t.resume}
            </button>
            <button aria-pressed={loop} onClick={() => setLoop(!loop)}>
              <Repeat />
              {t.repeat}
            </button>
            <span>{done ? t.done : index + 1 + ' / ' + digestionStages.length}</span>
          </div>
          <progress ref={bar} max={digestionStages.length} aria-label={t.journey} />
          <div aria-live="polite">
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
          <div className="journey-steps" ref={steps}>
            {digestionStages.map((step, i) => (
              <button
                key={step.id}
                aria-current={i === index ? 'step' : undefined}
                onClick={() => jump(i)}
              >
                <b>{i + 1}</b>
                {step[locale][0].split(' · ')[0]}
              </button>
            ))}
          </div>
          <small>
            {t.timing}{' '}
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.publisher}
            </a>
          </small>
        </div>
      </div>
    </dialog>
  )
}
