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

/**
 * Hand `url` to the browser without reading the body.
 * A confirmed file uses a normal click. Content-Disposition: attachment makes
 * the browser save it and stay on this page, including Safari.
 * A URL whose status CORS hid is aimed at a hidden iframe. An error document
 * then stays in the frame instead of replacing the dashboard, and an attachment
 * still downloads.
 */
function openUrl(url, { confirmed }) {
  const a = document.createElement("a");
  a.href = url;
  if (confirmed) {
    a.rel = "noopener";
  } else {
    a.target = downloadFrame().name;
  }
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function downloadFrame() {
  let frame = document.getElementById("converter-download-frame");
  if (!frame) {
    frame = document.createElement("iframe");
    frame.id = "converter-download-frame";
    frame.name = "converter-download-frame";
    frame.hidden = true;
    frame.title = "File download";
    frame.setAttribute("aria-hidden", "true");
    document.body.appendChild(frame);
  }
  return frame;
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

function networkError(error) {
  const err = new Error("Download failed. Check your connection and try again.");
  err.name = "NetworkError";
  err.cause = error;
  return err;
}

/**
 * Headers only. `ok` means a readable 2xx. `http` is a readable error status.
 * `opaque` means the host answered but the status could not be read (CORS, or
 * HEAD is not allowed). `down` means the host could not be reached. The file
 * body is never kept.
 */
async function probeUrl(url) {
  try {
    const response = await fetch(url, { method: "HEAD", cache: "no-store" });
    // HEAD is not allowed. Don't GET the body just to probe; the browser will.
    if (response.status === 405 || response.status === 501) return { state: "opaque" };
    if (!response.ok) return { state: "http", status: response.status };
    return { state: "ok" };
  } catch {
    // CORS or a dead host. An opaque request still fails when the host is down.
  }
  try {
    await fetch(url, { method: "HEAD", mode: "no-cors", cache: "no-store" });
    return { state: "opaque" };
  } catch (error) {
    return { state: "down", error };
  }
}

/**
 * Download a converted file. The file is private: the server checks ownership and
 * payment / credit / free slot, then returns short-lived signed URL(s).
 *
 * The browser is given the URL and streams the file to disk. Nothing here reads
 * the body into a blob. Several URLs are probed with HEAD, in order, and only a
 * readable 2xx is treated as success. A CORS-hidden answer is still offered to
 * the browser, but it does not count as a success and cannot replace this page.
 * Every thrown failure sends `converter_download_failed`.
 */
export async function downloadConverterFile(file, { prompt = true } = {}) {
  try {
    if (!file?._id) {
      const err = new Error("Download URL is missing for this conversion.");
      err.name = "MissingUrl";
      throw err;
    }
    const confirmed = await saveConverterFile(file);
    if (!confirmed) return;
  } catch (error) {
    trackDownloadFailed(file, error);
    throw error;
  }
  // Card payments pass prompt:false — those stars are already on the success screen.
  if (prompt) requestFeedbackPrompt({ jobId: file._id, jobType: "converter" });
}

/**
 * @returns {Promise<boolean>} true when a URL answered 2xx and was handed to the browser.
 */
async function saveConverterFile(file) {
  const data = await getConverterDownloadUrl(file._id);
  const urls = (Array.isArray(data?.urls) && data.urls.length ? data.urls : [data?.url]).filter(Boolean);
  if (!urls.length) {
    const err = new Error("Download URL is missing for this conversion.");
    err.name = "MissingUrl";
    throw err;
  }

  const confirmed = await openFirstDownloadable(urls);
  if (!confirmed) return false;

  sendGAtagEvent({
    event_name: "converter_file_upload_download",
    event_category: CAD_CONVERTER_EVENT,
  });
  recordConverterDownload(file._id);
  return true;
}

async function openFirstDownloadable(urls) {
  let lastHttp = null;
  let opaqueUrl = null;
  let downError = null;
  for (const url of urls) {
    const probe = await probeUrl(url);
    if (probe.state === "ok") {
      openUrl(url, { confirmed: true });
      return true;
    }
    if (probe.state === "http") {
      lastHttp = httpError(probe.status);
      continue;
    }
    if (probe.state === "opaque" && !opaqueUrl) opaqueUrl = url;
    if (probe.state === "down") downError = probe.error;
  }
  // An opaque answer can still be the file, so offer that URL without calling
  // it a success. A readable error, or a host that never answered, is a failure.
  if (opaqueUrl) {
    openUrl(opaqueUrl, { confirmed: false });
    return false;
  }
  if (lastHttp) throw lastHttp;
  throw networkError(downError);
}
