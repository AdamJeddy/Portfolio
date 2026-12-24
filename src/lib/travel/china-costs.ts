export const chinaCostsPath = '/travel/china/costs'

export const chinaTaxiFares = [
  { label: 'Shanghai arrival', detail: 'Airport → hotel', rides: 1, fareCents: 12299 },
  { label: 'Shanghai', rides: 12, fareCents: 19330 },
  { label: 'Guangzhou', rides: 12, fareCents: 10664 },
  { label: 'Shenzhen', rides: 8, fareCents: 11649 },
  { label: 'Shenzhen departure', detail: 'Hotel → airport', rides: 1, fareCents: 5548 },
]

export const chinaTaxiRides = {
  count: chinaTaxiFares.reduce((total, row) => total + row.rides, 0),
  identifiedFareCents: chinaTaxiFares.reduce((total, row) => total + row.fareCents, 0),
  totalCents: 60242,
}

// My share of the December 2026 trip costs, in AED cents.
export const chinaHotelStay = 'Double bed · 10 nights'
const foodCents = 52489
const transportAndHotels = [
  { id: 'outbound-flight', label: 'Outbound flight', cents: 116500, detail: 'Sharjah to Shanghai via Doha.' },
  { id: 'return-flight', label: 'Return flight', cents: 261700, detail: 'Shenzhen to Dubai.' },
  { id: 'hotels', label: 'Hotels', cents: 276976, detail: 'Homeinn Plus in Shanghai, Libai Hotel in Guangzhou and Wanao Hotel in Shenzhen.' },
  { id: 'trains', label: 'Intercity trains', cents: 56344, detail: 'My ticket from Shanghai Hongqiao to Guangzhou Xintang (AED 520) and from Guangzhou South to Shenzhen North (AED 46).' },
  { id: 'taxis', label: 'Taxi fares', cents: chinaTaxiRides.totalCents },
]

const shoppingCategories = [
  { label: 'Clothing', cents: 221724 },
  { label: 'Electronics', cents: 220505 },
  { label: 'Beauty and perfume', cents: 105833 },
  { label: 'Accessories and gifts', cents: 51656 },
  { label: 'Shoes', cents: 36012 },
]
const shoppingSubtotalCents = shoppingCategories.reduce((total, row) => total + row.cents, 0)
const shoppingTaxCreditsCents = 16781

export const chinaCosts = {
  categories: [
    ...transportAndHotels,
    { id: 'food', label: 'Food', cents: foodCents, detail: 'Meals, bakery stops, snacks, drinks and groceries.' },
    { id: 'visa', label: 'Visa', cents: 31200 },
    { id: 'data', label: 'Unlimited data', cents: 9787 },
    { id: 'admission', label: 'Attractions fee', cents: 5615 },
  ],
  foodCents,
  transportAndHotelCents: transportAndHotels.reduce((total, row) => total + row.cents, 0),
  shoppingCategories,
  shoppingSubtotalCents,
  shoppingCents: shoppingSubtotalCents - shoppingTaxCreditsCents,
  cities: [
    { label: 'Shanghai', hotelNights: 5, cents: 449657, withoutShoppingCents: 239028 },
    { label: 'Guangzhou', hotelNights: 4, cents: 514193, withoutShoppingCents: 116647 },
    { label: 'Shenzhen', hotelNights: 1, cents: 52554, withoutShoppingCents: 41779 },
    { label: 'In transit and other', hotelNights: 0, cents: 473398, withoutShoppingCents: 473398 },
  ],
}

export const chinaWithoutShoppingCents = chinaCosts.categories.reduce((total, category) => total + category.cents, 0)
export const chinaWithShoppingCents = chinaWithoutShoppingCents + chinaCosts.shoppingCents

// Reference rates (foreign currency units per AED) at 17:00 UTC, not card settlement rates.
export const chinaCurrencyRateDate = '22 Dec 2026'
export const chinaCurrencyRateSource = 'https://www.x-rates.com/historical/?amount=1&date=2026-12-22&from=AED'
export const chinaCurrencies = {
  AED: { name: 'UAE dirham', rate: 1 },
  USD: { name: 'US dollar', rate: 0.272294 },
  INR: { name: 'Indian rupee', rate: 25.154760 },
  PKR: { name: 'Pakistani rupee', rate: 75.274643 },
  CNY: { name: 'Chinese yuan', rate: 1.826204 },
  EUR: { name: 'Euro', rate: 0.254365 },
  GBP: { name: 'British pound', rate: 0.213086 },
  PHP: { name: 'Philippine peso', rate: 17.482814 },
} as const

export type ChinaCurrency = keyof typeof chinaCurrencies

const aed = new Intl.NumberFormat('en-AE', {
  style: 'currency', currency: 'AED', minimumFractionDigits: 0, maximumFractionDigits: 0,
})
const preciseAed = new Intl.NumberFormat('en-AE', { style: 'currency', currency: 'AED' })

export function formatChinaCost(cents: number, precision: 'whole' | 'exact' = 'whole', currency: ChinaCurrency = 'AED') {
  if (currency !== 'AED') {
    // Convert the original published AED display amounts, keeping its rounding.
    const rounded = Math.abs(cents) >= 50000
      ? Math.sign(cents) * Math.round(Math.abs(cents) / 1000) * 10
      : precision === 'whole' ? Math.sign(cents) * Math.round(Math.abs(cents) / 100) : cents / 100
    const fractionDigits = precision === 'exact' && Math.abs(cents) < 50000 ? 2 : 0
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-AE', {
      style: 'currency', currency, currencyDisplay: 'code',
      minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits,
    }).format(rounded * chinaCurrencies[currency].rate)
  }

  if (Math.abs(cents) >= 50000) {
    return aed.format(Math.sign(cents) * Math.round(Math.abs(cents) / 1000) * 10)
  }

  return (precision === 'exact' ? preciseAed : aed).format(cents / 100)
}
