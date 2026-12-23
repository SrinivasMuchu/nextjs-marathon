import React from "react"
import { Users, ArrowRight } from "lucide-react"
import OpenCadFormButton from "@/Components/CadServicesBanners/OpenCadFormButton"
import styles from "./LibraryHireCtaCard.module.css"

/**
 * Promotional CTA card sized to match library grid items (.library-designs-items-container).
 */
function LibraryHireCtaCard() {
  return (
    <article className={styles.card}>
      <div className={styles.iconWrap}>
        <Users size={22} strokeWidth={1.75} className={styles.icon} aria-hidden />
      </div>

      <h2 className={styles.title}>Need a CAD file that is not in the library?</h2>
      <p className={styles.body}>
        Share your requirement and Marathon OS will match you with a vetted CAD designer for
        production-ready CAD files, edits and manufacturing documentation.
      </p>

      <OpenCadFormButton className={styles.cta} href="/cad-services">
        Get it Built
        <ArrowRight size={18} strokeWidth={2.25} aria-hidden />
      </OpenCadFormButton>

      <div className={styles.divider} />

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statValue}>1,000+</span>
          <span className={styles.statLabel}>CAD Agencies</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>24 hr</span>
          <span className={styles.statLabel}>Response</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>15+</span>
          <span className={styles.statLabel}>CAD Tools</span>
        </div>
      </div>
    </article>
  )
}

export default LibraryHireCtaCard
