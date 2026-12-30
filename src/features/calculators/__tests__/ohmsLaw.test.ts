
import { describe, expect, it } from 'vitest'
import {
  calculateOhmsLaw,
  getFormulaPair,
} from '../logic/ohmsLaw'

describe('Ohm’s Law calculations', () => {
  it('calculates resistance and power from voltage and current', () => {
    const result = calculateOhmsLaw('voltage', 5, 'current', 0.02)

    expect(result).not.toBeNull()
    expect(result!.voltage).toBeCloseTo(5)
    expect(result!.current).toBeCloseTo(0.02)
    expect(result!.resistance).toBeCloseTo(250)
    expect(result!.power).toBeCloseTo(0.1)
  })

  it('calculates current and power from voltage and resistance', () => {
    const result = calculateOhmsLaw(
      'voltage',
      12,
      'resistance',
      1000,
    )

    expect(result).not.toBeNull()
    expect(result!.voltage).toBeCloseTo(12)
    expect(result!.current).toBeCloseTo(0.012)
    expect(result!.resistance).toBeCloseTo(1000)
    expect(result!.power).toBeCloseTo(0.144)
  })

  it('calculates current and resistance from voltage and power', () => {
    const result = calculateOhmsLaw(
      'voltage',
      12,
      'power',
      0.144,
    )

    expect(result).not.toBeNull()
    expect(result!.voltage).toBeCloseTo(12)
    expect(result!.current).toBeCloseTo(0.012)
    expect(result!.resistance).toBeCloseTo(1000)
    expect(result!.power).toBeCloseTo(0.144)
  })

  it('calculates voltage and power from current and resistance', () => {
    const result = calculateOhmsLaw(
      'current',
      0.02,
      'resistance',
      250,
    )

    expect(result).not.toBeNull()
    expect(result!.voltage).toBeCloseTo(5)
    expect(result!.current).toBeCloseTo(0.02)
    expect(result!.resistance).toBeCloseTo(250)
    expect(result!.power).toBeCloseTo(0.1)
  })

  it('calculates voltage and resistance from current and power', () => {
    const result = calculateOhmsLaw(
      'current',
      0.02,
      'power',
      0.1,
    )

    expect(result).not.toBeNull()
    expect(result!.voltage).toBeCloseTo(5)
    expect(result!.current).toBeCloseTo(0.02)
    expect(result!.resistance).toBeCloseTo(250)
    expect(result!.power).toBeCloseTo(0.1)
  })

  it('calculates voltage and current from power and resistance', () => {
    const result = calculateOhmsLaw(
      'power',
      0.1,
      'resistance',
      250,
    )

    expect(result).not.toBeNull()
    expect(result!.voltage).toBeCloseTo(5)
    expect(result!.current).toBeCloseTo(0.02)
    expect(result!.resistance).toBeCloseTo(250)
    expect(result!.power).toBeCloseTo(0.1)
  })

  it('rejects duplicate quantities', () => {
    expect(
      calculateOhmsLaw('voltage', 5, 'voltage', 10),
    ).toBeNull()
  })

  it('rejects zero, negative, and non-finite inputs', () => {
    expect(
      calculateOhmsLaw('voltage', 0, 'current', 0.02),
    ).toBeNull()

    expect(
      calculateOhmsLaw('voltage', -5, 'current', 0.02),
    ).toBeNull()

    expect(
      calculateOhmsLaw('voltage', Infinity, 'current', 0.02),
    ).toBeNull()

    expect(
      calculateOhmsLaw('voltage', 5, 'current', NaN),
    ).toBeNull()
  })

  it('rejects results that overflow or underflow to zero', () => {
    expect(
      calculateOhmsLaw('voltage', 1e308, 'current', 1e-308),
    ).toBeNull()

    expect(
      calculateOhmsLaw('voltage', 1e-308, 'current', 1e308),
    ).toBeNull()
  })

  it('returns the correct formula pair regardless of input order', () => {
    expect(getFormulaPair('voltage', 'current')).toBe(
      'current-voltage',
    )

    expect(getFormulaPair('current', 'voltage')).toBe(
      'current-voltage',
    )
  })
})
