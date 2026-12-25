
import { useMemo, useState } from 'react'
import {
  Activity,
  Calculator,
  RotateCcw,
  Zap,
} from 'lucide-react'

type Quantity = 'voltage' | 'current' | 'resistance' | 'power'

type Unit = {
  label: string
  symbol: string
  factor: number
}

const quantityInfo: Record<
  Quantity,
  { label: string; symbol: string; units: Unit[] }
> = {
  voltage: {
    label: 'Voltage',
    symbol: 'V',
    units: [
      { label: 'Millivolts (mV)', symbol: 'mV', factor: 0.001 },
      { label: 'Volts (V)', symbol: 'V', factor: 1 },
      { label: 'Kilovolts (kV)', symbol: 'kV', factor: 1000 },
    ],
  },
  current: {
    label: 'Current',
    symbol: 'A',
    units: [
      { label: 'Microamps (µA)', symbol: 'µA', factor: 0.000001 },
      { label: 'Milliamps (mA)', symbol: 'mA', factor: 0.001 },
      { label: 'Amps (A)', symbol: 'A', factor: 1 },
    ],
  },
  resistance: {
    label: 'Resistance',
    symbol: 'Ω',
    units: [
      { label: 'Ohms (Ω)', symbol: 'Ω', factor: 1 },
      { label: 'Kilohms (kΩ)', symbol: 'kΩ', factor: 1000 },
      { label: 'Megohms (MΩ)', symbol: 'MΩ', factor: 1000000 },
    ],
  },
  power: {
    label: 'Power',
    symbol: 'W',
    units: [
      { label: 'Milliwatts (mW)', symbol: 'mW', factor: 0.001 },
      { label: 'Watts (W)', symbol: 'W', factor: 1 },
      { label: 'Kilowatts (kW)', symbol: 'kW', factor: 1000 },
    ],
  },
}

const quantities = Object.keys(quantityInfo) as Quantity[]

const formulas: Record<string, string> = {
  'voltage-current': 'R = V ÷ I     P = V × I',
  'voltage-resistance': 'I = V ÷ R     P = V² ÷ R',
  'voltage-power': 'I = P ÷ V     R = V² ÷ P',
  'current-resistance': 'V = I × R     P = I² × R',
  'current-power': 'V = P ÷ I     R = P ÷ I²',
  'resistance-power': 'I = √(P ÷ R)     V = √(P × R)',
}

function calculate(
  first: Quantity,
  firstValue: number,
  second: Quantity,
  secondValue: number,
): Record<Quantity, number> | null {
  const values: Partial<Record<Quantity, number>> = {
    [first]: firstValue,
    [second]: secondValue,
  }

  let voltage: number
  let current: number
  let resistance: number
  let power: number

  const pair = [first, second].sort().join('-')

  switch (pair) {
    case 'current-voltage':
      voltage = values.voltage!
      current = values.current!
      resistance = voltage / current
      power = voltage * current
      break

    case 'resistance-voltage':
      voltage = values.voltage!
      resistance = values.resistance!
      current = voltage / resistance
      power = voltage * current
      break

    case 'power-voltage':
      voltage = values.voltage!
      power = values.power!
      current = power / voltage
      resistance = voltage / current
      break

    case 'current-resistance':
      current = values.current!
      resistance = values.resistance!
      voltage = current * resistance
      power = voltage * current
      break

    case 'current-power':
      current = values.current!
      power = values.power!
      voltage = power / current
      resistance = voltage / current
      break

    case 'power-resistance':
      power = values.power!
      resistance = values.resistance!
      current = Math.sqrt(power / resistance)
      voltage = current * resistance
      break

    default:
      return null
  }

  const results = { voltage, current, resistance, power }

  if (
    !Object.values(results).every(
      (value) => Number.isFinite(value) && value > 0,
    )
  ) {
    return null
  }

  return results
}

function formatValue(value: number): string {
  if (value === 0) return '0'
  if (Math.abs(value) >= 0.001 && Math.abs(value) < 1000000) {
    return Number(value.toPrecision(5)).toLocaleString('en-US', {
      maximumFractionDigits: 5,
    })
  }

  return value.toExponential(4)
}

const initialUnits: Record<Quantity, number> = {
  voltage: 1,
  current: 0.001,
  resistance: 1,
  power: 1,
}

