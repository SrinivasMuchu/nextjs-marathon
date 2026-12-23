"use client";

import React from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { useConverterLoadingOverlay } from "@/lib/converterLoadingOverlay";

// This host is mounted on every page (ContextWrapper), so load CubeLoader (lottie +
// animation JSON) only when the overlay actually opens, not in every page's bundle.
const CubeLoader = dynamic(() => import("./CubeLoader"), { ssr: false });

const overlayShellStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 9998,
  background: "linear-gradient(180deg, #f7f5ff 0%, #ffffff 42%)",
  display: "flex",
  flexDirection: "column",
  alignItems: "stretch",
  justifyContent: "flex-start",
  overflowY: "auto",
  WebkitOverflowScrolling: "touch",
};

function ConverterLoadingOverlayHost() {
  const overlay = useConverterLoadingOverlay();

  if (typeof document === "undefined" || !overlay?.open) return null;

  return createPortal(
    <div style={overlayShellStyle}>
      <CubeLoader
        type="convert"
        uploadingMessage={overlay.uploadingMessage}
        uploadProgressPercent={overlay.uploadProgressPercent}
        progressPercent={overlay.progressPercent}
        conversionSteps={overlay.conversionSteps}
        fileName={overlay.fileName}
        outputFormat={overlay.outputFormat}
        fileSize={overlay.fileSize}
        isSampleFile={overlay.isSampleFile}
        onCancel={overlay.onCancel}
      />
    </div>,
    document.body
  );
}

export default ConverterLoadingOverlayHost;
