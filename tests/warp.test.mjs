import test from 'node:test'
import assert from 'node:assert/strict'
import { warp } from '../plugin/warp.js'

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} vs ${expected}`)
}

test('blank inputs are zero-budget scenarios for one new character', () => {
  const result = warp()
  assert.deepEqual(result, warp({ jade: 0, tickets: 0, extra: 0, owned: 0, target: 0,
    pity: 0, guaranteed: false, lc: false, lcPity: 0, lcGuaranteed: false }))
  assert.equal(result.pulls, 0)
  assert.equal(result.chance, 0)
  assert.equal(result.needed, 1)
  assert.equal(result.gap, 180)
  assert.equal(result.worst, 180)
})

test('convert only whole pulls and keep current and projected budgets separate', () => {
  const input = Object.freeze({ jade: 319, tickets: 4, extra: 6, pity: 79, guaranteed: true })
  const result = warp(input)
  assert.equal(result.current, 5)
  assert.equal(result.pulls, 11)
  assert.equal(result.worst, 11)
  assert.equal(result.chance, 1)
  assert.equal(warp({ ...input, jade: 159 }).gap, 1)
  assert.equal(warp({ ...input, jade: 320 }).gap, 0)
})

test('copies include the base character, finished characters never consume pulls', () => {
  for (const target of [0, 3, 6]) {
    const result = warp({ owned: target + 1, target, pity: 89, guaranteed: true })
    assert.equal(result.needed, 0)
    assert.equal(result.chance, 1)
    assert.equal(result.expected, 0)
    assert.equal(result.p95, 0)
    assert.equal(result.worst, 0)
  }
  assert.equal(warp({ owned: 7, target: 2 }).worst, 0)
  assert.equal(warp({ owned: 6, target: 6 }).needed, 1)
})

test('ordinary limited pool UP odds include the random branch', () => {
  assert.equal(warp({ pity: 89, tickets: 1 }).chance, 9 / 16)
  assert.equal(warp({ owned: 1, lc: true, lcPity: 79, tickets: 1 }).chance, 25 / 32)
  near(warp({ tickets: 1 }).chance, 0.006 * 9 / 16)
  near(warp({ owned: 1, lc: true, tickets: 1 }).chance, 0.008 * 25 / 32)
  near(warp({ pity: 89, tickets: 2 }).chance, 9 / 16 + 7 / 16 * 0.006)
})

test('soft pity begins on the next pull at 73 and 65 previous misses', () => {
  const character = { tickets: 1, guaranteed: true }
  const cone = { tickets: 1, owned: 1, lc: true, lcGuaranteed: true }
  near(warp({ ...character, pity: 72 }).chance, 0.006)
  near(warp({ ...character, pity: 73 }).chance, 0.066)
  near(warp({ ...cone, lcPity: 64 }).chance, 0.008)
  near(warp({ ...cone, lcPity: 65 }).chance, 0.078)
})

test('first guarantee and pity reset for the next copy', () => {
  const result = warp({ pity: 89, target: 1, guaranteed: true, tickets: 2 })
  assert.equal(result.worst, 181)
  near(result.expected, 1 + warp().expected)
  near(result.chance, 0.006 * 9 / 16)
})

test('separate counters use the same budget, characters first', () => {
  const plan = { pity: 89, lcPity: 79, lc: true, tickets: 2 }
  const ordinary = warp(plan)
  assert.equal(ordinary.characterWorst, 91)
  assert.equal(ordinary.lcWorst, 81)
  near(ordinary.chance, 9 / 16 * 25 / 32)
  assert.equal(warp({ ...plan, tickets: 1 }).chance, 0)
  const guaranteed = warp({ ...plan, guaranteed: true, lcGuaranteed: true })
  assert.equal(guaranteed.worst, 2)
  assert.equal(guaranteed.chance, 1)
  assert.equal(guaranteed.expected, 2)
  assert.equal(warp({ ...plan, guaranteed: true }).worst, 82)
  assert.equal(warp({ ...plan, lcGuaranteed: true }).worst, 92)
})

test('E6 and E6S1 totals, quantiles, and hard guarantee boundaries', () => {
  for (const lc of [false, true]) {
    const input = { target: 6, tickets: 850, lc }
    const result = warp(input)
    const chance = tickets => warp({ ...input, tickets }).chance
    assert.equal(result.needed, 7)
    assert.equal(result.worst, lc ? 1420 : 1260)
    near(result.expected, 7 * warp().expected + (lc ? warp({ owned: 1, lc }).expected : 0))
    near(result.characterChance, 0.9755626623)
    near(result.chance, lc ? 0.9098613317 : 0.9755626623)
    for (const q of [50, 90, 95]) {
      const pulls = result[`p${q}`]
      assert.ok(chance(pulls - 1) < q / 100)
      assert.ok(chance(pulls) >= q / 100)
    }
    assert.ok(chance(result.worst - 1) < 1)
    assert.equal(chance(result.worst), 1)
  }
})

test('reject out-of-range values before calculation', () => {
  for (const bad of [{ pity: 90 }, { lcPity: 80 }, { owned: 8 }, { target: 7 }, { tickets: -1 },
    { jade: 0.5 }, { extra: Infinity }, { lc: 'false' }, { guaranteed: 2 }, { lcGuaranteed: -1 }]) {
    assert.throws(() => warp(bad), RangeError)
  }
})
