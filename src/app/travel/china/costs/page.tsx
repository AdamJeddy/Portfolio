import Link from 'next/link'
import { createPageMetadata } from '@/lib/metadata'
import { chinaTrip } from '@/lib/travel/china'
import { ChinaCostCurrency, ChinaCurrencySelector, ChinaCurrencyCode, ChinaCostAmount } from './ChinaCostCurrency'
import {
  chinaCosts,
  chinaCostsPath,
  chinaHotelStay,
  chinaTaxiFares,
  chinaTaxiRides,
  chinaWithoutShoppingCents,
  chinaWithShoppingCents,
} from '@/lib/travel/china-costs'

export const metadata = createPageMetadata({
  path: chinaCostsPath,
  title: 'What my China trip cost',
  description: 'What I spent in Shanghai, Guangzhou and Shenzhen in 2026, with totals with and without shopping, plus taxi fares and airport transfers.',
})

const transportIcons: Partial<Record<string, string>> = {
  flights: 'M12 2c1 0 2 2 2 4v4l7 5v2l-7-3v5l2 2v1l-4-1-4 1v-1l2-2v-5l-7 3v-2l7-5V6c0-2 1-4 2-4z',
  hotels: 'M3 18v3m18-3v3M3 18h18v-5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2zm2-7V5h14v6m-12 0V8h4v3m2 0V8h4v3',
  trains: 'M7 18l-3 4m13-4 3 4M7 18h10a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3zm-3-7h16m-8-8v8m-4 4h.01m8 0h.01',
  taxis: 'M9 6V4h6v2M5 11l2-5h10l2 5M5 11h14l2 3v5H3v-5zm0 8v2m14-2v2M7 15h.01m10 0h.01',
}

