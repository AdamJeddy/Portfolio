'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import {
  chinaCurrencies,
  chinaCurrencyRateDate,
  chinaCurrencyRateSource,
  formatChinaCost,
  type ChinaCurrency,
} from '@/lib/travel/china-costs'

const CurrencyContext = createContext<{
  currency: ChinaCurrency
  setCurrency: (currency: ChinaCurrency) => void
}>({ currency: 'AED', setCurrency: () => {} })

export function ChinaCostCurrency({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<ChinaCurrency>('AED')

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  )
}

export function ChinaCurrencySelector() {
  const { currency, setCurrency } = useContext(CurrencyContext)

  return (
    <div className="cn-costs-currency">
      <label htmlFor="cn-costs-currency-select">Currency</label>
      <select
        id="cn-costs-currency-select"
        value={currency}
        onChange={(event) => setCurrency(event.target.value as ChinaCurrency)}
        aria-describedby="cn-costs-rate-note"
      >
        {Object.entries(chinaCurrencies).map(([code, { name }]) => (
          <option key={code} value={code}>{code} · {name}</option>
        ))}
      </select>
      <p id="cn-costs-rate-note" role="status">
        {currency === 'AED' ? 'Original costs in AED. Reference rates: ' : (
          <>1 AED ≈ {chinaCurrencies[currency].rate.toLocaleString('en-AE', { maximumFractionDigits: 4 })} {currency} · as of </>
        )}
        <a href={chinaCurrencyRateSource}>{chinaCurrencyRateDate}</a>.
      </p>
    </div>
  )
}

export function ChinaCurrencyCode() {
  return useContext(CurrencyContext).currency
}

export function ChinaCostAmount({ cents, precision = 'whole' }: { cents: number; precision?: 'whole' | 'exact' }) {
  const { currency } = useContext(CurrencyContext)

  return <span>{formatChinaCost(cents, precision, currency).replace(/\u00a0/g, ' ')}</span>
}
