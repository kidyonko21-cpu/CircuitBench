
import { useState } from 'react'
import {
  Activity,
  ArrowRight,
  BookOpen,
  CircuitBoard,
  ClipboardList,
  Component,
  Cpu,
  Lightbulb,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import OhmsLawCalculator from '../../features/calculators/OhmsLawCalculator'
import LEDResistorCalculator from '../../features/calculators/LEDResistorCalculator'
import VoltageDividerCalculator from '../../features/calculators/VoltageDividerCalculator'
import ProjectNotebook from '../../features/notebook/ProjectNotebook'
import ComponentLibrary from '../../features/components-library/ComponentLibrary'
import CircuitBuilder from '../../features/circuit-builder/CircuitBuilder'
import BillOfMaterials from '../../features/bill-of-materials/BillOfMaterials'

const tools = [
  {
    title: "Ohm's Law",
    description:
      'Calculate voltage, current, resistance, and power with interactive electrical formulas.',
    icon: Activity,
    path: '/calculators',
    tag: 'Calculator',
    number: '01',
  },
  {
    title: 'Circuit Builder',
    description:
      'Create circuit layouts, place electronic components, and connect them in a visual workspace.',
    icon: CircuitBoard,
    path: '/builder',
    tag: 'Design tool',
    number: '02',
  },
  {
    title: 'Component library',
    description:
      'Explore electronic components, understand their specifications, and learn how they work.',
    icon: Component,
    path: '/components',
    tag: 'Reference',
    number: '03',
  },
  {
    title: 'Project notebook',
    description:
      'Keep your engineering ideas, calculations, experiments, and project notes organized.',
    icon: BookOpen,
    path: '/notebook',
    tag: 'Workspace',
    number: '04',
  },
  {
    title: 'Bill of materials',
    description:
      'Build and manage component lists for your electronics projects.',
    icon: ClipboardList,
    path: '/materials',
    tag: 'Planning',
    number: '05',
  },
]

export function DashboardPage() {
  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 md:p-9">
        <div className="pointer-events-none absolute -right-12 -top-16 hidden h-80 w-80 rounded-full border border-white/5 md:block" />
        <div className="pointer-events-none absolute -right-2 -top-6 hidden h-60 w-60 rounded-full border border-white/5 md:block" />
        <div className="pointer-events-none absolute right-16 top-12 hidden h-32 w-32 rounded-full border border-[var(--color-accent)]/10 md:block" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--color-accent)]/20 bg-[var(--color-accent-soft)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-accent)]">
            <CircuitBoard size={14} />
            Your engineering workspace
          </div>

          <h1 className="max-w-2xl text-3xl font-bold leading-tight tracking-tight text-white md:text-5xl">
            Build circuits.
            <span className="block text-[var(--color-accent)]">
              Understand electronics.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-[var(--color-muted)] md:text-base">
            A practical workspace for exploring electronics, performing
            electrical calculations, learning component fundamentals, and
            organizing your engineering projects.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/calculators"
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-950/20 transition-all hover:-translate-y-0.5 hover:bg-orange-600"
            >
              Explore calculators
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/components"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-white/[0.03] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/[0.07]"
            >
              Browse components
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Zap size={16} className="text-[var(--color-accent)]" />
              <h2 className="text-lg font-bold tracking-tight text-white">
                Engineering tools
              </h2>
            </div>

            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Everything you need to organize your electronics work.
            </p>
          </div>

          <span className="rounded-md border border-[var(--color-border)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            5 workspaces
          </span>
        </div>

        <div className="dashboard-grid">
          {tools.map(
            ({ title, description, icon: Icon, path, tag, number }) => (
              <Link
                key={path}
                to={path}
                className="group relative overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-accent)]/60 hover:bg-[var(--color-surface-raised)] hover:shadow-xl hover:shadow-black/20 md:p-6"
              >
                <div className="absolute right-5 top-5 text-xs font-semibold tracking-widest text-white/20">
                  {number}
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--color-accent)]/15 bg-[var(--color-accent-soft)] text-[var(--color-accent)] transition-colors group-hover:bg-[var(--color-accent)] group-hover:text-white">
                  <Icon size={22} strokeWidth={1.8} />
                </div>

                <div className="mt-6">
                  <div className="mb-2">
                    <span className="rounded-md border border-[var(--color-border)] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[var(--color-muted)]">
                      {tag}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white">
                    {title}
                  </h3>

                  <p className="mt-2 min-h-[3rem] text-sm leading-6 text-[var(--color-muted)]">
                    {description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
                  <span className="text-xs font-semibold text-[var(--color-accent)]">
                    Open workspace
                  </span>

                  <ArrowRight
                    size={16}
                    className="text-[var(--color-muted)] transition-all group-hover:translate-x-1 group-hover:text-[var(--color-accent)]"
                  />
                </div>
              </Link>
            ),
          )}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between md:p-7">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-sidebar)] text-[var(--color-accent)]">
              <Cpu size={22} />
            </div>

            <div>
              <h2 className="font-bold text-white">
                Your engineering workspace
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-muted)]">
                Start with the calculators, explore the component library,
                and keep your project documentation in one organized place.
                More engineering tools will be added as CircuitBench develops.
              </p>
            </div>
          </div>

          <Link
            to="/notebook"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[var(--color-accent)] transition-colors hover:text-orange-400"
          >
            Open notebook
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  )
}

