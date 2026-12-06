"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchConverterPricingInfo } from "@/lib/converterPricing";
import { buildHomeFaqItems } from "@/data/homeFaqs";
import hero from "./HomeHero.module.css";
import styles from "./HomeFaq.module.css";

function HomeFaq({ initialInfo, drawingLabel }) {
  const [info, setInfo] = useState(initialInfo || null);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      fetchConverterPricingInfo()
        .then((next) => {
          if (!cancelled && next) setInfo(next);
        })
        .catch(() => {});
    };
    load();
    const timer = setTimeout(load, 500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const items = buildHomeFaqItems({
    converterInfo: info,
    drawingLabel: drawingLabel || "",
  });

  return (
    <section className={styles.band} id="faq" aria-labelledby="faq-title">
      <div className={`${hero.wrap} ${styles.grid}`}>
        <div className={styles.side}>
          <p className={hero.eyebrow}>FAQ</p>
          <h2 id="faq-title">Questions, answered</h2>
          <p>Formats, pricing, limits and privacy.</p>
          <Link className={`${hero.libBtn} ${hero.libGhost}`} href="/contact-us">Contact us</Link>
          <small>Last updated 5 November 2026</small>
        </div>
        <div className={styles.list}>
          {items.map((item, index) => (
            <details className={styles.acc} key={item.question} {...(index === 0 ? { open: true } : {})}>
              <summary>{item.question}</summary>
              <div className={styles.body}><p>{item.answer}</p></div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HomeFaq;
