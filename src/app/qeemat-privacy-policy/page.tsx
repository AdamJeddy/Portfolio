import type { Metadata } from 'next'
import { createPageMetadata } from '@/lib/metadata'

export const metadata: Metadata = {
  ...createPageMetadata({
    path: '/qeemat-privacy-policy',
    title: 'Qeemat Privacy Policy',
    description: 'How Qeemat stores information on your device and requests product data from retailers.',
  }),
  robots: {
    index: false,
    follow: true,
  },
}

export default function QeematPrivacyPolicyPage() {
  return (
    <div className="legal-page" aria-label="Qeemat privacy policy">
      <article className="legal-article">
        <h1>Qeemat Privacy Policy</h1>
        <p>Last updated: 29 December 2026</p>

        <p>
          Qeemat is a local-first shopping price tracker developed by Adam Ahsan. This policy explains what
          information Qeemat stores, what is sent to retailer websites when you use the app, and how you can
          remove your data.
        </p>

        <h2>Information stored on your device</h2>
        <p>
          Qeemat does not ask you to create an account. Products and retailer URLs you save, watched-list URLs,
          selected product options, observed prices and availability, price and activity history, app settings,
          and local discovery data are stored in Qeemat&apos;s private storage on your device. Qeemat does not
          upload this saved app data to a developer-operated server or sync it to another device.
        </p>
        <p>
          You can remove saved Qeemat data using the delete-data controls in the app&apos;s Settings. Uninstalling
          Qeemat or clearing its Android app data also removes the local records. Qeemat cannot restore records
          after they have been removed because it does not keep a remote copy.
        </p>

        <h2>Retailer requests and third-party websites</h2>
        <p>
          When you add or check a product or watched list, Qeemat requests the retailer page you selected so it
          can read the listing and show price or product changes. The retailer may receive the requested URL,
          your device&apos;s IP address, and ordinary technical request information such as browser or WebView
          headers. Retailer pages may also use cookies or other site technologies in the browser or Android
          WebView used to display or request those pages.
        </p>
        <p>
          These requests go to the retailer or its delivery providers, not to a Qeemat account or cloud service.
          Retailers control their own sites and data practices. Please read the privacy policy of each retailer
          whose pages you visit. Qeemat does not control what those third parties collect or how long they keep
          it.
        </p>

        <h2>Notifications</h2>
        <p>
          Price and watched-list alerts are generated on your device. If you allow notifications, Android may
          show the alert content on your device according to your notification settings. Qeemat does not use a
          push-notification account or send notification contents to a Qeemat server.
        </p>

        <h2>Collection, advertising, and sharing</h2>
        <p>
          Qeemat has no developer-operated backend, user account, cloud sync, advertising, or analytics service.
          The developer does not receive the products, URLs, prices, history, settings, or notification data
          stored by the app. Qeemat shares the retailer page requests described above with the relevant retailer
          so the requested page can be loaded.
        </p>

        <h2>Security and retention</h2>
        <p>
          Saved Qeemat records remain in the Android app&apos;s private device storage until you delete them or
          remove the app&apos;s data. Access to the device and its app storage is subject to Android&apos;s security
          controls and your device settings. Retailer requests use the connection methods supported by each
          retailer; Qeemat cannot control the security or retention practices of retailer websites.
        </p>

        <h2>Teen users</h2>
        <p>
          Qeemat is intended for teen and adult shoppers and is not designed specifically for young children.
          It does not require an account or ask users to provide profile information to use its price-tracking
          features. Parents or guardians can contact us with questions about a teen&apos;s use of Qeemat.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          We may update this policy when Qeemat&apos;s data practices or features change. The current version and
          its effective date will be posted on this page.
        </p>

        <h2>Contact</h2>
        <p>
          For questions about this policy or Qeemat&apos;s privacy practices, email{' '}
          <a href="mailto:dev.ajx@proton.me">dev.ajx@proton.me</a>.
        </p>
      </article>
    </div>
  )
}
