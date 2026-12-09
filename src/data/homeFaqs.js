/**
 * Homepage FAQ copy for "Questions, answered".
 * Used by the visible FAQ and FAQPage JSON-LD so they cannot diverge.
 */
import {
  formatConverterPrice,
  getConverterPacksFromInfo,
  getFreeConversionsPerUser,
  getSinglePriceLabelFromInfo,
} from "@/lib/converterPricing";
import { libraryModelsClaim } from "@/data/publicStats";

function lowestPerFileLabel(info) {
  const packs = getConverterPacksFromInfo(info);
  let best = null;
  packs.forEach((pack) => {
    const credits = Number(pack.credits);
    const total = Number(pack.price_with_gst);
    if (!credits || !Number.isFinite(total) || total <= 0) return;
    const each = total / credits;
    if (best == null || each < best) best = each;
  });
  if (best == null) return "";
  return formatConverterPrice(best, info?.pricing?.currency || "USD");
}

export function freeAnswer({ freeCount, singleLabel, perFileLabel, drawingLabel }) {
  const count = freeCount || 2;
  const after = singleLabel ? `${singleLabel} or 1 credit per file` : "1 credit per file";
  const pack = perFileLabel
    ? `credit packs bring it down to ${perFileLabel} per file and credits never expire`
    : "credit packs bring the per-file price down and credits never expire";
  const drawing = drawingLabel
    ? `STEP to 2D drawing sets cost ${drawingLabel} each`
    : "STEP to 2D drawing sets are priced per set";
  return `First ${count} file${count === 1 ? "" : "s"} free, any size up to 300 MB. After that, ${after}. Prices include tax, you pay only when you click Download, ${pack}. The 3D viewers are free, and ${drawing}.`;
}

export function drawingAnswer(drawingLabel) {
  const price = drawingLabel ? `, for ${drawingLabel}` : "";
  return `Upload the model to the STEP to 2D drawing tool. You get front, top, side and isometric views, section and detail views, dimensions and a title block as PDF, DXF, SVG and PNG, plus an editable FreeCAD file where available${price}.`;
}

/**
 * @param {{ converterInfo?: object | null, drawingLabel?: string }} [opts]
 * @returns {Array<{ question: string, answer: string }>}
 */
export function buildHomeFaqItems({ converterInfo = null, drawingLabel = "" } = {}) {
  const singleLabel = converterInfo ? getSinglePriceLabelFromInfo(converterInfo) : "";
  const perFileLabel = converterInfo ? lowestPerFileLabel(converterInfo) : "";
  const freeCount = converterInfo ? getFreeConversionsPerUser(converterInfo) : 2;

  return [
    {
      question: "What is Marathon OS?",
      answer:
        `Marathon OS is an online platform for engineering CAD files. You can convert between 11 CAD, mesh and drawing formats across 74 conversion routes, open 3D files in a free browser viewer, extract a bill of materials from STEP assemblies and turn STEP models into dimensioned 2D drawings. It also has a library of ${libraryModelsClaim()} and a network of CAD designers you can hire. Marathon OS is a CAD file conversion platform at marathon-os.com, not related to the open-source mobile operating system of the same name.`,
    },
    {
      question: "Is Marathon OS free?",
      answer: freeAnswer({ freeCount, singleLabel, perFileLabel, drawingLabel }),
    },
    {
      question: "Which CAD file formats can I convert?",
      answer:
        "STEP, IGES, BREP and 3DM (CAD), STL, 3MF, OBJ, PLY and OFF (mesh), and DXF and DWG (2D drawings). Every 3D format converts to every other 3D format, and DXF and DWG convert to each other, which makes 74 conversion routes. STEP and STP, IGES and IGS, and BREP and BRP are accepted under either extension.",
    },
    {
      question: "What is the maximum file size?",
      answer:
        "You can convert files up to 300 MB on every converter. The STEP to 2D drawing tool accepts files up to 100 MB.",
    },
    {
      question: "Are my CAD files private?",
      answer:
        "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. Uploading or converting a file never transfers ownership of your design.",
    },
    {
      question: "Does converting STEP to STL lose quality?",
      answer:
        "STEP stores exact curved surfaces. STL stores flat triangles, so curves are approximated by facets, and STL has no units, colours or feature history. For 3D printing this is normal and expected. If you need the exact geometry later, keep the original STEP file.",
    },
    {
      question: "Which format should I use for 3D printing, STL or 3MF?",
      answer:
        "Both work in Cura, PrusaSlicer and Bambu Studio. STL is the most widely supported. 3MF also stores units and can hold colours and multiple parts, so it avoids scale mistakes. Use STEP to STL or STEP to 3MF if you have a CAD model, and OBJ to STL if you have a polygon model.",
    },
    {
      question: "Can I turn an STL into an editable CAD model?",
      answer:
        "STL to STEP turns a mesh into a solid that CAD programs can open, measure and cut. It stays made of flat faces, so curved surfaces remain faceted and there is no feature history. For a fully editable model with true holes and features, a CAD designer can rebuild it from the STL.",
    },
    {
      question: "What is the difference between STEP and IGES?",
      answer:
        "Both are neutral CAD exchange formats. STEP (ISO 10303) carries exact solids, assemblies, colours and units and is the modern default. IGES is older and mostly carries surfaces and curves, so solids can arrive as loose surfaces. Use IGES only when the receiving system asks for it.",
    },
    {
      question: "What is the difference between DWG and DXF?",
      answer:
        "DWG is AutoCAD's native drawing format. DXF is an open exchange version of the same kind of 2D data that far more tools can read, including laser, waterjet and CNC software. Convert DWG to DXF for cutting and CAM, and DXF to DWG to keep editing in AutoCAD.",
    },
    {
      question: "Can I open a STEP file without CAD software?",
      answer:
        "Yes. The free STEP viewer opens STEP and STP files in your web browser so you can rotate, zoom and inspect solids and assemblies without installing anything. There are free viewers for STL, IGES, OBJ, 3DM, PLY, BREP, OFF, DXF and DWG too.",
    },
    {
      question: "How do I get a bill of materials from a STEP file?",
      answer:
        "Upload a STEP or STP assembly to the STEP BOM extractor. It builds the assembly tree, counts the quantity of every part and lets you download the bill of materials as an Excel file.",
    },
    {
      question: "How do I make a 2D drawing from a STEP file?",
      answer: drawingAnswer(drawingLabel),
    },
    {
      question: "Do I need a subscription?",
      answer:
        "No. You pay per file, or buy a credit pack once. Credits never expire, 1 credit downloads any file up to 300 MB, and every purchase comes with an invoice.",
    },
  ];
}
