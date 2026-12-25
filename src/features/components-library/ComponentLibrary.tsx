
import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  CircuitBoard,
  Cpu,
  Search,
  Zap,
} from 'lucide-react'

type Category = 'Passive' | 'Semiconductor' | 'Electromechanical'

type ComponentItem = {
  id: string
  name: string
  category: Category
  symbol: string
  description: string
  function: string
  specifications: { label: string; value: string }[]
  applications: string[]
  notes: string
}

const components: ComponentItem[] = [
  {
    id: 'resistor',
    name: 'Resistor',
    category: 'Passive',
    symbol: '─[ ]─',
    description: 'A resistor limits the flow of electrical current in a circuit.',
    function:
      'Resistors create a voltage drop when current flows through them. They are commonly used to limit current, divide voltage, and establish signal levels.',
    specifications: [
      { label: 'Unit', value: 'Ohm (Ω)' },
      { label: 'Common values', value: '220 Ω, 330 Ω, 1 kΩ, 10 kΩ' },
      { label: 'Power rating', value: '¼ W, ½ W, 1 W and higher' },
      { label: 'Tolerance', value: 'Often ±1% or ±5%' },
    ],
    applications: [
      'LED current limiting',
      'Voltage divider circuits',
      'Pull-up and pull-down circuits',
      'Signal conditioning',
    ],
    notes:
      'Choose a resistance value and power rating appropriate for the circuit. A resistor can become damaged if its power rating is exceeded.',
  },
  {
    id: 'capacitor',
    name: 'Capacitor',
    category: 'Passive',
    symbol: '─| |─',
    description:
      'A capacitor stores energy in an electric field between two conductive plates.',
    function:
      'Capacitors resist sudden changes in voltage. They are used for filtering, smoothing, timing, and temporary energy storage.',
    specifications: [
      { label: 'Unit', value: 'Farad (F)' },
      { label: 'Common values', value: '100 nF, 1 µF, 10 µF, 100 µF' },
      { label: 'Voltage rating', value: 'Maximum rated operating voltage' },
      { label: 'Types', value: 'Ceramic, electrolytic, film' },
    ],
    applications: [
      'Power supply smoothing',
      'Noise filtering',
      'Signal coupling',
      'Timing circuits',
    ],
    notes:
      'Electrolytic capacitors are polarized. Their positive and negative terminals must be connected correctly.',
  },
  {
    id: 'inductor',
    name: 'Inductor',
    category: 'Passive',
    symbol: '─∿∿∿─',
    description:
      'An inductor stores energy in a magnetic field when current flows through it.',
    function:
      'An inductor resists changes in current. Its behavior is important in filters, converters, and switching power supplies.',
    specifications: [
      { label: 'Unit', value: 'Henry (H)' },
      { label: 'Common values', value: '1 µH, 10 µH, 100 µH, 1 mH' },
      { label: 'Current rating', value: 'Maximum rated current' },
      { label: 'Types', value: 'Air core, ferrite core, iron core' },
    ],
    applications: [
      'DC-DC converters',
      'Power supply filters',
      'Radio frequency circuits',
      'Energy storage in switching circuits',
    ],
    notes:
      'Inductor current and saturation ratings matter when selecting one for a power circuit.',
  },
  {
    id: 'led',
    name: 'LED',
    category: 'Semiconductor',
    symbol: '─|>|─ ↗',
    description:
      'A light-emitting diode produces light when current flows through it in the forward direction.',
    function:
      'An LED converts electrical energy into light. It is a polarized component and normally requires current limiting.',
    specifications: [
      {
        label: 'Typical forward voltage',
        value: 'About 1.8–3.3 V, depending on type',
      },
      { label: 'Current', value: 'Check the specific LED datasheet' },
      { label: 'Polarity', value: 'Anode (+) and cathode (−)' },
      { label: 'Types', value: 'Red, green, blue, white, RGB' },
    ],
    applications: [
      'Status indicators',
      'Display systems',
      'Lighting',
      'Optical signaling',
    ],
    notes:
      'Use an appropriate current-limiting resistor. Forward voltage and recommended current vary by LED.',
  },
  {
    id: 'diode',
    name: 'Diode',
    category: 'Semiconductor',
    symbol: '─|>|─',
    description: 'A diode allows current to flow primarily in one direction.',
    function:
      'A diode conducts when forward-biased and blocks current when reverse-biased, within its rated limits.',
    specifications: [
      { label: 'Forward voltage', value: 'Depends on diode type and current' },
      { label: 'Maximum current', value: 'Specified in datasheet' },
      { label: 'Reverse voltage', value: 'Maximum rated reverse voltage' },
      { label: 'Types', value: 'Rectifier, signal, Schottky, Zener' },
    ],
    applications: [
      'AC-to-DC rectification',
      'Reverse polarity protection',
      'Signal detection',
      'Voltage regulation with Zener diodes',
    ],
    notes:
      "Check the diode's polarity, forward current, and reverse voltage ratings before using it.",
  },
  {
    id: 'bjt',
    name: 'BJT Transistor',
    category: 'Semiconductor',
    symbol: 'NPN / PNP',
    description:
      'A bipolar junction transistor uses a small base current to control a larger collector current.',
    function:
      'BJTs can operate as electronic switches or amplifiers. Common types are NPN and PNP.',
    specifications: [
      { label: 'Terminals', value: 'Base, collector, emitter' },
      { label: 'Types', value: 'NPN and PNP' },
      { label: 'Current gain', value: 'hFE, varies by device and conditions' },
      { label: 'Voltage rating', value: 'Check collector-emitter rating' },
    ],
    applications: [
      'Electronic switching',
      'Signal amplification',
      'Driver circuits',
      'Oscillators',
    ],
    notes:
      "Pin arrangements differ between transistor models. Always check the manufacturer's datasheet.",
  },
  {
    id: 'mosfet',
    name: 'MOSFET',
    category: 'Semiconductor',
    symbol: 'G  D  S',
    description:
      'A MOSFET is a voltage-controlled transistor commonly used for switching and amplification.',
    function:
      'A voltage applied to the gate controls current through the drain-source path.',
    specifications: [
      { label: 'Terminals', value: 'Gate, drain, source' },
      { label: 'Types', value: 'N-channel and P-channel' },
      { label: 'Key specification', value: 'RDS(on)' },
      { label: 'Other ratings', value: 'Gate voltage, drain current, power' },
    ],
    applications: [
      'Motor control',
      'LED drivers',
      'Power conversion',
      'Digital switching',
    ],
    notes:
      'A logic-level MOSFET is designed to work with lower gate-drive voltages. Check RDS(on) at the intended gate voltage.',
  },
  {
    id: 'ic',
    name: 'Integrated Circuit',
    category: 'Semiconductor',
    symbol: '┌ IC ┐',
    description:
      'An integrated circuit contains multiple electronic components manufactured together on a semiconductor chip.',
    function:
      'An IC performs a specific electronic function. It may contain amplifiers, logic gates, timers, processors, or other circuits.',
    specifications: [
      { label: 'Package', value: 'DIP, SOIC, QFN, and others' },
      { label: 'Supply voltage', value: 'Depends on the IC' },
      { label: 'Pin count', value: 'Varies by device' },
      { label: 'Documentation', value: 'Manufacturer datasheet' },
    ],
    applications: [
      'Microcontrollers',
      'Signal processing',
      'Logic circuits',
      'Power management',
    ],
    notes:
      "An IC's pinout and operating limits are device-specific. Use its datasheet before connecting it.",
  },
  {
    id: 'switch',
    name: 'Switch',
    category: 'Electromechanical',
    symbol: '─o/ o─',
    description: 'A switch opens or closes an electrical connection.',
    function:
      'A switch controls whether current can flow through a circuit. Different switches provide different contact arrangements.',
    specifications: [
      { label: 'Common types', value: 'SPST, SPDT, DPDT' },
      { label: 'Contact rating', value: 'Maximum voltage and current' },
      { label: 'Operation', value: 'Toggle, pushbutton, slide' },
      { label: 'State', value: 'Normally open or normally closed' },
    ],
    applications: [
      'Power control',
      'User input',
      'Mode selection',
      'Limit detection',
    ],
    notes:
      'Check the switch contact rating and whether its normal state is open or closed.',
  },
  {
    id: 'potentiometer',
    name: 'Potentiometer',
    category: 'Passive',
    symbol: '─[ ]─ ↗',
    description:
      'A potentiometer is an adjustable resistor with three terminals.',
    function:
      'Its movable wiper changes the resistance between the wiper and either end terminal. It can also be used as an adjustable voltage divider.',
    specifications: [
      { label: 'Unit', value: 'Ohm (Ω)' },
      { label: 'Common values', value: '1 kΩ, 10 kΩ, 100 kΩ' },
      { label: 'Terminals', value: 'Two ends and a wiper' },
      { label: 'Types', value: 'Rotary, slide, trimmer' },
    ],
    applications: [
      'Adjustable voltage dividers',
      'Volume controls',
      'Sensor calibration',
      'Analog input experiments',
    ],
    notes:
      'The center terminal is usually the wiper. Verify the terminal arrangement for the specific part.',
  },
]

