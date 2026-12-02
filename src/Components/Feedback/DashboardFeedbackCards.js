"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getAbandonedFiles } from "@/api/feedbackApi";
import AbandonFeedback from "./AbandonFeedback";
import FeedbackDialog from "./FeedbackDialog";
import styles from "./Feedback.module.css";

function fmtDate(value) {
  try {
    return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

/**
 * 11d: the in-app twin of the day-6 deletion email, only for files never downloaded:
 * download it, or tell us what wasn't right.
 */
function AbandonedFilesCard() {
  const [files, setFiles] = useState([]);
  const [asking, setAsking] = useState(null);

  useEffect(() => {
    let alive = true;
    getAbandonedFiles().then((list) => { if (alive) setFiles(list || []); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  if (!files.length) return null;
  const soonest = files.reduce((min, file) => {
    const at = new Date(file.deletes_at).getTime();
    return Number.isFinite(at) && at < min ? at : min;
  }, Infinity);
  const days = Number.isFinite(soonest) ? Math.ceil((soonest - Date.now()) / (24 * 60 * 60 * 1000)) : 1;
  const when = days <= 1 ? "tomorrow" : `in ${days} days`;

  return (
    <section className={styles.dashCard} aria-label="Files about to be deleted">
      <p className={styles.dashTitle}>
        {files.length === 1 ? `This file is deleted ${when}` : `These files are deleted ${when}`}
      </p>
      <p className={styles.dashText}>You never downloaded {files.length === 1 ? "it" : "them"}. Download now, or tell us what wasn&apos;t right.</p>
      <ul className={styles.dashFiles}>
        {files.map((f) => (
          <li key={f._id} className={styles.dashFile}>
            <span className={styles.dashFileName} title={f.file_name}>
              {f.file_name || "Your file"}
              {f.output_format ? ` → ${String(f.output_format).toUpperCase()}` : ""}
              <span className={styles.muted}> · deleted {fmtDate(f.deletes_at)}</span>
            </span>
            <span className={styles.dashActions}>
              <Link
                className={styles.linkBtn}
                href={f.job_type === "drawing"
                  ? `/dashboard/2d-technical-drawing/${encodeURIComponent(f._id)}`
                  : "/dashboard?cad_type=CAD_CONVERTER"}
              >
                Download
              </Link>
              <button type="button" className={styles.linkBtn} onClick={() => setAsking(f)}>
                What wasn&apos;t right?
              </button>
            </span>
          </li>
        ))}
      </ul>
      {asking ? (
        <FeedbackDialog label="What wasn't right?" onClose={() => setAsking(null)}>
          <AbandonFeedback
            jobId={asking._id}
            jobType={asking.job_type}
            source="day6_card"
            title="Before it's deleted: what wasn't right?"
            onDone={() => setFiles((prev) => prev.filter((x) => x._id !== asking._id))}
            onClose={() => setAsking(null)}
          />
        </FeedbackDialog>
      ) : null}
    </section>
  );
}

/** Feedback cards under the dashboard's credits / latest-file row. Renders nothing when it does not apply. */
export default function DashboardFeedbackCards({ className = "" }) {
  return (
    <div className={className}>
      <AbandonedFilesCard />
    </div>
  );
}
