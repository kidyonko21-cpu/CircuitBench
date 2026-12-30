export type Quantity = 'voltage' | 'current' | 'resistance' | 'power'

export type OhmsLawResults = Record<Quantity, number>

export type FormulaPair =
  | 'current-voltage'
  | 'resistance-voltage'
  | 'power-voltage'
  | 'current-resistance'
  | 'current-power'
  | 'power-resistance'

export const formulas: Record<FormulaPair, string> = {
  'current-voltage': 'R = V ÷ I     P = V × I',
  'resistance-voltage': 'I = V ÷ R     P = V² ÷ R',
  'power-voltage': 'I = P ÷ V     R = V² ÷ P',
  'current-resistance': 'V = I × R     P = I² × R',
  'current-power': 'V = P ÷ I     R = P ÷ I²',
  'power-resistance': 'I = √(P ÷ R)     V = √(P × R)',
}

export const formulaSteps: Record<FormulaPair, string[]> = {
  'current-voltage': [
    'Resistance = Voltage ÷ Current',
    'Power = Voltage × Current',
  ],
  'resistance-voltage': [
    'Current = Voltage ÷ Resistance',
    'Power = Voltage² ÷ Resistance',
  ],
  'power-voltage': [
    'Current = Power ÷ Voltage',
    'Resistance = Voltage² ÷ Power',
  ],
  'current-resistance': [
    'Voltage = Current × Resistance',
    'Power = Current² × Resistance',
  ],
  'current-power': [
    'Voltage = Power ÷ Current',
    'Resistance = Power ÷ Current²',
  ],
  'power-resistance': [
    'Current = √(Power ÷ Resistance)',
    'Voltage = √(Power × Resistance)',
  ],
}

export function getFormulaPair(
  first: Quantity,
  second: Quantity,
): FormulaPair | null {
  if (first === second) return null

  const key = [first, second].sort().join('-')

  return Object.prototype.hasOwnProperty.call(formulas, key)
    ? (key as FormulaPair)
    : null
}

export function calculateOhmsLaw(
  first: Quantity,
  firstValue: number,
  second: Quantity,
  secondValue: number,
): OhmsLawResults | null {
  if (
    first === second ||
    !Number.isFinite(firstValue) ||
    !Number.isFinite(secondValue) ||
    firstValue <= 0 ||
    secondValue <= 0
  ) {
    return null
  }

  const pair = getFormulaPair(first, second)

  if (!pair) return null

  const values: Partial<Record<Quantity, number>> = {
    [first]: firstValue,
    [second]: secondValue,
  }

  const voltage = values.voltage
  const current = values.current
  const resistance = values.resistance
  const power = values.power

  let result: OhmsLawResults

  switch (pair) {
    case 'current-voltage': {
      const v = voltage!
      const i = current!

      result = {
        voltage: v,
        current: i,
        resistance: v / i,
        power: v * i,
      }
      break
    }

    case 'resistance-voltage': {
      const v = voltage!
      const r = resistance!

      result = {
        voltage: v,
        current: v / r,
        resistance: r,
        power: (v * v) / r,
      }
      break
    }

    case 'power-voltage': {
      const v = voltage!
      const p = power!
      const i = p / v

      result = {
        voltage: v,
        current: i,
        resistance: v / i,
        power: p,
      }
      break
    }

    case 'current-resistance': {
      const i = current!
      const r = resistance!
      const v = i * r

      result = {
        voltage: v,
        current: i,
        resistance: r,
        power: i * i * r,
      }
      break
    }

    case 'current-power': {
      const i = current!
      const p = power!
      const v = p / i

      result = {
        voltage: v,
        current: i,
        resistance: v / i,
        power: p,
      }
      break
    }

    case 'power-resistance': {
      const p = power!
      const r = resistance!
      const i = Math.sqrt(p / r)
      const v = Math.sqrt(p * r)

      result = {
        voltage: v,
        current: i,
        resistance: r,
        power: p,
      }
      break
    }
  }

  const allValues = Object.values(result)

  return allValues.every(
    (value) => Number.isFinite(value) && value > 0,
  )
    ? result
    : null
}