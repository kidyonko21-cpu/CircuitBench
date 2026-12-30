export const STANDARD_RESISTORS = [
  10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82,
] as const

export const POWER_RATINGS = [
  0.125, 0.25, 0.5, 1, 2, 5, 10,
] as const

export type LedResistorInput = {
  supplyVoltage: number
  forwardVoltage: number
  desiredCurrentMilliAmps: number
}

export type LedResistorResults = {
  voltageAcrossResistor: number
  idealResistance: number
  standardResistance: number
  actualCurrent: number
  actualCurrentMilliAmps: number
  actualPower: number
  requiredPowerRating: number
  recommendedPower: number | null
}

export type LedResistorResult =
  | { valid: true; results: LedResistorResults }
  | { valid: false; error: string }

export function getNextStandardResistance(
  required: number,
): number | null {
  if (!Number.isFinite(required) || required <= 0) {
    return null
  }

  for (let decade = -1; decade <= 9; decade += 1) {
    const multiplier = 10 ** decade

    for (const base of STANDARD_RESISTORS) {
      const candidate = base * multiplier

      if (candidate >= required) {
        return candidate
      }
    }
  }

  return null
}

export function getRecommendedPowerRating(
  dissipation: number,
): number | null {
  if (!Number.isFinite(dissipation) || dissipation <= 0) {
    return null
  }

  const requiredRating = dissipation * 2

  if (!Number.isFinite(requiredRating)) {
    return null
  }

  return (
    POWER_RATINGS.find((rating) => rating >= requiredRating) ??
    null
  )
}

export function calculateLedResistor(
  input: LedResistorInput,
): LedResistorResult {
  const {
    supplyVoltage,
    forwardVoltage,
    desiredCurrentMilliAmps,
  } = input

  if (
    !Number.isFinite(supplyVoltage) ||
    !Number.isFinite(forwardVoltage) ||
    !Number.isFinite(desiredCurrentMilliAmps)
  ) {
    return {
      valid: false,
      error: 'Enter valid numerical values.',
    }
  }

  if (supplyVoltage <= 0) {
    return {
      valid: false,
      error: 'Supply voltage must be greater than zero.',
    }
  }

  if (forwardVoltage <= 0) {
    return {
      valid: false,
      error: 'LED forward voltage must be greater than zero.',
    }
  }

  if (forwardVoltage >= supplyVoltage) {
    return {
      valid: false,
      error:
        'Supply voltage must be greater than LED forward voltage.',
    }
  }

  if (desiredCurrentMilliAmps <= 0) {
    return {
      valid: false,
      error: 'Desired LED current must be greater than zero.',
    }
  }

  if (desiredCurrentMilliAmps > 1000) {
    return {
      valid: false,
      error:
        'Enter current in milliamps. The value must not exceed 1000 mA.',
    }
  }

  const currentAmps = desiredCurrentMilliAmps / 1000
  const voltageAcrossResistor = supplyVoltage - forwardVoltage
  const idealResistance = voltageAcrossResistor / currentAmps

  if (
    !Number.isFinite(idealResistance) ||
    idealResistance <= 0
  ) {
    return {
      valid: false,
      error: 'The calculated resistance is outside the supported range.',
    }
  }

  const standardResistance =
    getNextStandardResistance(idealResistance)

  if (standardResistance === null) {
    return {
      valid: false,
      error:
        'The required resistance is outside the supported standard resistor range.',
    }
  }

  const actualCurrent =
    voltageAcrossResistor / standardResistance

  const actualPower =
    actualCurrent * actualCurrent * standardResistance

  const requiredPowerRating = actualPower * 2
  const recommendedPower =
    getRecommendedPowerRating(actualPower)

  const numericResults = [
    voltageAcrossResistor,
    idealResistance,
    standardResistance,
    actualCurrent,
    actualPower,
    requiredPowerRating,
  ]

  if (
    !numericResults.every(
      (value) => Number.isFinite(value) && value > 0,
    )
  ) {
    return {
      valid: false,
      error: 'The calculated result is outside the supported numerical range.',
    }
  }

  return {
    valid: true,
    results: {
      voltageAcrossResistor,
      idealResistance,
      standardResistance,
      actualCurrent,
      actualCurrentMilliAmps: actualCurrent * 1000,
      actualPower,
      requiredPowerRating,
      recommendedPower,
    },
  }
}