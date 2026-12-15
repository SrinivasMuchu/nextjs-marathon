"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import UserLoginPupUp from "@/Components/CommonJsx/UserLoginPupUp";
import { isLoggedInClient } from "@/lib/authSession";
import { setEmailFeedbackOpen } from "@/lib/feedbackPrompt";
import { trackFeedbackEvent } from "@/lib/feedbackAnalytics";
import AbandonFeedback from "./AbandonFeedback";
import FeedbackDialog from "./FeedbackDialog";
import FeedbackModal from "./FeedbackModal";

/** Query params a feedback email / push (or the old /feedback/rate link) puts on /dashboard. */
export const EMAIL_FEEDBACK_PARAMS = ["feedback_job", "feedback_type", "feedback_kind", "feedback_rating", "feedback_source"];

const SOURCES = ["email_link", "deletion_email", "push_link"];

/** Build the dashboard URL that opens the feedback form for one job. */
export function emailFeedbackHref({ jobId, jobType = "converter", kind = "rate", rating, source = "email_link" }) {
  const params = new URLSearchParams({ feedback_job: jobId, feedback_type: jobType, feedback_kind: kind });
  if (rating >= 1 && rating <= 5) params.set("feedback_rating", String(rating));
  if (SOURCES.includes(source)) params.set("feedback_source", source);
  return `/dashboard?${params.toString()}`;
}

function readRequest() {
  const params = new URLSearchParams(window.location.search);
  const jobId = params.get("feedback_job") || "";
  if (!/^[a-f0-9]{24}$/i.test(jobId)) return null;
  const rating = Number(params.get("feedback_rating"));
  const source = params.get("feedback_source");
  return {
    jobId,
    jobType: params.get("feedback_type") === "drawing" ? "drawing" : "converter",
    kind: params.get("feedback_kind") === "abandon" ? "abandon" : "rate",
    rating: Number.isInteger(rating) && rating >= 1 && rating <= 5 ? rating : 0,
    source: SOURCES.includes(source) ? source : "email_link",
  };
}

/** Take the feedback params off the address bar so a reload or a shared URL doesn't reopen the form. */
function clearParams() {
  const url = new URL(window.location.href);
  EMAIL_FEEDBACK_PARAMS.forEach((key) => url.searchParams.delete(key));
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

/**
 * Every feedback email button lands on /dashboard?feedback_job=…: this opens that job's feedback form
 * on the dashboard. Logged out (e.g. the email opened on a phone) → the login popup first, then the form.
 * Nothing is saved until the user presses Save, so mail scanners opening the link change nothing.
 */
export default function EmailFeedbackLauncher() {
  const pathname = usePathname();
  const [request, setRequest] = useState(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  // Logged in from this flow: the dashboard behind the form still shows the logged-out view.
  const loggedInHere = useRef(false);

  useEffect(() => {
    if (!pathname?.startsWith("/dashboard")) return;
    const next = readRequest();
    if (!next) return;
    clearParams();
    setEmailFeedbackOpen(true);
    setRequest(next);
    setNeedsLogin(!isLoggedInClient());
    const openedEvent =
      next.source === "push_link" ? "feedback_push_opened" : "feedback_email_opened";
    trackFeedbackEvent(openedEvent, {
      event_label: `${next.source}:${next.kind}:${next.jobType}`,
      source: next.source,
      job_type: next.jobType,
    });
  }, [pathname]);

  const close = useCallback(() => {
    setEmailFeedbackOpen(false);
    setNeedsLogin(false);
    setRequest(null);
    if (loggedInHere.current) window.location.reload(); // show the account's own files
  }, []);

  if (!request) return null;

  if (needsLogin) {
    return (
      <UserLoginPupUp
        type="dashboard"
        onClose={close}
        onSuccess={() => {
          loggedInHere.current = true;
          setNeedsLogin(false);
        }}
      />
    );
  }

  if (request.kind === "abandon") {
    return (
      <FeedbackDialog label="What wasn't right?" onClose={close}>
        <AbandonFeedback
          jobId={request.jobId}
          jobType={request.jobType}
          source={request.source}
          title="Was something wrong with your file?"
          fromEmail
          onClose={close}
        />
      </FeedbackDialog>
    );
  }

  return (
    <FeedbackModal
      jobId={request.jobId}
      jobType={request.jobType}
      source={request.source}
      initialRating={request.rating}
      fromEmail
      onClose={close}
    />
  );
}
