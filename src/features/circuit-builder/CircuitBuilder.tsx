import { useRef, useState } from 'react'
import {
  Battery,
  Cable,
  CircuitBoard,
  Cpu,
  Lightbulb,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Zap,
} from 'lucide-react'

type ComponentType =
  | 'Battery'
  | 'Resistor'
  | 'LED'
  | 'Switch'
  | 'Arduino'
  | 'Ground'

type CircuitComponent = {
  id: string
  type: ComponentType
  x: number
  y: number
}

type Wire = {
  id: string
  from: string
  to: string
}

type CircuitState = {
  components: CircuitComponent[]
  wires: Wire[]
}

type ActiveDrag = {
  componentId: string
  pointerId: number
  startClientX: number
  startClientY: number
  startX: number
  startY: number
  moved: boolean
}

const STORAGE_KEY = 'circuitbench-circuit-builder'
const CANVAS_WIDTH = 900
const CANVAS_HEIGHT = 560
const COMPONENT_WIDTH = 150
const COMPONENT_HEIGHT = 70
const CANVAS_PADDING = 10
const DRAG_THRESHOLD = 4

const componentOptions: {
  type: ComponentType
  description: string
  icon: typeof Battery
}[] = [
  { type: 'Battery', description: 'DC power source', icon: Battery },
  { type: 'Resistor', description: 'Limits current', icon: Zap },
  { type: 'LED', description: 'Light-emitting diode', icon: Lightbulb },
  { type: 'Switch', description: 'Open or close a path', icon: Cable },
  { type: 'Arduino', description: 'Microcontroller board', icon: Cpu },
  { type: 'Ground', description: 'Reference connection', icon: CircuitBoard },
]

const componentColors: Record<ComponentType, string> = {
  Battery: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
  Resistor: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
  LED: 'border-orange-500/40 bg-orange-500/10 text-orange-400',
  Switch: 'border-blue-500/40 bg-blue-500/10 text-blue-400',
  Arduino: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-400',
  Ground: 'border-slate-500/40 bg-slate-500/10 text-slate-300',
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function loadCircuit(): CircuitState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved) {
      const parsed: unknown = JSON.parse(saved)

      if (
        typeof parsed === 'object' &&
        parsed !== null &&
        'components' in parsed &&
        'wires' in parsed &&
        Array.isArray(parsed.components) &&
        Array.isArray(parsed.wires)
      ) {
        return parsed as CircuitState
      }
    }
  } catch {
    // Start with an empty workspace if saved data is unavailable.
  }

  return { components: [], wires: [] }
}

