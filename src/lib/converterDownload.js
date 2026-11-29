import { CAD_CONVERTER_EVENT } from "@/config";
import { converterJobParams, sendGAtagEvent } from "@/common.helper";
import { getConverterDownloadUrl, recordConverterDownload } from "@/api/converterPaymentApi";
import { requestFeedbackPrompt } from "@/lib/feedbackPrompt";

/**
 * FileSaver.js waits this long before revokeObjectURL. Revoking in the same turn
 * as click() can cancel the save (Safari).
 */
const BLOB_URL_REVOKE_MS = 40_000;

/** Save a Blob under `fileName`. The object URL stays alive long enough to finish. */
export function saveBlob(blob, fileName) {
  const href = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => window.URL.revokeObjectURL(href), BLOB_URL_REVOKE_MS);
}

function openUrl(url) {
  const a = document.createElement("a");
  a.href = url;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function fallbackFileName(file) {
  const original = file?.file_name || "design";
  const dot = original.lastIndexOf(".");
  const stem = dot > 0 ? original.slice(0, dot) : original;
  return `${stem}_converted.${file?.output_format || "cad"}`;
}

function httpError(status) {
  const err = new Error(`Download failed (HTTP ${status}). Please try again.`);
  err.name = "HttpError";
  err.status = status;
  return err;
}

/** Short label for GA: HTTP status, server refusal reason, or error name. */
function downloadErrorLabel(error) {
  const status = Number(error?.status || error?.response?.status);
  if (Number.isInteger(status) && status >= 400) return String(status);
  if (error?.reason) return String(error.reason);
  if (error?.name && error.name !== "Error") return error.name;
  return "Error";
}

function trackDownloadFailed(file, error) {
  const job = converterJobParams(file || {});
  sendGAtagEvent({
    event_name: "converter_download_failed",
    event_category: CAD_CONVERTER_EVENT,
    format_out: job.format_out || "unknown",
    size_bucket: job.size_bucket || "unknown",
    error: downloadErrorLabel(error),
  });
}

/**
 * Check the signed URL answers before sending the browser to it, so a missing or
 * expired object shows our toast instead of replacing the page with an S3 error.
 * Only headers are requested; the file itself is not read.
 */
async function assertReachable(url) {
  try {
    const response = await fetch(url, { method: "HEAD", cache: "no-store" });
    // Some origins don't allow HEAD. GET is what the browser will send.
    if (response.status === 405 || response.status === 501) return;
    if (!response.ok) throw httpError(response.status);
    return;
  } catch (error) {
    if (error?.name === "HttpError") throw error;
  }
  // CORS hid the answer. An opaque request still fails if the host is unreachable.
  try {
    await fetch(url, { method: "HEAD", mode: "no-cors", cache: "no-store" });
  } catch (error) {
    const err = new Error("Download failed. Check your connection and try again.");
    err.name = error?.name && error.name !== "Error" ? error.name : "NetworkError";
    throw err;
  }
}

/**
 * Download a converted file. The file is private: the server checks ownership and
 * payment / credit / free slot, then returns short-lived signed URL(s).
 *
 * One confirmed URL is handed straight to the browser, which streams it to disk
 * with its own progress bar. The object's Content-Disposition names the file
 * (`download` is ignored cross-origin). When the server could not confirm which
 * key exists it returns several URLs; those are tried in order as a blob.
 * Every failure sends `converter_download_failed`.
 */
export async function downloadConverterFile(file, { prompt = true } = {}) {
  try {
    if (!file?._id) {
      const err = new Error("Download URL is missing for this conversion.");
      err.name = "MissingUrl";
      throw err;
    }
    await saveConverterFile(file);
  } catch (error) {
    trackDownloadFailed(file, error);
    throw error;
  }
  // Card payments pass prompt:false — those stars are already on the success screen.
  if (prompt) requestFeedbackPrompt({ jobId: file._id, jobType: "converter" });
}

async function saveConverterFile(file) {
  const data = await getConverterDownloadUrl(file._id);
  const urls = (Array.isArray(data?.urls) && data.urls.length ? data.urls : [data?.url]).filter(Boolean);
  if (!urls.length) {
    const err = new Error("Download URL is missing for this conversion.");
    err.name = "MissingUrl";
    throw err;
  }

  if (urls.length === 1) {
    await assertReachable(urls[0]);
    openUrl(urls[0]);
  } else {
    await saveFirstReachable(urls, data?.file_name || fallbackFileName(file));
  }

  sendGAtagEvent({
    event_name: "converter_file_upload_download",
    event_category: CAD_CONVERTER_EVENT,
  });
  recordConverterDownload(file._id);
}

async function saveFirstReachable(urls, fileName) {
  let lastError = null;
  let fetchBlocked = false;
  for (const url of urls) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        saveBlob(await response.blob(), fileName);
        return;
      }
      lastError = httpError(response.status);
    } catch (error) {
      // Network or CORS error: the link itself may still work in the browser.
      fetchBlocked = true;
      lastError = error;
    }
  }
  if (fetchBlocked) {
    openUrl(urls[0]);
    return;
  }
  throw lastError || new Error("Download failed.");
}