export default function OhmsLawCalculator() {
  const [first, setFirst] = useState<Quantity>('voltage')
  const [second, setSecond] = useState<Quantity>('current')
  const [firstInput, setFirstInput] = useState('5')
  const [secondInput, setSecondInput] = useState('20')
  const [firstUnit, setFirstUnit] = useState(1)
  const [secondUnit, setSecondUnit] = useState(0.001)

  const firstNumber = Number(firstInput)
  const secondNumber = Number(secondInput)

  const validInputs =
    firstInput.trim() !== '' &&
    secondInput.trim() !== '' &&
    Number.isFinite(firstNumber) &&
    Number.isFinite(secondNumber) &&
    firstNumber > 0 &&
    secondNumber > 0

  const results = useMemo(() => {
    if (!validInputs) return null

    return calculate(
      first,
      firstNumber * firstUnit,
      second,
      secondNumber * secondUnit,
    )
  }, [
    first,
    second,
    firstNumber,
    secondNumber,
    firstUnit,
    secondUnit,
    validInputs,
  ])

  const formulaKey = [first, second].sort().join('-')
  const formula = formulas[formulaKey]

  function resetCalculator() {
    setFirst('voltage')
    setSecond('current')
    setFirstInput('5')
    setSecondInput('20')
    setFirstUnit(1)
    setSecondUnit(0.001)
  }

  function updateFirstQuantity(value: Quantity) {
    setFirst(value)
    setFirstUnit(initialUnits[value])
  }

  function updateSecondQuantity(value: Quantity) {
    setSecond(value)
    setSecondUnit(initialUnits[value])
  }

  const inputFields = [
    {
      label: 'First known value',
      quantity: first,
      value: firstInput,
      unitFactor: firstUnit,
      setQuantity: updateFirstQuantity,
      setValue: setFirstInput,
      setUnit: setFirstUnit,
      excluded: second,
    },
    {
      label: 'Second known value',
      quantity: second,
      value: secondInput,
      unitFactor: secondUnit,
      setQuantity: updateSecondQuantity,
      setValue: setSecondInput,
      setUnit: setSecondUnit,
      excluded: first,
    },
  ]

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-accent)]">
          <Activity size={15} />
          Electrical calculations
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Ohm's Law calculator
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--color-muted)]">
              Enter any two known electrical values to calculate the
              remaining values using Ohm's Law and the power equations.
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

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
              <Calculator size={20} />
            </div>
            <div>
              <h2 className="font-bold text-white">Known values</h2>
              <p className="text-xs text-[var(--color-muted)]">
                Choose two different electrical quantities.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {inputFields.map((field, index) => (
              <div key={index} className="space-y-3">
                <label className="block text-xs font-semibold text-[var(--color-muted)]">
                  {field.label}
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <select
                    aria-label={`${field.label} quantity`}
                    value={field.quantity}
                    onChange={(event) =>
                      field.setQuantity(event.target.value as Quantity)
                    }
                    className="min-w-0 rounded-lg border border-[var(--color-border)] bg-[#17191d] px-3 py-3 text-sm text-white outline-none focus:border-[var(--color-accent)]"
                  >
                    {quantities
                      .filter((quantity) => quantity !== field.excluded)
                      .map((quantity) => (
                        <option key={quantity} value={quantity}>
                          {quantityInfo[quantity].label}
                        </option>
                      ))}
                  </select>

                  <input
                    aria-label={`${field.label} value`}
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    placeholder="Enter a value"
                    value={field.value}
                    onChange={(event) => field.setValue(event.target.value)}
                    className="min-w-0 rounded-lg border border-[var(--color-border)] bg-[#17191d] px-3 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[var(--color-accent)]"
                  />
                </div>

                <select
                  aria-label={`${field.label} unit`}
                  value={field.unitFactor}
                  onChange={(event) => field.setUnit(Number(event.target.value))}
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[#17191d] px-3 py-2.5 text-xs text-[var(--color-muted)] outline-none focus:border-[var(--color-accent)]"
                >
                  {quantityInfo[field.quantity].units.map((unit) => (
                    <option key={unit.symbol} value={unit.factor}>
                      {unit.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-lg border border-[var(--color-border)] bg-[#17191d]/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-muted)]">
              <Zap size={14} className="text-[var(--color-accent)]" />
              Applied formulas
            </div>
            <p className="mt-3 font-mono text-sm leading-7 text-white">
              {formula}
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-7">
          <div className="mb-6">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-sidebar)] text-[var(--color-accent)]">
                <Activity size={20} />
              </div>
              <div>
                <h2 className="font-bold text-white">Calculated results</h2>
                <p className="text-xs text-[var(--color-muted)]">
                  Values update automatically.
                </p>
              </div>
            </div>
          </div>

          {results ? (
            <div className="space-y-3">
              {quantities.map((quantity) => {
                const isKnown = quantity === first || quantity === second
                const value = results[quantity]

                return (
                  <div
                    key={quantity}
                    className={`rounded-lg border p-4 ${
                      isKnown
                        ? 'border-[var(--color-border)] bg-[#17191d]/50'
                        : 'border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[var(--color-muted)]">
                          {quantityInfo[quantity].label}
                        </p>
                        <p className="mt-1 text-2xl font-bold tracking-tight text-white">
                          {formatValue(value)}
                          <span className="ml-2 text-sm font-medium text-[var(--color-muted)]">
                            {quantityInfo[quantity].symbol}
                          </span>
                        </p>
                      </div>

                      <span
                        className={`rounded-md px-2 py-1 text-[9px] font-bold uppercase tracking-wider ${
                          isKnown
                            ? 'bg-white/5 text-[var(--color-muted)]'
                            : 'bg-[var(--color-accent)]/15 text-[var(--color-accent)]'
                        }`}
                      >
                        {isKnown ? 'Input' : 'Calculated'}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div
              role="status"
              className="rounded-lg border border-dashed border-[var(--color-border)] p-8 text-center"
            >
              <Activity
                size={26}
                className="mx-auto text-[var(--color-muted)]"
              />
              <p className="mt-3 text-sm font-semibold text-white">
                Results unavailable
              </p>
              <p className="mt-2 text-xs leading-5 text-[var(--color-muted)]">
                Enter two positive, finite values to calculate the remaining
                electrical quantities.
              </p>
            </div>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-6">
        <h2 className="font-bold text-white">Understanding Ohm's Law</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">
          Ohm's Law describes the relationship between voltage, current,
          and resistance in an electrical circuit. Electrical power is
          calculated using voltage and current.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { formula: 'V = I × R', description: 'Voltage' },
            { formula: 'I = V ÷ R', description: 'Current' },
            { formula: 'R = V ÷ I', description: 'Resistance' },
            { formula: 'P = V × I', description: 'Power' },
          ].map((item) => (
            <div
              key={item.description}
              className="rounded-lg border border-[var(--color-border)] bg-[#17191d]/60 p-4"
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                {item.description}
              </p>
              <p className="mt-2 font-mono text-lg font-bold text-[var(--color-accent)]">
                {item.formula}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
