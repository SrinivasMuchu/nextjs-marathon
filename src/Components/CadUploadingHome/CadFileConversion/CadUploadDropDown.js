"use client";
import React, { useCallback, useEffect, useMemo, useRef } from "react";
import cadStyles from "../CadHomeDesign/CadHome.module.css";
import heroStyles from "../CadHomeDesign/CadViewerHero.module.css";
import homeStyles from "@/Components/HomePages/HomeLandingNew/HomeHero.module.css";
import pairStyles from "./StepTo3dmHero.module.css";
import { textLettersLimit } from "./../../../common.helper";
import Link from "next/link";
import { ArrowLeftRight, Info } from "lucide-react";
import {
  fetchConverterPricingInfo,
  getConverterPacksFromInfo,
  getSinglePriceLabelFromInfo,
  isConverterConversionFree,
  getConverterFreePlanShortNote,
} from "@/lib/converterPricing";
import {
  ConverterPricingBadge,
  ConverterPricingBanner,
} from "./ConverterPricingDisplay";
import { CONVERTER_HUB_PAGE } from "@/data/converterHubPage";
import { getUniquePairPage } from "@/data/converterPairUniquePages";
import { usePricing } from "@/Components/Pricing/PricingProvider";

const FORMAT_ALIASES = {
  stp: "step",
  igs: "iges",
  brp: "brep",
};

/** Normalize format keys from URL/state (e.g. ".stl", "STL", "stp" -> canonical value key) */
function normalizeFormatKey(v) {
  if (v == null || v === "") return "";
  const s = String(v).toLowerCase().trim();
  const noDot = s.startsWith(".") ? s.slice(1) : s;
  return FORMAT_ALIASES[noDot] || noDot;
}

const FORMAT_FIELD_LABELS = {
  step: "STEP (.step, .stp)",
  stp: "STEP (.step, .stp)",
  stl: "STL (.stl)",
  iges: "IGES (.iges, .igs)",
  igs: "IGES (.iges, .igs)",
  brep: "BREP (.brep, .brp)",
  brp: "BREP (.brep, .brp)",
  obj: "OBJ (.obj)",
  ply: "PLY (.ply)",
  off: "OFF (.off)",
  "3dm": "3DM (.3dm)",
  "3mf": "3MF (.3mf)",
  dwg: "DWG (.dwg)",
  dxf: "DXF (.dxf)",
};

// Mesh files carry no units; the converter reads them as mm unless told.
const UNITLESS_MESH_FORMATS = ["stl", "obj", "ply", "off"];
const SOLID_OUTPUT_FORMATS = ["step", "iges", "brep"];
export const SOURCE_UNIT_OPTIONS = [
  { value: "mm", label: "Millimetres (mm)" },
  { value: "cm", label: "Centimetres (cm)" },
  { value: "m", label: "Metres (m)" },
  { value: "in", label: "Inches (in)" },
];

/** True when the job reads a unitless mesh into a solid, so units matter. */
export function needsSourceUnits(inputExt, outputFormat) {
  return (
    UNITLESS_MESH_FORMATS.includes(normalizeFormatKey(inputExt)) &&
    SOLID_OUTPUT_FORMATS.includes(normalizeFormatKey(outputFormat))
  );
}

function formatFieldLabel(key) {
  const normalized = normalizeFormatKey(key);
  if (!normalized) return "";
  return FORMAT_FIELD_LABELS[normalized] || `${normalized.toUpperCase()} (.${normalized})`;
}

