import test from 'node:test'
import assert from 'node:assert/strict'
import {
  chinaCurrencies,
  chinaCosts,
  chinaTaxiRides,
  chinaWithoutShoppingCents,
  chinaWithShoppingCents,
  formatChinaCost,
} from '../src/lib/travel/china-costs.ts'

const normalized = (s) => s.replace(/\s+/g, ' ')

test('AED remains the default with the published rounding intact', () => {
  assert.equal(normalized(formatChinaCost(chinaWithoutShoppingCents)), 'AED 8,710')
  assert.equal(normalized(formatChinaCost(chinaWithShoppingCents)), 'AED 14,900')
  assert.equal(normalized(formatChinaCost(chinaTaxiRides.identifiedFareCents, 'exact')), 'AED 590')
  assert.equal(normalized(formatChinaCost(1750, 'exact')), 'AED 17.50')
  assert.equal(normalized(formatChinaCost(chinaTaxiRides.totalCents)), 'AED 600')
})

test('the five alternatives convert rounded published AED amounts, not stored costs', () => {
  assert.deepEqual(Object.keys(chinaCurrencies), ['AED', 'USD', 'INR', 'PKR', 'CNY', 'EUR'])
  const original = JSON.stringify(chinaCosts)
  for (const currency of Object.keys(chinaCurrencies).slice(1)) {
    const output = formatChinaCost(chinaTaxiRides.identifiedFareCents, 'exact', currency)
    const expected = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-AE', {
      style: 'currency', currency, currencyDisplay: 'code',
      minimumFractionDigits: 0, maximumFractionDigits: 0,
    }).format(590 * chinaCurrencies[currency].rate)
    assert.equal(output, expected)
    assert.ok(output.includes(currency))
    assert.ok(formatChinaCost(1750, 'exact', currency).includes(currency))
  }
  assert.equal(JSON.stringify(chinaCosts), original)
  assert.equal(normalized(formatChinaCost(chinaTaxiRides.identifiedFareCents, 'exact')), 'AED 590')
})
