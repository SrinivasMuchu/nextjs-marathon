"use client";

import { useEffect } from "react";
import { sendClarityEvent, sendGAtagEvent } from "@/common.helper";
import { CAD_BROWSER_NOTIFICATION_EVENT } from "@/config";

const CLICK_PARAM = "push_click";

function trackClick({ action, tag }) {
  const cleanAction = String(action || "body").slice(0, 40);
  const eventName =
    cleanAction === "close"
      ? "browser_notification_dismissed"
      : "browser_notification_clicked";
  // SW postMessage reaches every open tab; keep one event per click across tabs.
  const dedupeKey = `push_click:${eventName}:${cleanAction}:${String(tag || "")}`;
  try {
    const now = Date.now();
    const prev = Number(localStorage.getItem(dedupeKey) || 0);
    if (now - prev < 3000) return;
    localStorage.setItem(dedupeKey, String(now));
  } catch {
    /* storage blocked: still send */
  }
  const params = {
    event_label: cleanAction,
    ...(tag ? { notification_tag: String(tag).slice(0, 100) } : {}),
  };
  sendGAtagEvent({
    event_name: eventName,
    event_category: CAD_BROWSER_NOTIFICATION_EVENT,
    ...params,
  });
  sendClarityEvent(eventName, params);
}

/**
 * Fires GA/Clarity when a Web Push notification is clicked or dismissed.
 * Covers (1) SW postMessage to an already-open tab and (2) a fresh tab opened
 * with ?push_click=… stamped by public/sw.js.
 */
export default function PushNotificationClickTracker() {
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const action = url.searchParams.get(CLICK_PARAM);
      if (action) {
        url.searchParams.delete(CLICK_PARAM);
        window.history.replaceState(
          window.history.state,
          "",
          `${url.pathname}${url.search}${url.hash}`,
        );
        trackClick({ action });
      }
    } catch {
      /* ignore bad URLs */
    }

    if (!("serviceWorker" in navigator)) return undefined;

    const onMessage = (event) => {
      const data = event.data;
      if (!data || data.type !== "PUSH_NOTIFICATION_CLICK") return;
      trackClick({ action: data.action, tag: data.tag });
    };

    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, []);

  return null;
}
