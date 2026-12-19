import { useEffect, useRef, useState } from 'react'
import {
  DirectionalLight,
  PCFShadowMap,
  HemisphereLight,
  Mesh,
  OrthographicCamera,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
} from 'three'
import { Minus, Plus, Scan, Tags } from 'lucide-react'
import { anatomy, anchors, point } from './anatomy'
import { geometry } from './geometry'
import { messages, useLanguage } from './i18n'
import { localizeOrgan, visibleOrgans, type Id } from './knowledge'
import { useAtlas } from './store'

function createView(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(2, Math.max(1.5, devicePixelRatio)))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene(),
    camera = new OrthographicCamera(-300, 300, 275, -275, 1, 2000)
  camera.position.z = 900
  const { model, materials } = anatomy()
  const key = new DirectionalLight(0xfff4e8, 2.65)
  key.position.set(-285, 480, 480)
  key.castShadow = true
  Object.assign(key.shadow.camera, {
    left: -240,
    right: 240,
    top: 240,
    bottom: -240,
    near: 260,
    far: 1080,
  })
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.normalBias = 0.85
  key.shadow.radius = 5
  key.shadow.intensity = 0.7
  const rim = new DirectionalLight(0xc5ebff, 2.5)
  rim.position.set(3, 2, -3)
  scene.add(model, key, rim, new HemisphereLight(0xfff8f6, 0xf4cac6, 1.1))
  const ray = new Raycaster()
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    if (
      canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
      canvas.height !== Math.floor(h * renderer.getPixelRatio())
    )
      renderer.setSize(w, h, false)
    const unit = Math.max(600 / w, 452 / h) / 2
    camera.left = -w * unit
    camera.right = w * unit
    camera.top = h * unit
    camera.bottom = -h * unit
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  const observer = new ResizeObserver(draw)
  observer.observe(canvas)
  return {
    update(yaw: number, pitch: number, visible: Id[], selected: Id, zoom: number) {
      model.rotation.set(pitch, yaw, 0, 'YXZ')
      const center = point(anchors[selected])
        .applyEuler(model.rotation)
        .multiplyScalar(zoom === 1 ? 0 : 1)
      model.position.copy(center).negate()
      camera.zoom = zoom
      for (const mesh of model.children) mesh.visible = visible.includes(mesh.name as Id)
      materials.forEach((material, id) => {
        material.emissive.setHex(id === selected ? 0x180803 : 0)
        material.color.set(geometry[id].color).multiplyScalar(id === selected ? 1.06 : 0.89)
      })
      draw()
    },
    pick(x: number, y: number) {
      const b = canvas.getBoundingClientRect()
      ray.setFromCamera(
        new Vector2(((x - b.left) * 2) / b.width - 1, 1 - ((y - b.top) * 2) / b.height),
        camera,
      )
      return ray.intersectObjects(
        model.children.filter((m) => m.visible),
        false,
      )[0]?.object.name as Id | undefined
    },
    dispose() {
      observer.disconnect()
      model.children.forEach((m) => {
        if (m instanceof Mesh) m.geometry.dispose()
      })
      materials.forEach((m) => {
        m.map?.dispose()
        m.dispose()
      })
      key.shadow.dispose()
      renderer.dispose()
    },
  }
}