export default function CircuitBuilder() {
  const [circuit, setCircuit] = useState<CircuitState>(loadCircuit)
  const [selectedForWire, setSelectedForWire] = useState<string | null>(null)
  const [message, setMessage] = useState('Workspace ready')
  const canvasRef = useRef<HTMLDivElement>(null)
  const circuitRef = useRef(circuit)
  const activeDragRef = useRef<ActiveDrag | null>(null)
  const suppressNextClickRef = useRef(false)

  function setCircuitState(next: CircuitState) {
    circuitRef.current = next
    setCircuit(next)
  }

  function updateCircuit(next: CircuitState) {
    setCircuitState(next)

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setMessage('Changes saved automatically')
    } catch {
      setMessage('Unable to save changes in this browser')
    }
  }

  function addComponent(type: ComponentType) {
    const current = circuitRef.current
    const component: CircuitComponent = {
      id: createId(),
      type,
      x: 70 + (current.components.length % 4) * 185,
      y: 70 + Math.floor(current.components.length / 4) * 115,
    }

    updateCircuit({
      ...current,
      components: [...current.components, component],
    })

    setMessage(`${type} added`)
  }

  function removeComponent(id: string) {
    const current = circuitRef.current
    updateCircuit({
      components: current.components.filter((item) => item.id !== id),
      wires: current.wires.filter(
        (wire) => wire.from !== id && wire.to !== id,
      ),
    })

    if (selectedForWire === id) {
      setSelectedForWire(null)
    }

    if (activeDragRef.current?.componentId === id) {
      activeDragRef.current = null
    }

    setMessage('Component removed')
  }

  function handleComponentClick(id: string) {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false
      return
    }

    if (!selectedForWire) {
      setSelectedForWire(id)
      setMessage('Select another component to connect')
      return
    }

    if (selectedForWire === id) {
      setSelectedForWire(null)
      setMessage('Connection selection cancelled')
      return
    }

    const current = circuitRef.current
    const exists = current.wires.some(
      (wire) =>
        (wire.from === selectedForWire && wire.to === id) ||
        (wire.from === id && wire.to === selectedForWire),
    )

    if (exists) {
      setMessage('These components are already connected')
      setSelectedForWire(null)
      return
    }

    updateCircuit({
      ...current,
      wires: [
        ...current.wires,
        {
          id: createId(),
          from: selectedForWire,
          to: id,
        },
      ],
    })

    setSelectedForWire(null)
    setMessage('Connection created')
  }

  function handlePointerDown(
    event: React.PointerEvent<HTMLDivElement>,
    item: CircuitComponent,
  ) {
    if (event.button !== 0) return

    const target = event.target as HTMLElement
    if (target.closest('button')) return

    activeDragRef.current = {
      componentId: item.id,
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: item.x,
      startY: item.y,
      moved: false,
    }

    suppressNextClickRef.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = activeDragRef.current
    const canvas = canvasRef.current

    if (!drag || drag.pointerId !== event.pointerId || !canvas) return

    const deltaX = event.clientX - drag.startClientX
    const deltaY = event.clientY - drag.startClientY

    if (
      !drag.moved &&
      Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD
    ) {
      return
    }

    drag.moved = true

    const rect = canvas.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const scaleX = CANVAS_WIDTH / rect.width
    const scaleY = CANVAS_HEIGHT / rect.height
    const x = Math.max(
      CANVAS_PADDING,
      Math.min(
        CANVAS_WIDTH - COMPONENT_WIDTH - CANVAS_PADDING,
        drag.startX + deltaX * scaleX,
      ),
    )
    const y = Math.max(
      CANVAS_PADDING,
      Math.min(
        CANVAS_HEIGHT - COMPONENT_HEIGHT - CANVAS_PADDING,
        drag.startY + deltaY * scaleY,
      ),
    )

    const current = circuitRef.current
    setCircuitState({
      ...current,
      components: current.components.map((item) =>
        item.id === drag.componentId ? { ...item, x, y } : item,
      ),
    })
  }

  function finishPointerDrag(event: React.PointerEvent<HTMLDivElement>) {
    const drag = activeDragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    activeDragRef.current = null

    if (drag.moved) {
      suppressNextClickRef.current = true
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(circuitRef.current),
        )
        setMessage('Component moved and saved')
      } catch {
        setMessage('Component moved, but could not be saved')
      }
    }
  }

  function clearWorkspace() {
    updateCircuit({ components: [], wires: [] })
    setSelectedForWire(null)
    activeDragRef.current = null
    setMessage('Workspace cleared')
  }

  function saveCircuit() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(circuitRef.current))
      setMessage('Circuit saved successfully')
    } catch {
      setMessage('Unable to save circuit')
    }
  }

  function getComponent(id: string) {
    return circuit.components.find((item) => item.id === id)
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-accent)]">
            Engineering workspace
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
            Circuit Builder
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-muted)]">
            Assemble a circuit visually, arrange components, and create
            connections in your workspace.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={saveCircuit}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/5"
          >
            <Save size={15} />
            Save
          </button>
          <button
            type="button"
            onClick={clearWorkspace}
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-500/10"
          >
            <Trash2 size={15} />
            Clear
          </button>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div>
            <h2 className="font-bold text-white">Component panel</h2>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              Add parts to your workspace.
            </p>
          </div>

          <div className="space-y-2">
            {componentOptions.map(({ type, description, icon: Icon }) => (
              <button
                key={type}
                type="button"
                onClick={() => addComponent(type)}
                className="flex w-full items-center gap-3 rounded-lg border border-[var(--color-border)] bg-white/[0.02] p-3 text-left transition-colors hover:border-[var(--color-accent)]/50 hover:bg-white/[0.05]"
              >
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg border ${componentColors[type]}`}>
                  <Icon size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-white">
                    {type}
                  </span>
                  <span className="block text-xs text-[var(--color-muted)]">
                    {description}
                  </span>
                </span>
                <Plus size={15} className="text-[var(--color-muted)]" />
              </button>
            ))}
          </div>

          <div className="border-t border-[var(--color-border)] pt-4">
            <p className="text-xs font-semibold text-white">Workspace stats</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-white/[0.04] p-3">
                <p className="text-xl font-bold text-white">
                  {circuit.components.length}
                </p>
                <p className="text-[10px] text-[var(--color-muted)]">
                  Components
                </p>
              </div>
              <div className="rounded-lg bg-white/[0.04] p-3">
                <p className="text-xl font-bold text-white">
                  {circuit.wires.length}
                </p>
                <p className="text-[10px] text-[var(--color-muted)]">
                  Connections
                </p>
              </div>
            </div>
          </div>
        </aside>

        <section className="min-w-0 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3">
            <div>
              <h2 className="text-sm font-bold text-white">Schematic canvas</h2>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                Drag parts to move them. Select two parts to connect them.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedForWire(null)
                setMessage('Selection reset')
              }}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--color-muted)] hover:bg-white/5 hover:text-white"
            >
              <RotateCcw size={14} />
              Reset selection
            </button>
          </div>

          <div className="overflow-x-auto">
            <div
              ref={canvasRef}
              className="relative h-[560px] min-w-[900px] overflow-hidden bg-[#151a20]"
              style={{
                backgroundImage:
                  'radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)',
                backgroundSize: '22px 22px',
                touchAction: 'pan-x',
              }}
            >
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
                preserveAspectRatio="none"
              >
                {circuit.wires.map((wire) => {
                  const from = getComponent(wire.from)
                  const to = getComponent(wire.to)

                  if (!from || !to) return null

                  return (
                    <g key={wire.id}>
                      <line
                        x1={from.x + COMPONENT_WIDTH / 2}
                        y1={from.y + COMPONENT_HEIGHT / 2}
                        x2={to.x + COMPONENT_WIDTH / 2}
                        y2={to.y + COMPONENT_HEIGHT / 2}
                        stroke="#f28c28"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <circle
                        cx={from.x + COMPONENT_WIDTH / 2}
                        cy={from.y + COMPONENT_HEIGHT / 2}
                        r="4"
                        fill="#f28c28"
                      />
                      <circle
                        cx={to.x + COMPONENT_WIDTH / 2}
                        cy={to.y + COMPONENT_HEIGHT / 2}
                        r="4"
                        fill="#f28c28"
                      />
                    </g>
                  )
                })}
              </svg>

              {circuit.components.map((item) => {
                const option = componentOptions.find(
                  (entry) => entry.type === item.type,
                )
                const Icon = option?.icon ?? CircuitBoard
                const isSelected = selectedForWire === item.id

                return (
                  <div
                    key={item.id}
                    onPointerDown={(event) => handlePointerDown(event, item)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={finishPointerDrag}
                    onPointerCancel={finishPointerDrag}
                    onClick={() => handleComponentClick(item.id)}
                    className={`absolute z-10 flex h-[70px] w-[150px] select-none touch-none items-center gap-3 rounded-xl border p-3 shadow-lg transition-colors ${
                      isSelected
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] ring-2 ring-[var(--color-accent)]/30'
                        : 'border-white/15 bg-[#242b34] hover:border-white/30'
                    } ${activeDragRef.current?.componentId === item.id ? 'cursor-grabbing' : 'cursor-grab'}`}
                    style={{
                      left: `${(item.x / CANVAS_WIDTH) * 100}%`,
                      top: `${(item.y / CANVAS_HEIGHT) * 100}%`,
                    }}
                    title="Drag to move, or click two components to connect"
                    role="button"
                    tabIndex={0}
                    aria-label={`${item.type}. Drag to move or select to connect.`}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        handleComponentClick(item.id)
                      }
                    }}
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${componentColors[item.type]}`}>
                      <Icon size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-bold text-white">
                        {item.type}
                      </span>
                      <span className="block text-[10px] text-slate-400">
                        {isSelected ? 'Selected' : 'Circuit part'}
                      </span>
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${item.type}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        removeComponent(item.id)
                      }}
                      className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-[#343b45] text-slate-300 hover:bg-red-500 hover:text-white"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )
              })}

              {circuit.components.length === 0 && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-[var(--color-accent)]">
                    <CircuitBoard size={27} />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-white">
                    Your workspace is empty
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    Add a component from the panel to begin.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] px-4 py-3">
            <p className="text-xs text-[var(--color-muted)]" role="status" aria-live="polite">{message}</p>
            <p className="text-[10px] text-slate-500">
              900 × 560 workspace
            </p>
          </div>
        </section>
      </div>

      <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4">
        <p className="text-sm font-semibold text-amber-300">
          Prototype notice
        </p>
        <p className="mt-1 text-xs leading-5 text-[var(--color-muted)]">
          Connections in this version are visual only. They do not verify
          electrical continuity, component polarity, voltage compatibility,
          or circuit behavior. Do not use this canvas as a physical wiring
          instruction.
        </p>
      </div>
    </div>
  )
}