function CadDropDown({
  file,
  selectedFileFormate,
  folderId,
  baseName,
  setSelectedFileFormate,
  uploadingMessage,
  handleFileConvert,
  disableSelect,
  to,
  from,
  s3Url,
  isSampleFile = false,
  setDisableSelect,
  designVariant,
  sourceUnits = "mm",
  setSourceUnits,
}) {
  const { pricingInfo: pricingSeed } = usePricing();
  const [pricingInfo, setPricingInfo] = React.useState(pricingSeed);
  const pairDefaultAppliedRef = useRef(false);

  useEffect(() => {
    if (pricingSeed) setPricingInfo((prev) => prev || pricingSeed);
  }, [pricingSeed]);

  const formatFileSize = useCallback((bytes) => {
    const size = Number(bytes);
    if (!Number.isFinite(size) || size <= 0) return "-";
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`;
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }, []);

  const loadPricing = useCallback(async () => {
    try {
      const info = await fetchConverterPricingInfo();
      setPricingInfo(info);
    } catch {
      // Keep the server seed so the real price stays on screen.
    }
  }, []);

  useEffect(() => {
    loadPricing();
  }, [loadPricing]);

  const isFreeConversion = isConverterConversionFree({
    pricingInfo,
    isSampleFile,
    inputFileSizeBytes: file?.size,
  });
  const shortNote = getConverterFreePlanShortNote(
    pricingInfo,
    getSinglePriceLabelFromInfo(pricingInfo) || "",
  );
  const cadFormatOptions = useMemo(
    () => [
      { value: "step", label: ".step" },
      { value: "brep", label: ".brep" },
      { value: "iges", label: ".iges" },
      { value: "obj", label: ".obj" },
      { value: "ply", label: ".ply" },
      { value: "stl", label: ".stl" },
      { value: "off", label: ".off" },
      { value: "3dm", label: ".3dm" },
      { value: "3mf", label: ".3mf" },
    ],
    []
  );

  const drawingFormatOptions = useMemo(
    () => [
      { value: "dxf", label: ".dxf" },
      { value: "dwg", label: ".dwg" },
    ],
    []
  );

  const formatOptions = useMemo(
    () => [...cadFormatOptions, ...drawingFormatOptions],
    [cadFormatOptions, drawingFormatOptions]
  );

  const selectedKey = normalizeFormatKey(selectedFileFormate);
  const pairTarget = normalizeFormatKey(Array.isArray(to) ? to[0] : to);
  const pairSource = normalizeFormatKey(from);
  const isDrawingPair =
    pairSource === "dxf" ||
    pairSource === "dwg" ||
    pairTarget === "dxf" ||
    pairTarget === "dwg";

  // Individual pair pages: default output to the URL target (e.g. BREP on step-to-brep).
  useEffect(() => {
    if (!pairTarget) {
      pairDefaultAppliedRef.current = false;
      return;
    }
    if (pairDefaultAppliedRef.current) return;
    setSelectedFileFormate(pairTarget);
    pairDefaultAppliedRef.current = true;
  }, [pairTarget, setSelectedFileFormate]);

  // Hub converter: keep output empty until a file is detected, then pick a compatible format.
  useEffect(() => {
    if (designVariant !== "converterHero" || pairTarget) return;

    if (!file) return;
    const fileExt = normalizeFormatKey(
      file.name.slice(file.name.lastIndexOf(".") + 1)
    );

    if (fileExt === "dxf" || fileExt === "dwg") {
      const requiredTarget = fileExt === "dxf" ? "dwg" : "dxf";
      if (selectedKey !== requiredTarget) setSelectedFileFormate(requiredTarget);
      return;
    }

    // DXF/DWG are not valid targets for 3D CAD conversions.
    if (selectedKey === "dxf" || selectedKey === "dwg") {
      setSelectedFileFormate(fileExt === "stl" ? "step" : "stl");
      return;
    }

    if (!selectedKey || selectedKey === fileExt) {
      setSelectedFileFormate(fileExt === "stl" ? "step" : "stl");
    }
  }, [designVariant, file, selectedKey, setSelectedFileFormate, pairTarget]);

  const getFilteredOptions = useCallback(() => {
    // DXF ↔ DWG only: no other formats can convert to/from these 2D drawings.
    if (isDrawingPair) {
      const source = pairSource || (file
        ? normalizeFormatKey(file.name.slice(file.name.lastIndexOf(".") + 1))
        : "");
      const requiredTarget =
        pairTarget ||
        (source === "dxf" ? "dwg" : source === "dwg" ? "dxf" : "");
      if (requiredTarget) {
        return drawingFormatOptions.filter((option) => option.value === requiredTarget);
      }
      return drawingFormatOptions;
    }

    if (!file) return cadFormatOptions;

    const fileExt = normalizeFormatKey(
      file.name.slice(file.name.lastIndexOf(".") + 1)
    );

    // Uploaded DXF/DWG on the general converter: only the complementary drawing format.
    if (fileExt === "dxf" || fileExt === "dwg") {
      return drawingFormatOptions.filter((option) => option.value !== fileExt);
    }

    return cadFormatOptions.filter((option) => {
      if (fileExt === "step" || fileExt === "stp") {
        return option.value !== "step";
      }
      if (fileExt === "iges" || fileExt === "igs") {
        return option.value !== "iges";
      }
      if (fileExt === "brep" || fileExt === "brp") {
        return option.value !== "brep";
      }
      return option.value !== fileExt;
    });
  }, [file, cadFormatOptions, drawingFormatOptions, isDrawingPair, pairSource, pairTarget]);

  const handleNativeChange = (event) => {
    const v = normalizeFormatKey(event.target.value);
    setSelectedFileFormate(v);
    setDisableSelect(false);
  };

  const filteredOptions = useMemo(() => getFilteredOptions(), [getFilteredOptions]);

  const selectedOption =
    selectedKey && formatOptions.find((o) => o.value === selectedKey);
  const optionsForSelect = useMemo(() => {
    if (!selectedOption) return filteredOptions;
    if (filteredOptions.some((o) => o.value === selectedOption.value)) {
      return filteredOptions;
    }
    // Never inject DXF/DWG into 3D target lists (those pairs are drawing-only).
    if (
      !isDrawingPair &&
      (selectedOption.value === "dxf" || selectedOption.value === "dwg")
    ) {
      return filteredOptions;
    }
    return [selectedOption, ...filteredOptions];
  }, [filteredOptions, selectedOption, isDrawingPair]);

  const selectValueAttr =
    selectedKey && optionsForSelect.some((o) => o.value === selectedKey)
      ? selectedKey
      : "";

  const displayLabel = useMemo(() => {
    if (!selectedKey) return CONVERTER_HUB_PAGE.outputPlaceholder;
    return (
      formatOptions.find((o) => o.value === selectedKey)?.label ?? `.${selectedKey}`
    );
  }, [selectedKey, formatOptions]);

  const handleConvert = () => {
    const outputKey = selectValueAttr || pairTarget;
    if (!outputKey) {
      console.error("No format selected for conversion");
      return;
    }
    if (outputKey !== selectedKey) {
      setSelectedFileFormate(outputKey);
    }
    setDisableSelect(true);
    if (s3Url) {
      handleFileConvert("", s3Url);
    } else {
      handleFileConvert(file);
    }
  };

  const fileExt = file?.name?.slice(file.name.lastIndexOf(".") + 1).toLowerCase();
  const isDxfOrDwg = fileExt === "dxf" || fileExt === "dwg";
  const isSelectDisabled =
    uploadingMessage || disableSelect || (isDxfOrDwg && filteredOptions.length === 1);
  const isConvertButtonDisabled = uploadingMessage || disableSelect;
  const isConvertButtonVisible = !!selectedKey;
  const showSourceUnits =
    typeof setSourceUnits === "function" &&
    needsSourceUnits(fileExt || pairSource, selectValueAttr || pairTarget);
  const sourceUnitsSelect = (className) => (
    <select
      className={className}
      value={sourceUnits}
      onChange={(event) => setSourceUnits(event.target.value)}
      disabled={Boolean(uploadingMessage) || disableSelect}
      aria-label="Units the mesh was modelled in"
    >
      {SOURCE_UNIT_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  if (designVariant === "converterHero" || designVariant === "stepToStlHero" || designVariant === "step3dmHero") {
    const dedicatedPair = Boolean(pairSource && pairTarget);
    const inputFormatLabel = fileExt
      ? formatFieldLabel(fileExt) || normalizeFormatKey(fileExt).toUpperCase()
      : dedicatedPair
        ? formatFieldLabel(pairSource)
        : "Auto-detect";
    const lockedOutputLabel = dedicatedPair ? formatFieldLabel(pairTarget) : "";
    const outputFormatLabel = dedicatedPair
      ? pairTarget.toUpperCase()
      : displayLabel.replace(".", "").toUpperCase();
    const fromUpper = (pairSource || "").toUpperCase();
    const toUpper = (pairTarget || outputFormatLabel || "").toUpperCase();
    const hubOutputKey = selectValueAttr || pairTarget;
    const hubInputUpper = fileExt
      ? (normalizeFormatKey(fileExt) || fileExt).toUpperCase()
      : "Auto-detect";
    const uniquePairPage = getUniquePairPage(
      pairSource && pairTarget ? `${pairSource}-to-${pairTarget}` : ""
    );
    const convertLabel = dedicatedPair
      ? uniquePairPage?.convertCta || `Convert ${fromUpper} to ${toUpper}`
      : hubOutputKey
        ? `Convert ${hubInputUpper} to ${outputFormatLabel}`
        : CONVERTER_HUB_PAGE.convertBeforeSelection;
    const modernButtonDisabled =
      !file || !(selectValueAttr || pairTarget) || Boolean(uploadingMessage) || disableSelect;

    if (designVariant === "step3dmHero") {
      const busy = Boolean(uploadingMessage) || disableSelect;
      const article = ["STL", "OBJ", "OFF", "IGES"].includes(fromUpper) ? "an" : "a";
      return (
        <>
          {showSourceUnits ? (
            <div className={pairStyles.unitsRow}>
              <label htmlFor="mesh-source-units">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 14l4-4" /><path d="M3.3 19a10 10 0 1117.4 0" /></svg>
                Model units
              </label>
              <select
                id="mesh-source-units"
                className={pairStyles.unitsSelect}
                value={sourceUnits}
                onChange={(event) => setSourceUnits(event.target.value)}
                disabled={busy}
              >
                {SOURCE_UNIT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <small>STL has no units. Most printable models are millimetres.</small>
            </div>
          ) : null}
          <button
            type="button"
            className={homeStyles.go}
            onClick={() => {
              if (!file) {
                document.querySelector("#cad-file-converter input[type='file']")?.click();
                return;
              }
              handleConvert();
            }}
            disabled={busy}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            {file ? convertLabel : `Choose ${article} ${fromUpper || "STEP"} file`}
          </button>
          <p className={`${homeStyles.fine} ${pairStyles.fineLeft}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg>
            <span>
              <strong>{shortNote.lead}</strong>
              {shortNote.rest ? ` ${shortNote.rest}` : ""} Prices include tax.
            </span>
          </p>
        </>
      );
    }

    if (designVariant === "stepToStlHero") {
      const packs = getConverterPacksFromInfo(pricingInfo);
      const cheapestPack = packs.reduce((best, pack) => {
        const credits = Math.max(1, Number(pack.credits) || 1);
        const amount = Number(pack.price_with_gst) / credits;
        if (!Number.isFinite(amount)) return best;
        if (!best || amount < best.amount) {
          return { amount, label: String(pack.per_credit_label || "").replace(/\s*each$/i, "") };
        }
        return best;
      }, null);
      const packPrice = cheapestPack?.label || "";

      return (
        <div className={heroStyles.converterControls}>
          <button
            type="button"
            className={heroStyles.converterActionButton}
            onClick={() => {
              if (!file) {
                document.querySelector("#cad-file-converter input[type='file']")?.click();
                return;
              }
              handleConvert();
            }}
            disabled={Boolean(uploadingMessage) || disableSelect}
            aria-label={convertLabel}
          >
            {convertLabel}
          </button>

          <div className={heroStyles.converterPricingStatus}>
            {file ? (
              <ConverterPricingBanner
                isFree={isFreeConversion}
                pricing={pricingInfo?.pricing}
                pricingInfo={pricingInfo}
                isSampleFile={isSampleFile}
                variant="converterHero"
              />
            ) : (
              <p className={heroStyles.stepPricingNote}>
                <strong>{shortNote.lead}</strong> {shortNote.rest}{" "}
                {packPrice ? <>Packs from {packPrice} per file. </> : <>Credit packs available. </>}
                <Link href="#converter-pricing-heading">See pricing</Link>
              </p>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className={heroStyles.converterControls}>
        <div className={heroStyles.converterFormatRow}>
          <label className={heroStyles.converterFormatField}>
            <span>Input format</span>
            <div className={heroStyles.converterInputFormat}>
              <strong>{inputFormatLabel}</strong>
              {file?.name ? (
                <small>{textLettersLimit(file.name, 28)}</small>
              ) : pairSource ? (
                <small>{`${pairSource.toUpperCase()} file`}</small>
              ) : null}
            </div>
          </label>

          <span className={heroStyles.converterSwapButton} aria-hidden>
            <ArrowLeftRight size={17} strokeWidth={2} />
          </span>

          <label className={heroStyles.converterFormatField}>
            <span>Output format</span>
            {dedicatedPair ? (
              <div className={heroStyles.converterInputFormat}>
                <strong>{lockedOutputLabel}</strong>
                <small>Preselected for this page</small>
              </div>
            ) : (
              <select
                className={heroStyles.converterOutputSelect}
                value={selectValueAttr}
                onChange={handleNativeChange}
                disabled={isSelectDisabled}
                aria-label={`Output file format. ${displayLabel}`}
              >
                <option value="">{CONVERTER_HUB_PAGE.outputPlaceholder}</option>
                {optionsForSelect.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label.replace(".", "").toUpperCase()}
                  </option>
                ))}
              </select>
            )}
          </label>
        </div>

        {showSourceUnits ? (
          <label className={heroStyles.converterFormatField}>
            <span>Source units</span>
            {sourceUnitsSelect(heroStyles.converterOutputSelect)}
          </label>
        ) : null}

        <button
          type="button"
          className={heroStyles.converterActionButton}
          onClick={handleConvert}
          disabled={modernButtonDisabled}
          aria-label={convertLabel}
        >
          {convertLabel}
        </button>

        <div className={heroStyles.converterPricingStatus}>
          {file ? (
            <ConverterPricingBanner
              isFree={isFreeConversion}
              pricing={pricingInfo?.pricing}
              pricingInfo={pricingInfo}
              isSampleFile={isSampleFile}
              variant="converterHero"
            />
          ) : (
            <p>
              <Info size={16} aria-hidden />
              <span>
                <strong>{shortNote.lead}</strong> {shortNote.rest}
              </span>
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cadStyles["cad-conversion-upload-wrap"]}>
      <ConverterPricingBanner
        isFree={isFreeConversion}
        pricing={pricingInfo?.pricing}
        pricingInfo={pricingInfo}
        isSampleFile={isSampleFile}
      />
      <div className={`${cadStyles["cad-conversion-table"]} ${cadStyles["cad-conversion-table--dark"]}`}>
        <table>
          <thead>
            <tr>
              <th>File name</th>
              <th>Format</th>
              <th>Input size</th>
              <th>Convert to</th>
              <th>Pricing</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td data-label="File name">{textLettersLimit(file?.name, 35)}</td>
              <td data-label="Format">
                {file?.name?.slice(file.name.lastIndexOf(".")).toLowerCase()}
              </td>
              <td data-label="Input size">{formatFileSize(file?.size)}</td>
              <td data-label="Convert to">
                <div
                  className={`${cadStyles["cad-conversion-format-slot"]} ${
                    isSelectDisabled ? cadStyles["cad-conversion-format-slotDisabled"] : ""
                  }`}
                >
                  <select
                    key={file?.name ? `fmt-${file.name}` : "fmt"}
                    className={cadStyles["cad-conversion-format-select"]}
                    value={selectValueAttr}
                    onChange={handleNativeChange}
                    disabled={isSelectDisabled}
                    aria-label={`Output file format. ${displayLabel}`}
                  >
                    <option value="">Select format…</option>
                    {optionsForSelect.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <div className={cadStyles["cad-conversion-format-label"]}>{displayLabel}</div>
                </div>
                {showSourceUnits ? (
                  <label className={cadStyles["cad-conversion-units"]}>
                    <span>Source units</span>
                    {sourceUnitsSelect(undefined)}
                  </label>
                ) : null}
              </td>
              <td data-label="Pricing">
                <ConverterPricingBadge
                  isFree={isFreeConversion}
                  pricing={pricingInfo?.pricing}
                  variant="dark"
                />
              </td>
              <td data-label="Status">
                {uploadingMessage || "Ready"}
              </td>
              <td data-label="Action">
                {isConvertButtonVisible && !uploadingMessage && (
                  <button
                    type="button"
                    className={cadStyles["cad-conversion-button"]}
                    onClick={handleConvert}
                    disabled={isConvertButtonDisabled}
                  >
                    Convert
                  </button>
                )}

                {uploadingMessage === "COMPLETED" && (
                  <Link
                    href="/dashboard?cad_type=CAD_CONVERTER"
                    className={cadStyles["cad-conversion-button"]}
                  >
                    Download from dashboard
                  </Link>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CadDropDown;
