import { describe, expect, it } from 'vitest'
import { calculateVoltageDivider } from '../logic/voltageDivider'

describe('Voltage divider calculations', () => {
  it('calculates the default 5 V equal-resistor divider', () => {
    const result = calculateVoltageDivider({
      inputVoltage: 5,
      upperResistance: 1000,
      lowerResistance: 1000,
    })

    expect(result.valid).toBe(true)

    if (!result.valid) return

    expect(result.results.totalResistance).toBe(2000)
    expect(result.results.current).toBe(0.0025)
    expect(result.results.currentMilliAmps).toBe(2.5)
    expect(result.results.outputVoltage).toBe(2.5)
    expect(result.results.voltageAcrossUpper).toBe(2.5)
    expect(result.results.upperPower).toBeCloseTo(0.00625)
    expect(result.results.lowerPower).toBeCloseTo(0.00625)
  })

  it('calculates an unequal-resistor divider', () => {
    const result = calculateVoltageDivider({
      inputVoltage: 12,
      upperResistance: 2000,
      lowerResistance: 1000,
    })

    expect(result.valid).toBe(true)

    if (!result.valid) return

    expect(result.results.outputVoltage).toBe(4)
    expect(result.results.voltageAcrossUpper).toBe(8)
    expect(result.results.totalResistance).toBe(3000)
  })

  it('rejects zero and negative inputs', () => {
    expect(
      calculateVoltageDivider({
        inputVoltage: 0,
        upperResistance: 1000,
        lowerResistance: 1000,
      }).valid,
    ).toBe(false)

    expect(
      calculateVoltageDivider({
        inputVoltage: 5,
        upperResistance: -1000,
        lowerResistance: 1000,
      }).valid,
    ).toBe(false)
  })

  it('rejects non-finite inputs', () => {
    expect(
      calculateVoltageDivider({
        inputVoltage: Infinity,
        upperResistance: 1000,
        lowerResistance: 1000,
      }).valid,
    ).toBe(false)
  })

  it('rejects total resistance overflow', () => {
    expect(
      calculateVoltageDivider({
        inputVoltage: 5,
        upperResistance: 1e308,
        lowerResistance: 1e308,
      }).valid,
    ).toBe(false)
  })

  it('rejects results that underflow to zero', () => {
    expect(
      calculateVoltageDivider({
        inputVoltage: 1e-308,
        upperResistance: 1e308,
        lowerResistance: 1e308,
      }).valid,
    ).toBe(false)
  })
})