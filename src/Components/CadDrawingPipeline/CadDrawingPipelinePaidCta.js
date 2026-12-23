"use client";

import React, { useCallback } from "react";
import useTechDrawPriceDisplay from "./useTechDrawPriceDisplay";
import styles from "./CadDrawingPipeline.module.css";

const BENEFITS = [
  {
    title: "Up to 9 drawing sheets",
    detail: "front, top, side, isometric, section views, and detail views",
  },
  {
    title: "4 export formats",
    detail: "editable FCStd, PDF, SVG, and DXF all included",
  },
  {
    title: "Auto-dimensioning",
    detail: "AI places critical dimensions automatically on every view",
  },
  {
    title: "Editable FCStd source",
    detail: "open the master file in FreeCAD for accurate dimensions and easy edits",
  },
  {
    title: "Section & detail views",
    detail: "AI selects the most informative section planes for your geometry",
  },
  {
    title: "STEP, STP, IGES and FreeCAD",
    detail: "upload supported 3D CAD exchange formats",
  },
];

export default function CadDrawingPipelinePaidCta({ initialPrices }) {
  const { totalLabel, perSetLabel } = useTechDrawPriceDisplay(initialPrices);

  const scrollToUpload = useCallback(() => {
    const el = document.getElementById("cad-pipeline-upload");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <section className={styles.paidCta} aria-labelledby="cad-pipeline-paid-title">
      <p className={styles.paidCtaLabel}>Paid pipeline · {perSetLabel}</p>
      <h2 id="cad-pipeline-paid-title" className={styles.paidCtaHeading}>
        Ready to Generate Your Own?
      </h2>

      <div className={styles.paidCtaCard}>
        <div className={styles.paidCtaLeft}>
          <p className={styles.paidCtaPrice}>
            <span className={styles.paidCtaPriceAmount}>{totalLabel}</span>
            <span className={styles.paidCtaPriceUnit}>/ drawing set incl. GST</span>
          </p>
          <h3 className={styles.paidCtaProductTitle}>2D Technical Drawing Pipeline</h3>
          <p className={styles.paidCtaProductDesc}>
            Upload your 3D CAD file and receive a complete set of production-ready 2D engineering
            drawings, usually ready in minutes. No CAD expertise required.
          </p>
          <p className={styles.paidCtaReadyBadge}>
            <span aria-hidden>⏱</span> Usually ready in minutes
          </p>
        </div>

        <div className={styles.paidCtaRight}>
          <h3 className={styles.paidCtaBenefitsTitle}>What you get</h3>
          <ul className={styles.paidCtaBenefits}>
            {BENEFITS.map((item) => (
              <li key={item.title} className={styles.paidCtaBenefit}>
                <span className={styles.paidCtaCheck} aria-hidden>
                  ✓
                </span>
                <span>
                  <strong>{item.title}</strong>
                  <span className={styles.paidCtaBenefitDash}> — </span>
                  {item.detail}
                </span>
              </li>
            ))}
          </ul>

          <button type="button" className={styles.paidCtaButton} onClick={scrollToUpload}>
            <span aria-hidden>📁</span>
            Generate my 2D drawing — {totalLabel}
          </button>
          <p className={styles.paidCtaFootnote}>
            Secure upload · Usually ready in minutes · No subscription required
          </p>
        </div>
      </div>
    </section>
  );
}
