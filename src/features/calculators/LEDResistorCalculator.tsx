
import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  CircuitBoard,
  Lightbulb,
  RotateCcw,
  Zap,
} from 'lucide-react'
import { calculateLedResistor } from './logic/ledResistor'
import SaveCalculationControl from '../notebook/SaveCalculationControl'

function formatNumber(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return '—'

  if (Math.abs(value) >= 0.001 && Math.abs(value) < 1000000) {
    return Number(value.toPrecision(digits)).toLocaleString('en-US', {
      maximumFractionDigits: digits,
    })
  }

  return value.toExponential(3)
}

function formatResistance(value: number): string {
  if (value >= 1000000) {
    return `${formatNumber(value / 1000000)} MΩ`
  }

  if (value >= 1000) {
    return `${formatNumber(value / 1000)} kΩ`
  }

  return `${formatNumber(value)} Ω`
}

function CircuitDiagram() {
  return (
    <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[#17191d] p-3">
      <svg
        viewBox="0 0 600 190"
        role="img"
        aria-label="Series LED circuit with a voltage supply, resistor, LED, and return path"
        className="h-auto w-full"
      >
        <g
          fill="none"
          stroke="#a5adb7"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M75 65 H175" />
          <path d="M275 65 H390" />
          <path d="M435 65 H525 V145 H75" />
          <path d="M75 65 V87 M75 115 V145" />
          <path d="M65 87 H85 M65 115 H85" />
        </g>

        <path
          d="M175 65 L185 48 L200 82 L215 48 L230 82 L245 48 L260 82 L275 65"
          fill="none"
          stroke="#ff4f00"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        <g
          stroke="#ff4f00"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M390 43 L430 65 L390 87 Z" fill="#ff4f00" />
          <path d="M435 42 V88" fill="none" />
          <path d="M402 35 L419 18 M410 18 H419 V27" fill="none" />
          <path d="M420 43 L437 26 M428 26 H437 V35" fill="none" />
        </g>

        <g fill="#f4f5f6" fontSize="13" textAnchor="middle">
          <text x="75" y="27">Supply</text>
          <text x="225" y="27">Series resistor</text>
          <text x="415" y="27">LED</text>
          <text x="75" y="174">Return</text>
        </g>

        <g fill="#a5adb7" fontSize="11" textAnchor="middle">
          <text x="75" y="103">+</text>
          <text x="225" y="105">R</text>
          <text x="415" y="112">LED</text>
        </g>
      </svg>

      <p className="mt-1 text-center text-[10px] text-[var(--color-muted)]">
        Simplified series circuit — supply, resistor, LED, and return.
      </p>
    </div>
  )
}

export default function LEDResistorCalculator() {
  const [supplyVoltage, setSupplyVoltage] = useState('5')
  const [forwardVoltage, setForwardVoltage] = useState('2')
  const [desiredCurrent, setDesiredCurrent] = useState('20')

  const supply = Number(supplyVoltage)
  const forward = Number(forwardVoltage)
  const currentMilliAmps = Number(desiredCurrent)

  const inputsArePresent =
    supplyVoltage.trim() !== '' &&
    forwardVoltage.trim() !== '' &&
    desiredCurrent.trim() !== ''

  const inputsAreFinite =
    Number.isFinite(supply) &&
    Number.isFinite(forward) &&
    Number.isFinite(currentMilliAmps)

  const validationMessage = useMemo(() => {
    if (!inputsArePresent) {
      return 'Enter all three values to calculate a resistor.'
    }

    if (!inputsAreFinite) return 'Enter valid numerical values.'
    if (supply <= 0) return 'Supply voltage must be greater than zero.'
    if (forward <= 0) {
      return 'LED forward voltage must be greater than zero.'
    }

    if (forward >= supply) {
      return 'Supply voltage must be greater than LED forward voltage.'
    }

    if (currentMilliAmps <= 0) {
      return 'Desired LED current must be greater than zero.'
    }

    if (currentMilliAmps > 1000) {
      return 'Enter current in milliamps. The value must not exceed 1000 mA.'
    }

    return null
  }, [
    inputsArePresent,
    inputsAreFinite,
    supply,
    forward,
    currentMilliAmps,
  ])

  const calculation = useMemo(() => {
    if (validationMessage) return null

    return calculateLedResistor({
      supplyVoltage: supply,
      forwardVoltage: forward,
      desiredCurrentMilliAmps: currentMilliAmps,
    })
  }, [supply, forward, currentMilliAmps, validationMessage])

  const results =
    calculation?.valid === true ? calculation.results : null

  const calculationError =
    calculation?.valid === false ? calculation.error : null

  function resetCalculator() {
    setSupplyVoltage('5')
    setForwardVoltage('2')
    setDesiredCurrent('20')
  }

  const inputFields = [
    {
      label: 'Supply voltage',
      description: 'Voltage provided by your power source.',
      value: supplyVoltage,
      setter: setSupplyVoltage,
      unit: 'V',
      placeholder: '5',
      id: 'supply-voltage',
    },
    {
      label: 'LED forward voltage',
      description: 'Use the LED datasheet value.',
      value: forwardVoltage,
      setter: setForwardVoltage,
      unit: 'V',
      placeholder: '2',
      id: 'forward-voltage',
    },
    {
      label: 'Desired LED current',
      description: 'Use a current within the LED datasheet limits.',
      value: desiredCurrent,
      setter: setDesiredCurrent,
      unit: 'mA',
      placeholder: '20',
      id: 'desired-current',
    },
  ]

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-accent)]">
          <Lightbulb size={15} />
          LED circuit design
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              LED resistor calculator
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--color-muted)]">
              Calculate a series resistor for an LED using your supply
              voltage, LED forward voltage, and desired current.
            </p>
          </div>

          <button
            type="button"
            onClick={resetCalculator}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-muted)] transition-colors hover:bg-white/5 hover:text-white"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
              <CircuitBoard size={20} />
            </div>
            <div>
              <h2 className="font-bold text-white">Circuit parameters</h2>
              <p className="text-xs text-[var(--color-muted)]">
                Enter the electrical specifications.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {inputFields.map((field) => (
              <div key={field.id} className="space-y-2">
                <label
                  htmlFor={field.id}
                  className="block text-sm font-semibold text-white"
                >
                  {field.label}
                </label>

                <p className="text-xs text-[var(--color-muted)]">
                  {field.description}
                </p>

                <div className="flex overflow-hidden rounded-lg border border-[var(--color-border)] bg-[#17191d] focus-within:border-[var(--color-accent)]">
                  <input
                    id={field.id}
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    value={field.value}
                    onChange={(event) =>
                      field.setter(event.target.value)
                    }
                    placeholder={field.placeholder}
                    className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-slate-600"
                  />

                  <span className="flex min-w-14 items-center justify-center border-l border-[var(--color-border)] px-3 text-sm font-semibold text-[var(--color-muted)]">
                    {field.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-lg border border-[var(--color-border)] bg-[#17191d]/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-muted)]">
              <Zap size={14} className="text-[var(--color-accent)]" />
              Resistance formula
            </div>

            <p className="mt-3 font-mono text-base text-white">
              R = (Vs − Vf) ÷ I
            </p>

            <p className="mt-2 text-xs leading-5 text-[var(--color-muted)]">
              Resistor voltage equals supply voltage minus LED forward
              voltage. Divide by current in amperes.
            </p>
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-sidebar)] text-[var(--color-accent)]">
                <Activity size={20} />
              </div>
              <div>
                <h2 className="font-bold text-white">
                  Resistor recommendation
                </h2>
                <p className="text-xs text-[var(--color-muted)]">
                  Calculated values and component selection.
                </p>
              </div>
            </div>

            {validationMessage ? (
              <div
                role="status"
                className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4"
              >
                <AlertTriangle
                  size={18}
                  className="mt-0.5 shrink-0 text-amber-400"
                />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Check your inputs
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[var(--color-muted)]">
                    {validationMessage}
                  </p>
                </div>
              </div>
            ) : calculationError ? (
              <div
                role="status"
                className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4"
              >
                <AlertTriangle
                  size={18}
                  className="mt-0.5 shrink-0 text-amber-400"
                />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Calculation unavailable
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[var(--color-muted)]">
                    {calculationError}
                  </p>
                </div>
              </div>
            ) : results ? (
              <div className="space-y-3">
                <div className="rounded-lg border border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)] p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    Recommended standard resistor
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-white">
                    {formatResistance(results.standardResistance)}
                  </p>
                  <p className="mt-2 text-xs text-[var(--color-muted)]">
                    Ideal calculated resistance:{' '}
                    {formatResistance(results.idealResistance)}
                  </p>
                </div>

                {[
                  {
                    label: 'Voltage across resistor',
                    value: `${formatNumber(results.voltageAcrossResistor)} V`,
                  },
                  {
                    label: 'Actual LED current',
                    value: `${formatNumber(results.actualCurrentMilliAmps)} mA`,
                  },
                  {
                    label: 'Resistor power dissipation',
                    value: `${formatNumber(results.actualPower * 1000)} mW`,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] bg-[#17191d]/50 p-3"
                  >
                    <span className="text-xs text-[var(--color-muted)]">
                      {item.label}
                    </span>
                    <span className="text-sm font-bold text-white">
                      {item.value}
                    </span>
                  </div>
                ))}

                <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] bg-[#17191d]/50 p-3">
                  <span className="text-xs text-[var(--color-muted)]">
                    Suggested minimum power rating
                  </span>
                  {results.recommendedPower !== null ? (
                    <span className="text-sm font-bold text-white">
                      {results.recommendedPower} W
                    </span>
                  ) : (
                    <span className="text-right text-xs font-semibold text-amber-400">
                      No listed rating meets the 2× margin
                    </span>
                  )}
                </div>
              </div>
            ) : null}
          </section>

          <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-6">
            <h2 className="mb-4 font-bold text-white">Circuit layout</h2>
            <CircuitDiagram />
          </section>
        </div>
      </div>

      {results && (
        <SaveCalculationControl
          calculator="LED resistor"
          title="LED series resistor calculation"
          inputs={[
            { label: 'Supply voltage', value: `${supplyVoltage} V` },
            { label: 'LED forward voltage', value: `${forwardVoltage} V` },
            { label: 'Desired LED current', value: `${desiredCurrent} mA` },
          ]}
          results={[
            { label: 'Ideal resistance', value: `${formatResistance(results.idealResistance)}` },
            { label: 'Selected standard resistance', value: `${formatResistance(results.standardResistance)}` },
            { label: 'Actual LED current', value: `${formatNumber(results.actualCurrentMilliAmps)} mA` },
            { label: 'Resistor power dissipation', value: `${formatNumber(results.actualPower * 1000)} mW` },
            { label: 'Required power rating with 2× margin', value: `${formatNumber(results.requiredPowerRating)} W` },
            { label: 'Recommended standard power rating', value: results.recommendedPower === null ? 'No supported rating' : `${formatNumber(results.recommendedPower)} W` },
          ]}
          formula="R = (Vs − Vf) ÷ I; P = I² × R"
          steps={[
            'Convert the desired LED current from milliamps to amps.',
            'Subtract LED forward voltage from supply voltage.',
            'Divide the resistor voltage by current to find ideal resistance.',
            'Round resistance upward to the next supported standard value.',
            'Recalculate actual current and resistor power using the selected value.',
          ]}
        />
      )}

      <section className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle
            size={18}
            className="mt-0.5 shrink-0 text-amber-400"
          />
          <div>
            <h2 className="text-sm font-bold text-white">
              Engineering considerations
            </h2>
            <ul className="mt-2 space-y-2 text-xs leading-5 text-[var(--color-muted)]">
              <li>
                Always check the LED manufacturer's datasheet for forward
                voltage and maximum continuous current.
              </li>
              <li>
                The recommended standard resistance is rounded upward so
                the calculated current does not exceed the requested
                current under the stated ideal assumptions.
              </li>
              <li>
                The power recommendation uses a 2× margin over calculated
                dissipation. Check the resistor manufacturer's derating
                specifications and operating temperature.
              </li>
              <li>
                This calculator assumes a constant supply voltage and a
                single LED in a simple series circuit. Real component
                tolerances and supply variation can change the result.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
