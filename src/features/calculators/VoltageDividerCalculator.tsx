
import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  CircuitBoard,
  RotateCcw,
  Zap,
} from 'lucide-react'
import { calculateVoltageDivider } from './logic/voltageDivider'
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
        viewBox="0 0 600 280"
        role="img"
        aria-label="Voltage divider with R1 and R2 in series. Vout is measured across R2."
        className="block h-auto w-full"
      >
        <g
          fill="none"
          stroke="#a5adb7"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M90 55 H210" />
          <path d="M90 55 V115" />
          <path d="M90 135 V155" />
          <path d="M210 55 V85" />
          <path d="M210 145 V165" />
          <path d="M210 225 V245" />
          <path d="M210 245 H90 V155" />
          <path d="M210 155 H450" />
          <path d="M70 115 H110" strokeWidth="3.5" />
          <path d="M78 135 H102" strokeWidth="2.5" />
          <path d="M90 245 V252" />
          <path d="M72 252 H108" />
          <path d="M78 259 H102" />
          <path d="M84 266 H96" />
        </g>

        <g
          fill="none"
          stroke="#ff4f00"
          strokeWidth="3"
          strokeLinejoin="round"
        >
          <path d="M210 85 L195 95 L225 105 L195 115 L225 125 L195 135 L210 145" />
          <path d="M210 165 L195 175 L225 185 L195 195 L225 205 L195 215 L210 225" />
        </g>

        <g fill="#f4f5f6" fontSize="13" textAnchor="middle">
          <text x="90" y="30">Vin</text>
          <text x="270" y="108">R1</text>
          <text x="270" y="195">R2</text>
          <text x="480" y="150">Vout</text>
          <text x="90" y="278">Ground</text>
        </g>

        <g fill="#a5adb7" fontSize="11" textAnchor="middle">
          <text x="90" y="100">+</text>
          <text x="90" y="155">−</text>
          <text x="270" y="128">Upper resistor</text>
          <text x="270" y="215">Lower resistor</text>
        </g>

        <circle cx="210" cy="155" r="4" fill="#ff4f00" />
        <circle cx="450" cy="155" r="4" fill="#ff4f00" />
      </svg>

      <p className="mt-2 text-center text-[10px] leading-5 text-[var(--color-muted)]">
        Unloaded voltage divider. Vout is measured from the R1/R2 junction
        to ground, across R2.
      </p>
    </div>
  )
}