function PlaceholderPage({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-accent)]">
          CircuitBench workspace
        </p>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
          {title}
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--color-muted)]">
          {description}
        </p>
      </div>

      <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-8">
        <div className="mx-auto flex max-w-md flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
            <CircuitBoard size={23} />
          </div>

          <h2 className="mt-4 font-semibold text-white">
            Workspace under development
          </h2>

          <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">
            This area will receive its interactive engineering tools in a
            later development stage.
          </p>
        </div>
      </div>
    </section>
  )
}

export function CalculatorPage() {
  const [activeCalculator, setActiveCalculator] = useState<
    'ohms' | 'led' | 'divider'
  >('ohms')

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-accent)]">
            Engineering tools
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
            Calculators
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Select an electrical calculator.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-2"
          aria-label="Calculator selection"
        >
          <button
            type="button"
            aria-pressed={activeCalculator === 'ohms'}
            onClick={() => setActiveCalculator('ohms')}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors ${
              activeCalculator === 'ohms'
                ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                : 'border-[var(--color-border)] text-[var(--color-muted)] hover:bg-white/5 hover:text-white'
            }`}
          >
            <Activity size={15} />
            Ohm's Law
          </button>

          <button
            type="button"
            aria-pressed={activeCalculator === 'led'}
            onClick={() => setActiveCalculator('led')}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors ${
              activeCalculator === 'led'
                ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                : 'border-[var(--color-border)] text-[var(--color-muted)] hover:bg-white/5 hover:text-white'
            }`}
          >
            <Lightbulb size={15} />
            LED resistor
          </button>

          <button
            type="button"
            aria-pressed={activeCalculator === 'divider'}
            onClick={() => setActiveCalculator('divider')}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors ${
              activeCalculator === 'divider'
                ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                : 'border-[var(--color-border)] text-[var(--color-muted)] hover:bg-white/5 hover:text-white'
            }`}
          >
            <Zap size={15} />
            Voltage divider
          </button>
        </div>
      </div>

      {activeCalculator === 'ohms' ? (
        <OhmsLawCalculator />
      ) : activeCalculator === 'led' ? (
        <LEDResistorCalculator />
      ) : (
        <VoltageDividerCalculator />
      )}
    </div>
  )
}

export function ComponentsPage() {
  return <ComponentLibrary />
}

export function CircuitBuilderPage() {
  return <CircuitBuilder />
}

export function NotebookPage() {
  return <ProjectNotebook />
}

export function BillOfMaterialsPage() {
  return <BillOfMaterials />
}

export function NotFoundPage() {
  return (
    <PlaceholderPage
      title="Page not found"
      description="The requested workspace does not exist."
    />
  )
}
