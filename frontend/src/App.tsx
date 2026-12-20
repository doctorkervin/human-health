import {
  BookOpen,
  ChevronRight,
  ExternalLink,
  HeartPulse,
  Layers,
  Play,
  Square,
  Waypoints,
  X,
  Activity,
  CircleHelp,
  Maximize2,
  Languages,
  Box,
  SquareStack,
} from 'lucide-react'
import { BrowserRouter, Link, Route, Routes } from 'react-router'
import { useLanguage, messages } from './i18n'
import { useRef, useEffect, useState } from 'react'
import Atlas from './Atlas'
import Journey from './Journey'
import { organs, visibleOrgans, categories, localizeOrgan, type Id } from './knowledge'
import { useAtlas } from './store'
import { geometry } from './geometry'
import { Definitions, Shape } from './shapes'
function Icon({ id }: { id: Id }) {
  return (
    <svg aria-hidden="true" viewBox={geometry[id].box}>
      <Shape id={id} />
    </svg>
  )
}
function Explorer() {
  const { selected, category, filter, select, phase, play, scale, zoom } = useAtlas()
  const locale = useLanguage((s) => s.locale)
  const t = messages[locale]
  const [mode, setMode] = useState<'2d' | '3d'>('2d')
  const [showJourney, setShowJourney] = useState(false)
  const current = localizeOrgan(
    organs.find((o) => o.id === selected)!,
    locale,
  )
  const list = visibleOrgans(category)
  const directory = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const row = directory.current
    const active = row?.querySelector('button[aria-pressed="true"]')
    if (!row || !active || row.scrollWidth <= row.clientWidth) return
    const bounds = row.getBoundingClientRect()
    const item = active.getBoundingClientRect()
    if (item.left < bounds.left || item.right > bounds.right)
      row.scrollLeft += item.left - bounds.left + (item.width - bounds.width) / 2
  }, [locale, selected, category, mode])
  return (
    <main>
      <div className="heading">
        <h1>{t.system}</h1>
        {locale === 'zh-CN' && <span lang="en">Digestive System</span>}
        <div role="group" aria-label={t.view} className="modes">
          <button aria-pressed={mode === '2d'} onClick={() => setMode('2d')}>
            <SquareStack size={16} />
            {t.two}
          </button>
          <button
            aria-pressed={mode === '3d'}
            onClick={() => {
              if (phase !== null) {
                play(null)
                scale(1)
              }
              setMode('3d')
            }}
          >
            <Box size={16} />
            {t.three}
          </button>
        </div>
      </div>
      {mode === '3d' ? (
        <section className="blank panel" aria-label={t.three} />
      ) : (
        <>
          <div className="layout">
            <nav className="panel directory" aria-label={t.directory}>
              <h2>
                <Layers />
                {t.directory}
                <small>{list.length}</small>
              </h2>
              <div className="filters">
                {categories.map((c) => (
                  <button key={c} aria-pressed={c === category} onClick={() => filter(c)}>
                    {t.categories[c]}
                  </button>
                ))}
              </div>
              <div className="items" ref={directory}>
                {list.map((o) => (
                  <button key={o.id} aria-pressed={o.id === selected} onClick={() => select(o.id)}>
                    <Icon id={o.id} />
                    {localizeOrgan(o, locale).name}
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>
            </nav>
            <Atlas />
            <aside>
              <section className="panel detail" aria-live="polite">
                <div className="flex justify-between items-center">
                  <span className="badge">{t.categories[current.category]}</span>
                  <button className="chip" onClick={() => scale(zoom === 1 ? 2 : 1)}>
                    <Maximize2 size={15} />
                    {zoom === 1 ? t.focus : t.reset}
                  </button>
                </div>
                <div className="identity">
                  <Icon id={selected} />
                  <div>
                    <h2>{current.name}</h2>
                    {locale === 'zh-CN' && <span lang="en">{current.english}</span>}
                  </div>
                </div>
                <p>{current.summary}</p>
                <h3>
                  <Activity />
                  {t.functions}
                </h3>
                <p>{current.functionText}</p>
                <details>
                  <summary>
                    <BookOpen size={16} />
                    {t.sources}
                    <ChevronRight size={16} />
                  </summary>
                  {current.sources.map((s) => (
                    <a key={s.url} target="_blank" rel="noreferrer" href={s.url}>
                      {s.publisher} · {s.title} <ExternalLink size={13} />
                    </a>
                  ))}
                </details>
              </section>
              <section className="panel flow">
                <button
                  className="start-journey"
                  onClick={() => {
                    if (phase !== null) {
                      play(null)
                      scale(1)
                    }
                    setShowJourney(true)
                  }}
                >
                  <span>
                    {t.journey}
                    <small>{t.route}</small>
                  </span>
                  <Play />
                </button>

                <h2>
                  <Waypoints />
                  {t.flow}
                </h2>
                {t.paths.map((p, i) => (
                  <button
                    key={p}
                    aria-pressed={phase === i}
                    onClick={() => {
                      if (phase === i) {
                        play(null)
                        scale(1)
                      } else {
                        play(i === 0 ? 0 : 1)
                        if (window.matchMedia('(max-width:740px)').matches)
                          document.querySelector('.canvas')?.scrollIntoView({ block: 'center' })
                      }
                    }}
                  >
                    <span>
                      {t.steps[i]}
                      <small>{p}</small>
                    </span>
                    {phase === i ? <Square /> : <Play />}
                  </button>
                ))}
              </section>
            </aside>
          </div>
          {showJourney && <Journey onClose={() => setShowJourney(false)} />}
          <footer>{t.notice}</footer>
        </>
      )}
    </main>
  )
}
export default function App() {
  const { locale, change } = useLanguage()
  const t = messages[locale]
  useEffect(() => {
    document.documentElement.lang = locale
    document.title = t.system + ' · HumanHealth ' + t.atlas
  }, [locale, t])
  const help = useRef<HTMLDialogElement>(null)
  return (
    <BrowserRouter>
      <svg width="0" height="0" className="absolute">
        <Definitions />
      </svg>
      <header>
        <div>
          <Link to="/" className="brand">
            <HeartPulse />
            HumanHealth
          </Link>
          <Link to="/" className="tab">
            {t.atlas}
          </Link>
          <label className="language">
            <Languages size={17} />
            <select
              aria-label={t.language}
              value={locale}
              onChange={(e) => change(e.target.value === 'en' ? 'en' : 'zh-CN')}
            >
              <option value="zh-CN" lang="zh-CN">
                简体中文
              </option>
              <option value="en" lang="en">
                English
              </option>
            </select>
          </label>
          <button aria-label={t.guide} onClick={() => help.current?.showModal()}>
            <CircleHelp size={18} />
            <span>{t.guide}</span>
          </button>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Explorer />} />
        <Route
          path="*"
          element={
            <main>
              <Link to="/">{t.back}</Link>
            </main>
          }
        />
      </Routes>
      <dialog ref={help}>
        <button aria-label={t.close} className="float-right" onClick={() => help.current?.close()}>
          <X />
        </button>
        <h2>{t.guide}</h2>
        {t.tips.map((tip) => (
          <p key={tip}>{tip}</p>
        ))}
      </dialog>
    </BrowserRouter>
  )
}
