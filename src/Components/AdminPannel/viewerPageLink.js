export function adminViewerPageHref(row) {
  const id = row?._id || row?.file_id;
  if (!id) return "";
  const format = String(row.input_format || "").toLowerCase().replace(/^\./, "");
  const name = String(row.file_name || "").toLowerCase();
  const drawing = row.viewer_mode === "drawing"
    || format === "dxf"
    || format === "dwg"
    || name.endsWith(".dxf")
    || name.endsWith(".dwg");
  const query = drawing ? "view=drawing" : `glb=${Boolean(row.glb_url)}`;
  return `/tools/cad-renderer?fileId=${encodeURIComponent(id)}&${query}`;
}