export default function VoltageDividerCalculator() {
  const [inputVoltage, setInputVoltage] = useState('5')
  const [resistorOne, setResistorOne] = useState('1000')
  const [resistorTwo, setResistorTwo] = useState('1000')

  const voltage = Number(inputVoltage)
  const r1 = Number(resistorOne)
  const r2 = Number(resistorTwo)

  const inputsArePresent =
    inputVoltage.trim() !== '' &&
    resistorOne.trim() !== '' &&
    resistorTwo.trim() !== ''

  const inputsAreFinite =
    Number.isFinite(voltage) &&
    Number.isFinite(r1) &&
    Number.isFinite(r2)

  const validationMessage = useMemo(() => {
    if (!inputsArePresent) {
      return 'Enter all three values to calculate the voltage divider.'
    }

    if (!inputsAreFinite) return 'Enter valid numerical values.'
    if (voltage <= 0) return 'Input voltage must be greater than zero.'

    if (r1 <= 0 || r2 <= 0) {
      return 'Both resistor values must be greater than zero.'
    }

    return null
  }, [inputsArePresent, inputsAreFinite, voltage, r1, r2])

  const calculation = useMemo(() => {
    if (validationMessage) return null

    return calculateVoltageDivider({
      inputVoltage: voltage,
      upperResistance: r1,
      lowerResistance: r2,
    })
  }, [voltage, r1, r2, validationMessage])

  const results =
    calculation?.valid === true ? calculation.results : null

  const calculationError =
    calculation?.valid === false ? calculation.error : null

  function resetCalculator() {
    setInputVoltage('5')
    setResistorOne('1000')
    setResistorTwo('1000')
  }

  const inputFields = [
    {
      label: 'Input voltage',
      description: 'Voltage supplied to the divider.',
      value: inputVoltage,
      setter: setInputVoltage,
      unit: 'V',
      placeholder: '5',
      id: 'divider-input-voltage',
    },
    {
      label: 'Resistor 1',
      description: 'Upper resistor between input and output.',
      value: resistorOne,
      setter: setResistorOne,
      unit: 'Ω',
      placeholder: '1000',
      id: 'divider-resistor-one',
    },
    {
      label: 'Resistor 2',
      description: 'Lower resistor between output and ground.',
      value: resistorTwo,
      setter: setResistorTwo,
      unit: 'Ω',
      placeholder: '1000',
      id: 'divider-resistor-two',
    },
  ]

  return (
    <div className="relative z-0 space-y-8">
      <section>
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-accent)]">
          <CircuitBoard size={15} />
          Voltage divider design
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Voltage divider calculator
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--color-muted)]">
              Calculate output voltage, current, and resistor power
              dissipation using two series resistors.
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

      <div className="grid min-w-0 gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-7">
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

                <div className="flex min-w-0 overflow-hidden rounded-lg border border-[var(--color-border)] bg-[#17191d] focus-within:border-[var(--color-accent)]">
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

                  <span className="flex min-w-14 shrink-0 items-center justify-center border-l border-[var(--color-border)] px-3 text-sm font-semibold text-[var(--color-muted)]">
                    {field.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-lg border border-[var(--color-border)] bg-[#17191d]/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-muted)]">
              <Zap size={14} className="text-[var(--color-accent)]" />
              Voltage divider formula
            </div>

            <p className="mt-3 break-words font-mono text-base text-white">
              Vout = Vin × R2 / (R1 + R2)
            </p>

            <p className="mt-2 text-xs leading-5 text-[var(--color-muted)]">
              Output voltage is measured across R2, the lower resistor.
              This formula assumes no load is connected to the output.
            </p>
          </div>
        </section>

        <div className="min-w-0 space-y-6">
          <section className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-sidebar)] text-[var(--color-accent)]">
                <Activity size={20} />
              </div>
              <div>
                <h2 className="font-bold text-white">Divider results</h2>
                <p className="text-xs text-[var(--color-muted)]">
                  Calculated electrical values.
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
            ) : results ? (
              <div className="space-y-3">
                <div className="relative z-0 rounded-lg border border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)] p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    Output voltage — across R2
                  </p>
                  <p className="mt-2 break-words text-3xl font-bold tracking-tight text-white">
                    {formatNumber(results.outputVoltage)} V
                  </p>
                </div>

                <div className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] bg-[#17191d]/50 p-3">
                  <span className="text-xs text-[var(--color-muted)]">
                    Voltage across R1
                  </span>
                  <span className="text-sm font-bold text-white">
                    {formatNumber(results.voltageAcrossUpper)} V
                  </span>
                </div>

                {[
                  {
                    label: 'Divider current',
                    value: `${formatNumber(results.currentMilliAmps)} mA`,
                  },
                  {
                    label: 'Total resistance',
                    value: formatResistance(results.totalResistance),
                  },
                  {
                    label: 'Power dissipation — R1',
                    value: `${formatNumber(results.upperPower * 1000)} mW`,
                  },
                  {
                    label: 'Power dissipation — R2',
                    value: `${formatNumber(results.lowerPower * 1000)} mW`,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] bg-[#17191d]/50 p-3"
                  >
                    <span className="text-xs text-[var(--color-muted)]">
                      {item.label}
                    </span>
                    <span className="text-right text-sm font-bold text-white">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div
                role="status"
                className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-[var(--color-muted)]"
              >
                {calculationError ??
                  'The calculated values are unavailable. Check your inputs.'}
              </div>
            )}
          </section>

          <section className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-6">
            <h2 className="mb-4 font-bold text-white">Circuit layout</h2>
            <CircuitDiagram />
          </section>
        </div>
      </div>

      {results && (
        <SaveCalculationControl
          calculator="Voltage divider"
          title="Voltage divider calculation"
          inputs={[
            { label: 'Input voltage', value: `${inputVoltage} V` },
            { label: 'Upper resistor (R1)', value: `${resistorOne} Ω` },
            { label: 'Lower resistor (R2)', value: `${resistorTwo} Ω` },
          ]}
          results={[
            { label: 'Output voltage across R2', value: `${formatNumber(results.outputVoltage)} V` },
            { label: 'Voltage across R1', value: `${formatNumber(results.voltageAcrossUpper)} V` },
            { label: 'Divider current', value: `${formatNumber(results.currentMilliAmps)} mA` },
            { label: 'Total resistance', value: formatResistance(results.totalResistance) },
            { label: 'Power dissipation — R1', value: `${formatNumber(results.upperPower * 1000)} mW` },
            { label: 'Power dissipation — R2', value: `${formatNumber(results.lowerPower * 1000)} mW` },
          ]}
          formula="Vout = Vin × R2 / (R1 + R2)"
          steps={[
            'Add R1 and R2 to calculate total series resistance.',
            'Divide input voltage by total resistance to calculate divider current.',
            'Multiply input voltage by R2 divided by total resistance to calculate output voltage.',
            'Calculate each resistor power using P = I² × R.',
            'This result assumes an unloaded voltage divider.',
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
                This calculation assumes an unloaded output. Connecting a
                load changes the effective resistance of the lower branch
                and can change the output voltage.
              </li>
              <li>
                Both resistors must have suitable power ratings for their
                calculated dissipation.
              </li>
              <li>
                Real resistor tolerances and supply voltage variation
                affect the actual output voltage.
              </li>
              <li>
                A voltage divider is generally suitable for signal
                reference applications, not as a regulated power supply.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