const categories = [
  'All',
  'Passive',
  'Semiconductor',
  'Electromechanical',
] as const

type CategoryFilter = (typeof categories)[number]

export default function ComponentLibrary() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] =
    useState<CategoryFilter>('All')
  const [selectedId, setSelectedId] = useState('resistor')

  const filteredComponents = useMemo(() => {
    const query = search.trim().toLowerCase()

    return components.filter((item) => {
      const matchesCategory =
        activeCategory === 'All' || item.category === activeCategory

      const searchableText = [
        item.name,
        item.category,
        item.description,
        item.function,
        ...item.applications,
        ...item.specifications.map(
          (specification) =>
            `${specification.label} ${specification.value}`,
        ),
      ]
        .join(' ')
        .toLowerCase()

      return matchesCategory && searchableText.includes(query)
    })
  }, [search, activeCategory])

  const selectedComponent = filteredComponents.find(
    (item) => item.id === selectedId,
  )

  const detailComponent = selectedComponent ?? filteredComponents[0]

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 md:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full border border-white/5" />
        <div className="relative z-10 max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--color-accent)]/20 bg-[var(--color-accent-soft)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-accent)]">
            <BookOpen size={14} />
            Engineering reference
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
            Component library
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--color-muted)] md:text-base">
            Explore the electronic components used to build circuits.
            Learn their functions, specifications, and common applications.
          </p>

          <div className="mt-6 flex flex-wrap gap-5 text-xs text-[var(--color-muted)]">
            <span className="flex items-center gap-2">
              <CircuitBoard size={15} className="text-[var(--color-accent)]" />
              {components.length} components
            </span>
            <span className="flex items-center gap-2">
              <Cpu size={15} className="text-[var(--color-accent)]" />
              3 categories
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">
              Browse components
            </h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Search the library or filter by component type.
            </p>
          </div>

          <div className="relative w-full lg:max-w-sm">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search components..."
              aria-label="Search components"
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] py-3 pl-10 pr-4 text-sm text-white outline-none transition-colors placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2" aria-label="Component categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                activeCategory === category
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:bg-white/5 hover:text-white'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.85fr)]">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold text-[var(--color-muted)]">
                {filteredComponents.length} results
              </p>
              <p className="text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
                Select a component
              </p>
            </div>

            {filteredComponents.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredComponents.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    aria-pressed={detailComponent?.id === item.id}
                    className={`group min-w-0 rounded-xl border p-4 text-left transition-all ${
                      detailComponent?.id === item.id
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-white/20 hover:bg-[var(--color-surface-raised)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/5 bg-[#151a20] font-mono text-sm font-bold text-[var(--color-accent)]">
                        {item.symbol}
                      </div>
                      <ArrowUpRight
                        size={16}
                        className="shrink-0 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-accent)]"
                      />
                    </div>

                    <h3 className="mt-4 font-bold text-white">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)]">
                      {item.category}
                    </p>
                    <p className="mt-3 line-clamp-2 text-xs leading-5 text-[var(--color-muted)]">
                      {item.description}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
                <Search
                  size={25}
                  className="mx-auto text-[var(--color-muted)]"
                />
                <h3 className="mt-3 font-semibold text-white">
                  No components found
                </h3>
                <p className="mt-2 text-sm text-[var(--color-muted)]">
                  Try another search term or category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setActiveCategory('All')
                  }}
                  className="mt-4 text-xs font-semibold text-[var(--color-accent)] hover:text-orange-400"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {detailComponent && (
            <aside
              className="h-fit overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
              aria-live="polite"
            >
              <div className="border-b border-[var(--color-border)] p-5 md:p-6">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                  <Zap size={13} />
                  Component details
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[var(--color-accent)]/20 bg-[var(--color-accent-soft)] font-mono text-sm font-bold text-[var(--color-accent)]">
                    {detailComponent.symbol}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xl font-bold text-white">
                      {detailComponent.name}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--color-muted)]">
                      {detailComponent.category}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-6 text-[var(--color-muted)]">
                  {detailComponent.description}
                </p>
              </div>

              <div className="space-y-6 p-5 md:p-6">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    How it works
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">
                    {detailComponent.function}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    Key specifications
                  </h3>
                  <div className="mt-3 divide-y divide-[var(--color-border)]">
                    {detailComponent.specifications.map((specification) => (
                      <div
                        key={specification.label}
                        className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:gap-4"
                      >
                        <span className="text-xs text-[var(--color-muted)]">
                          {specification.label}
                        </span>
                        <span className="text-xs font-semibold text-white sm:text-right">
                          {specification.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    Common applications
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {detailComponent.applications.map((application) => (
                      <li
                        key={application}
                        className="flex items-start gap-2 text-sm text-[var(--color-muted)]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]" />
                        {application}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[var(--color-accent)]/15 bg-[var(--color-accent-soft)] p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)]">
                    Engineering note
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[var(--color-muted)]">
                    {detailComponent.notes}
                  </p>
                </div>
              </div>
            </aside>
          )}
        </div>
      </section>
    </div>
  )
}
