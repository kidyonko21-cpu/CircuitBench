import { describe, expect, it } from 'vitest'
import {
  calculateLedResistor,
  getNextStandardResistance,
  getRecommendedPowerRating,
} from '../logic/ledResistor'

describe('LED resistor calculations', () => {
  it('calculates the default 5 V LED circuit', () => {
    const result = calculateLedResistor({
      supplyVoltage: 5,
      forwardVoltage: 2,
      desiredCurrentMilliAmps: 20,
    })

    expect(result.valid).toBe(true)

    if (!result.valid) return

    expect(result.results.idealResistance).toBe(150)
    expect(result.results.standardResistance).toBe(150)
    expect(result.results.actualCurrentMilliAmps).toBe(20)
    expect(result.results.actualPower).toBeCloseTo(0.06)
    expect(result.results.recommendedPower).toBe(0.125)
  })

  it('rounds resistance upward to the next standard value', () => {
    expect(getNextStandardResistance(151)).toBe(180)
    expect(getNextStandardResistance(100)).toBe(100)
    expect(getNextStandardResistance(1)).toBe(1)
  })

  it('returns null when resistance is outside the supported range', () => {
    expect(getNextStandardResistance(1e12)).toBeNull()
  })

  it('selects a power rating with at least a 2x margin', () => {
    expect(getRecommendedPowerRating(0.06)).toBe(0.125)
    expect(getRecommendedPowerRating(0.125)).toBe(0.25)
    expect(getRecommendedPowerRating(1)).toBe(2)
  })

  it('does not claim 10 W is sufficient when the required rating exceeds 10 W', () => {
    expect(getRecommendedPowerRating(6)).toBeNull()
  })

  it('rejects a supply voltage that is not above LED forward voltage', () => {
    const result = calculateLedResistor({
      supplyVoltage: 2,
      forwardVoltage: 2,
      desiredCurrentMilliAmps: 20,
    })

    expect(result.valid).toBe(false)
  })

  it('rejects invalid current values', () => {
    expect(
      calculateLedResistor({
        supplyVoltage: 5,
        forwardVoltage: 2,
        desiredCurrentMilliAmps: 0,
      }).valid,
    ).toBe(false)

    expect(
      calculateLedResistor({
        supplyVoltage: 5,
        forwardVoltage: 2,
        desiredCurrentMilliAmps: 1001,
      }).valid,
    ).toBe(false)
  })

  it('rejects non-finite inputs', () => {
    expect(
      calculateLedResistor({
        supplyVoltage: Infinity,
        forwardVoltage: 2,
        desiredCurrentMilliAmps: 20,
      }).valid,
    ).toBe(false)
  })

  it('rejects calculations outside the supported numerical range', () => {
    expect(
      calculateLedResistor({
        supplyVoltage: 1e308,
        forwardVoltage: 1,
        desiredCurrentMilliAmps: 0.001,
      }).valid,
    ).toBe(false)
  })
})