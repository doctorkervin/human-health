import { Minus, Plus, Scan, Tags } from 'lucide-react'
import { useState } from 'react'
import { geometry, routes } from './geometry'
import { Shape, Torso } from './shapes'
import { messages, useLanguage } from './i18n'
import { localizeOrgan, visibleOrgans, type Id } from './knowledge'
import { useAtlas } from './store'
const layers: Id[] = ['stomach', 'small', 'large', 'pancreas', 'liver', 'duct', 'gallbladder']
export default function Atlas() {
  const { selected, category, select, zoom, scale, phase, play } = useAtlas()
  const [labels, setLabels] = useState(true)
  const locale = useLanguage((s) => s.locale)
  const t = messages[locale]
  const visible = visibleOrgans(category).map((o) => localizeOrgan(o, locale))
  const width = locale === 'en' ? 134 : 94
  const [cx, cy] = geometry[selected].point
  const x = zoom === 1 ? 0 : cx - 300 / zoom,
    y = zoom === 1 ? 0 : cy - 275 / zoom
  return (
    <section className="canvas panel">
      <div className="flex justify-between items-center">
        {phase === null ? (
          <span>{t.front}</span>
        ) : (
          <button
            className="chip"
            onClick={() => {
              play(null)
              scale(1)
            }}
          >
            {t.stop[phase]}
          </button>
        )}
        <button
          className="chip"
          disabled={zoom !== 1}
          aria-pressed={labels}
          onClick={() => setLabels(!labels)}
        >
          <Tags size={16} />
          {t.labels}
        </button>
      </div>
      <svg
        className="body"
        viewBox={[x, y, 600 / zoom, 550 / zoom].join(' ')}
        aria-label={t.diagram}
      >
        <Torso />
        {layers.map((id) => {
          const item = visible.find((o) => o.id === id)
          return (
            <g
              key={id}
              data-organ={id}
              className={item ? 'target' : 'hiddenPart'}
              onClick={item ? () => select(id) : undefined}
              opacity={item ? 1 : 0.14}
              style={{
                filter:
                  selected === id
                    ? 'drop-shadow(0 0 2px white) drop-shadow(0 0 4px #008d82)'
                    : undefined,
              }}
            >
              <Shape id={id} />
            </g>
          )
        })}
        {phase !== null && (
          <g key={phase} pointerEvents="none">
            <path d={routes[phase]} stroke="#ffd449" strokeWidth="4" fill="none" />
            {[0, 1, 2].map((i) => (
              <circle key={i} r="3.7" fill="#fff5aa" stroke="#96620a">
                <animateMotion
                  dur="1.6s"
                  begin={i * 0.5 + 's'}
                  repeatCount="indefinite"
                  path={routes[phase]}
                />
              </circle>
            ))}
          </g>
        )}
        {labels &&
          zoom === 1 &&
          visible.map(({ id, name }) => {
            const {
              point: [a, b],
              label,
              right,
            } = geometry[id]
            const end = right ? 600 - width - 14 : width + 14
            const active = id === selected
            const ink = active ? '#087f76' : '#718584'
            return (
              <g className="target" key={id} onClick={() => select(id)}>
                <polyline
                  points={[a, b, right ? 443 : 157, label, end, label].join(' ')}
                  stroke={ink}
                  strokeWidth="1.5"
                  fill="none"
                  pointerEvents="none"
                />
                <circle cx={a} cy={b} r="4.5" fill={ink} stroke="white" strokeWidth="2" />
                <rect
                  x={end - (right ? 0 : width)}
                  y={label - 19}
                  width={width}
                  height="38"
                  rx="10"
                  fill={active ? ink : 'white'}
                  stroke={active ? ink : '#cfdedb'}
                />
                <text
                  x={end + (right ? width / 2 : -width / 2)}
                  y={label + 6}
                  textAnchor="middle"
                  fill={active ? 'white' : '#314845'}
                  fontSize="18"
                  fontWeight="600"
                >
                  {name}
                </text>
              </g>
            )
          })}
      </svg>
      <div className="toolbar">
        <button aria-label={t.out} disabled={zoom === 1} onClick={() => scale(zoom - 0.5)}>
          <Minus />
        </button>
        <span>{zoom * 100}%</span>
        <button aria-label={t.in} disabled={zoom === 3} onClick={() => scale(zoom + 0.5)}>
          <Plus />
        </button>
        <button aria-label={t.reset} onClick={() => scale(1)}>
          <Scan />
        </button>
      </div>
    </section>
  )
}
