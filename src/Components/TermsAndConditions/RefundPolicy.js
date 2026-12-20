import React from 'react'
import styles from './termsAndConditions.module.css'
import Footer from '../HomePages/Footer/Footer'

function RefundPolicy() {
  return (
    <div className={styles.pageRoot}>
      <div className={styles.pageContent}>
        <div className={styles['privacy-policy']}>
          <h1>Refund Policy</h1>
          <p><strong>Last updated: 20 December 2026</strong></p>
          <p>
            This policy covers everything you can pay for on Marathon-OS. Payments are
            processed by Razorpay on behalf of <strong>MARATHON TECHNOLOGIES PRIVATE LIMITED</strong>.
            All prices shown at checkout include tax.
          </p>

          <h2>What you can pay for</h2>
          <ul>
            <li>
              <strong>CAD file conversions:</strong> your first free conversions follow the
              current free plan shown on the converter. After that, each converted file costs
              one credit or a one-time payment, charged only when you click Download.
              Re-downloading a file you have already unlocked is free.
            </li>
            <li>
              <strong>Credit packs:</strong> bundles of conversion credits. Credits do not expire.
            </li>
            <li>
              <strong>2D drawing sets (STEP to 2D drawing):</strong> paid per drawing set when
              you download the DXF or FCStd files. PDF and SVG previews are free.
            </li>
            <li>
              <strong>2D library drawings and CAD library designs:</strong> paid per download
              where a price is shown on the design page.
            </li>
          </ul>

          <h2>Refunds within 7 days, for any reason</h2>
          <p>
            You can ask for a refund of any purchase within <strong>7 days</strong> of paying.
            You don&apos;t need to give a reason.
          </p>
          <ol>
            <li>
              <strong>Single files and drawing sets:</strong> refunded in full.
            </li>
            <li>
              <strong>Credit packs:</strong> refunded in full if none of the credits in the pack
              have been used.
            </li>
            <li>
              <strong>Designs bought from creators:</strong> refunded in full, including our
              platform fee.
            </li>
          </ol>
          <p>
            After 7 days, purchases are final, except where the law requires otherwise.
          </p>

          <h2>Things we fix automatically</h2>
          <p>
            Failed conversions are never charged, because payment is taken only when you
            download a finished file. If you pay by card for a drawing set you had already
            unlocked with a credit, the credit is returned to your balance automatically.
          </p>

          <h2>How to ask for a refund</h2>
          <p>
            Email{' '}
            <a href="mailto:invite@marathon-os.com">invite@marathon-os.com</a>{' '}
            from the email address on your account. Include the Razorpay payment ID from your
            receipt (or the date and amount) and the file or pack you bought. Approved refunds
            go back to your original payment method through Razorpay. How long your bank
            takes to show the refund varies.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  )
}

export default RefundPolicy

