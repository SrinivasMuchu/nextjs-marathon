"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { emailFeedbackHref } from "./EmailFeedbackLauncher";
import styles from "./Feedback.module.css";

const PAGE = {
  minHeight: "70vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-start",
  padding: "48px 16px",
  background: "linear-gradient(180deg, #f7f5ff 0%, #ffffff 60%)",
};

/**
 * Older feedback emails link here with ?t=TOKEN&r=N&s=SOURCE. The form now lives on the dashboard, so this
 * page only reads which job the token names and forwards there. The token's expiry and signature don't
 * matter any more: the dashboard needs the owner's login, and nothing is saved until they press Save.
 * Token: base64url("kind.jobType.jobId.expMs.sig"), kind r = rate, a = why not downloaded.
 */
function jobFromToken(token) {
  try {
    const b64 = String(token || "").replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const [kind, jobType, jobId] = window.atob(padded).split(".");
    if (!["r", "a"].includes(kind) || !["converter", "drawing"].includes(jobType)) return null;
    if (!/^[a-f0-9]{24}$/i.test(jobId || "")) return null;
    return { kind: kind === "a" ? "abandon" : "rate", jobType, jobId };
  } catch {
    return null;
  }
}

export default function EmailRatingPage() {
  const params = useSearchParams();
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return; // StrictMode runs effects twice; the storage is already read and cleared
    done.current = true;
    // app/layout.js moves t/r/s into sessionStorage and off the URL before analytics run.
    const stored = {};
    try {
      ["t", "r", "s"].forEach((key) => {
        stored[key] = sessionStorage.getItem(`feedback_rate_${key}`) || "";
        sessionStorage.removeItem(`feedback_rate_${key}`);
      });
    } catch {
      // private mode: fall back to the URL
    }
    const read = (key) => stored[key] || params.get(key) || "";
    const job = jobFromToken(read("t"));
    if (!job) {
      setFailed(true);
      return;
    }
    router.replace(emailFeedbackHref({
      ...job,
      rating: Number(read("r")) || 0,
      source: read("s") === "deletion_email" ? "deletion_email" : "email_link",
    }));
  }, [params, router]);

  return (
    <main style={PAGE}>
      <div className={styles.modal} style={{ boxShadow: "0 18px 48px rgba(32, 16, 64, 0.10)", border: "1px solid #ebe7f2" }}>
        {failed ? (
          <div className={styles.form}>
            <p className={styles.title}>We couldn&apos;t open this rating</p>
            <p className={styles.muted}>This link is incomplete. You can rate your files from your dashboard.</p>
            <Link className={styles.linkBtn} href="/dashboard">Go to your dashboard</Link>
          </div>
        ) : (
          <p className={styles.muted}>Opening your dashboard…</p>
        )}
      </div>
    </main>
  );
}