export default function Atlas3D({ back }: { back: () => void }) {
  const { selected, category, zoom, scale, select } = useAtlas()
  const locale = useLanguage((s) => s.locale),
    t = messages[locale]
  const canvas = useRef<HTMLCanvasElement>(null)
  const view = useRef<ReturnType<typeof createView> | null>(null)
  const drag = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null)
  const [failed, fail] = useState(false)
  const [labels, toggle] = useState(true)
  const [[yaw, pitch], rotate] = useState([0, 0])
  const turn = (dx: number, dy: number) =>
    rotate(([a, b]) => [a + dx, Math.max(-1.35, Math.min(1.35, b + dy))])
  const reset = () => {
    rotate([0, 0])
    scale(1)
  }
  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('webgl2', { alpha: true, antialias: true })
    if (!ctx) {
      queueMicrotask(() => fail(true))
      return
    }
    const lost = () => fail(true)
    el.addEventListener('webglcontextlost', lost)
    const v = createView(el, ctx)
    view.current = v
    return () => {
      el.removeEventListener('webglcontextlost', lost)
      v.dispose()
      view.current = null
    }
  }, [])
  useEffect(() => {
    view.current?.update(
      yaw,
      pitch,
      visibleOrgans(category).map((o) => o.id),
      selected,
      zoom,
    )
  }, [yaw, pitch, category, selected, zoom])
  if (failed)
    return (
      <section className="panel grid place-content-center">
        <p>{t.noWebGL}</p>
        <button className="chip" onClick={back}>
          {t.two}
        </button>
      </section>
    )
  const width = locale === 'en' ? 134 : 94
  return (
    <section className="canvas panel">
      <div className="flex justify-between items-center">
        <span>{t.rotate}</span>
        <button
          className="chip"
          disabled={zoom !== 1}
          aria-pressed={labels}
          onClick={() => toggle(!labels)}
        >
          <Tags size={16} />
          {t.labels}
        </button>
      </div>
      <div className="stage">
        <canvas
          ref={canvas}
          aria-label={t.model}
          tabIndex={0}
          onKeyDown={(e) => {
            switch (e.key) {
              case 'ArrowLeft':
                turn(-0.2, 0)
                break
              case 'ArrowRight':
                turn(0.2, 0)
                break
              case 'ArrowUp':
                turn(0, -0.2)
                break
              case 'ArrowDown':
                turn(0, 0.2)
                break
              case 'Home':
                reset()
                break
              default:
                return
            }
            e.preventDefault()
          }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d || e.pointerId !== d.id) return
            const dx = e.clientX - d.x,
              dy = e.clientY - d.y
            if (!d.moved && Math.hypot(dx, dy) < 4) return
            d.moved = true
            d.x = e.clientX
            d.y = e.clientY
            turn(dx * 0.012, dy * 0.012)
          }}
          onLostPointerCapture={() => {
            drag.current = null
          }}
          onPointerUp={(e) => {
            const d = drag.current
            if (!d || d.id !== e.pointerId) return
            if (!d.moved) {
              const id = view.current?.pick(e.clientX, e.clientY)
              if (id) select(id)
            }
            drag.current = null
          }}
        />
        {labels && zoom === 1 && (
          <svg className="body" viewBox="0 49 600 452" aria-hidden="true">
            {visibleOrgans(category).map((o) => {
              const { id, name } = localizeOrgan(o, locale)
              const { label, right } = geometry[id]
              const v = point(anchors[id])
              const y = v.y * Math.cos(pitch) - v.z * Math.sin(pitch)
              const x =
                v.x * Math.cos(yaw) +
                (v.y * Math.sin(pitch) + v.z * Math.cos(pitch)) * Math.sin(yaw)
              const end = right ? 590 - width : width + 10,
                active = id === selected
              const ink = active ? '#087e73' : '#718584'
              return (
                <g key={id}>
                  <path
                    d={`M${300 + x} ${275 - y} L${right ? 445 : 155} ${label} H${end}`}
                    fill="none"
                    stroke={ink}
                    strokeWidth={active ? 2 : 1.3}
                  />
                  <circle
                    cx={300 + x}
                    cy={275 - y}
                    r="4"
                    fill={ink}
                    stroke="white"
                    strokeWidth="2"
                  />
                  <g className="target" onClick={() => select(id)}>
                    <rect
                      x={right ? end : 10}
                      y={label - 19}
                      width={width}
                      height="38"
                      rx="10"
                      stroke={ink}
                      fill={active ? ink : 'white'}
                    />
                    <text
                      x={(right ? end : 10) + width / 2}
                      y={label + 6}
                      textAnchor="middle"
                      fontSize="18"
                      fontWeight="600"
                      fill={active ? 'white' : '#314845'}
                    >
                      {name}
                    </text>
                  </g>
                </g>
              )
            })}
          </svg>
        )}
      </div>
      <div className="toolbar">
        <button aria-label={t.out} disabled={zoom === 1} onClick={() => scale(zoom - 0.5)}>
          <Minus />
        </button>
        <span>{zoom * 100}%</span>
        <button aria-label={t.in} disabled={zoom === 3} onClick={() => scale(zoom + 0.5)}>
          <Plus />
        </button>
        <button aria-label={t.reset} onClick={reset}>
          <Scan />
        </button>
      </div>
    </section>
  )
}
