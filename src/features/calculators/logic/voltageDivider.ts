export type VoltageDividerInput = {
  inputVoltage: number
  upperResistance: number
  lowerResistance: number
}

export type VoltageDividerResults = {
  totalResistance: number
  current: number
  currentMilliAmps: number
  outputVoltage: number
  voltageAcrossUpper: number
  upperPower: number
  lowerPower: number
}

export type VoltageDividerResult =
  | { valid: true; results: VoltageDividerResults }
  | { valid: false; error: string }

export function calculateVoltageDivider(
  input: VoltageDividerInput,
): VoltageDividerResult {
  const {
    inputVoltage,
    upperResistance,
    lowerResistance,
  } = input

  if (
    !Number.isFinite(inputVoltage) ||
    !Number.isFinite(upperResistance) ||
    !Number.isFinite(lowerResistance)
  ) {
    return {
      valid: false,
      error: 'Enter valid numerical values.',
    }
  }

  if (inputVoltage <= 0) {
    return {
      valid: false,
      error: 'Input voltage must be greater than zero.',
    }
  }

  if (upperResistance <= 0 || lowerResistance <= 0) {
    return {
      valid: false,
      error: 'Both resistor values must be greater than zero.',
    }
  }

  const totalResistance = upperResistance + lowerResistance

  if (!Number.isFinite(totalResistance) || totalResistance <= 0) {
    return {
      valid: false,
      error: 'The total resistance is outside the supported range.',
    }
  }

  const current = inputVoltage / totalResistance
  const outputVoltage =
    (inputVoltage * lowerResistance) / totalResistance
  const voltageAcrossUpper =
    (inputVoltage * upperResistance) / totalResistance

  const upperPower = current * current * upperResistance
  const lowerPower = current * current * lowerResistance

  const results: VoltageDividerResults = {
    totalResistance,
    current,
    currentMilliAmps: current * 1000,
    outputVoltage,
    voltageAcrossUpper,
    upperPower,
    lowerPower,
  }

  const values = Object.values(results)

  if (
    !values.every(
      (value) => Number.isFinite(value) && value > 0,
    )
  ) {
    return {
      valid: false,
      error:
        'The calculated result is outside the supported numerical range.',
    }
  }

  return {
    valid: true,
    results,
  }
}