function CostIcon({ id }: { id: string }) {
  const path = transportIcons[id.endsWith('-flight') ? 'flights' : id]
  if (!path) return null

  return (
    <svg className="cn-costs-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}

export default function ChinaCostsPage() {
  const itineraryPath = `/travel/${chinaTrip.slug}`
  const averageTaxiFare = Math.round(chinaTaxiRides.identifiedFareCents / chinaTaxiRides.count)

  return (
    <div className="studio-page travel-page travel-page--china china-page">
      <ChinaCostCurrency>
        <article className="cn-costs">
          <header className="cn-costs-header">
            <p className="studio-label"><Link href={itineraryPath}>← China itinerary</Link></p>
            <h1>What my China trip cost.</h1>
            <p>{chinaTrip.routeLabel} · {chinaTrip.dates.label}</p>

            <ChinaCurrencySelector />

            <dl className="cn-costs-summary">
              <div><dt>Travel + hotels</dt><dd><ChinaCostAmount cents={chinaCosts.transportAndHotelCents} /></dd></div>
              <div><dt>Shopping</dt><dd><ChinaCostAmount cents={chinaCosts.shoppingCents} /></dd></div>
              <div><dt>Food</dt><dd><ChinaCostAmount cents={chinaCosts.foodCents} /></dd></div>
            </dl>
          </header>

          <section className="cn-costs-section" aria-labelledby="costs-category-title">
            <h2 id="costs-category-title">Where the money went</h2>
            <p>The 13-day breakdown includes 2 train tickets, visa, and the full cost of hotels and taxis.</p>
            <table className="cn-costs-table" aria-labelledby="costs-category-title">
              <thead><tr><th scope="col">Category</th><th scope="col">My cost (<ChinaCurrencyCode />)</th></tr></thead>
              <tbody>
                {chinaCosts.categories.map(({ id, label, cents, detail }) => (
                  <tr key={id}>
                    <th scope="row">
                      <span className="cn-costs-category"><CostIcon id={id} />{label}</span>
                      {id === 'hotels' && <small>{chinaHotelStay}</small>}
                      {id === 'trains' ? (
                        <small>My ticket from Shanghai Hongqiao to Guangzhou Xintang (<ChinaCostAmount cents={52000} />) and from Guangzhou South to Shenzhen North (<ChinaCostAmount cents={4600} />).</small>
                      ) : detail && <small>{detail}</small>}
                      {id === 'taxis' && <small>{chinaTaxiRides.count} rides · <a className="cn-costs-cta" href="#taxi-fares">See city fares and airport transfers</a></small>}
                    </th>
                    <td><ChinaCostAmount cents={cents} /></td>
                  </tr>
                ))}
                <tr><th scope="row">Shopping <small><a href="#shopping-breakdown">See shopping breakdown</a></small></th><td><ChinaCostAmount cents={chinaCosts.shoppingCents} /></td></tr>
              </tbody>
              <tfoot>
                <tr><th scope="row">Total without shopping</th><td><ChinaCostAmount cents={chinaWithoutShoppingCents} /></td></tr>
                <tr><th scope="row">Total with shopping</th><td><ChinaCostAmount cents={chinaWithShoppingCents} /></td></tr>
              </tfoot>
            </table>
          </section>

          <section className="cn-costs-section" id="taxi-fares" aria-labelledby="costs-taxi-title">
            <h2 id="costs-taxi-title">Taxi fares by city and airport transfer</h2>
            <p>The airport transfers were my first and last rides and the two highest fares. The full taxi cost was <ChinaCostAmount cents={chinaTaxiRides.totalCents} /> including separate charges and refunds.</p>
            <table className="cn-costs-table" aria-labelledby="costs-taxi-title">
              <thead><tr><th scope="col">City or transfer</th><th scope="col">Rides</th><th scope="col">Total fares</th><th scope="col">Avg. per ride</th></tr></thead>
              <tbody>
                {chinaTaxiFares.map(({ label, detail, rides, fareCents }) => (
                  <tr key={label}>
                    <th scope="row">{label}{detail && <> <small>{detail}</small></>}</th><td>{rides}</td><td><ChinaCostAmount cents={fareCents} precision="exact" /></td><td><ChinaCostAmount cents={Math.round(fareCents / rides)} precision="exact" /></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><th scope="row">All rides</th><td>{chinaTaxiRides.count}</td><td><ChinaCostAmount cents={chinaTaxiRides.identifiedFareCents} precision="exact" /></td><td><ChinaCostAmount cents={averageTaxiFare} precision="exact" /></td></tr>
              </tfoot>
            </table>
          </section>

          <section className="cn-costs-section" aria-labelledby="costs-city-title">
            <h2 id="costs-city-title">Spend by stop</h2>
            <p>City totals include taxis and airport transfers. Flights, intercity trains and the visa are grouped under in transit and other.</p>
            <table className="cn-costs-table" aria-labelledby="costs-city-title">
              <thead><tr><th scope="col">Stop</th><th scope="col">Without shopping</th><th scope="col">With shopping</th></tr></thead>
              <tbody>
                {chinaCosts.cities.map(({ label, hotelNights, cents, withoutShoppingCents }) => (
                  <tr key={label}>
                    <th scope="row">{label}{hotelNights > 0 && <> <small>{hotelNights} hotel {hotelNights === 1 ? 'night' : 'nights'}</small></>}</th>
                    <td><ChinaCostAmount cents={withoutShoppingCents} /></td><td><ChinaCostAmount cents={cents} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="cn-costs-section" id="shopping-breakdown" aria-labelledby="costs-shopping-title">
            <h2 id="costs-shopping-title">Shopping breakdown</h2>
            <table className="cn-costs-table" aria-labelledby="costs-shopping-title">
              <thead><tr><th scope="col">Category</th><th scope="col">Purchases (<ChinaCurrencyCode />)</th></tr></thead>
              <tbody>
                {chinaCosts.shoppingCategories.map(({ label, cents }) => (
                  <tr key={label}>
                    <th scope="row">{label}</th><td><ChinaCostAmount cents={cents} /></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><th scope="row">Purchases subtotal</th><td><ChinaCostAmount cents={chinaCosts.shoppingSubtotalCents} /></td></tr>
                <tr><th scope="row">Net shopping spend</th><td><ChinaCostAmount cents={chinaCosts.shoppingCents} /></td></tr>
              </tfoot>
            </table>
          </section>
        </article>
      </ChinaCostCurrency>
    </div>
  )
}
