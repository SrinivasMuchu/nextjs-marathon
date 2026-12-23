import React from "react";
import { DESIGN_GLB_PREFIX_URL } from "@/config";
import { SITE_URL, buildImageObjectSchemas } from "@/lib/seo/schema";

function ProductStructuredData({
  designData,
  design,
  type,
  cadReport,
}) {
  // Extract data from designData.response
  const productName = designData?.page_title || "CAD Design";
  const description = designData?.page_description || "3D CAD design file available for download";
  const mpn = designData?._id || "";
  // Designs are uploaded by creators; name them rather than claiming Marathon made it.
  const creatorName = String(designData?.fullname || designData?.username || "").trim();
  const isPaid = Number(designData?.price) > 0;
  const isDownloadable = designData?.is_downloadable !== false;
  
  // Generate image URLs from the carousel views
  const imageUrls = [
    `${DESIGN_GLB_PREFIX_URL}${designData._id}/sprite_0_0.webp`,
    `${DESIGN_GLB_PREFIX_URL}${designData._id}/sprite_0_90.webp`,
    `${DESIGN_GLB_PREFIX_URL}${designData._id}/sprite_0_270.webp`,
    `${DESIGN_GLB_PREFIX_URL}${designData._id}/sprite_90_0.webp`,
    `${DESIGN_GLB_PREFIX_URL}${designData._id}/sprite_270_0.webp`,
    `${DESIGN_GLB_PREFIX_URL}${designData._id}/sprite_60_30.webp`
  ];

  // One indexable URL per design: industry design pages are canonicalised to /library/<route>.
  // The file itself has no public URL (download needs sign-in), so offers point at the page.
  const pageUrl = type
    ? `${SITE_URL}/library/${design?.industry_design || design}`
    : `${SITE_URL}/library/${design.design}`;

  const imageObjects = buildImageObjectSchemas(imageUrls, productName).map((img, index) => ({
    ...img,
    '@id': index === 0 ? '#primary-image' : `#image-${index + 1}`,
  }));

  // Extract dimensions from CAD report (similar to AboutCad.js)
  const safeGet = (obj, path, defaultVal = '') => {
    return path.reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : defaultVal), obj)
  };

  // Get bounding box dimensions
  const width = cadReport?.bounding_box?.width;
  const height = cadReport?.bounding_box?.height;
  const depth = cadReport?.bounding_box?.depth;
  
  // Format dimensions string
  const dimensions = width != null && height != null && depth != null 
    ? `${width.toFixed(2)} × ${height.toFixed(2)} × ${depth.toFixed(2)} mm`
    : "Variable";

  // Get volume information
  const totalVolume = cadReport?.volumes?.total;
  const volume = totalVolume != null ? `${totalVolume.toFixed(2)} mm³` : "Variable";

  // Get file information
  const rawFileType =
    safeGet(cadReport, ['file_info', 'file_type']) ||
    designData.file_type ||
    'step';
  const normalizedFileType = rawFileType.toString().toLowerCase().replace(/^\./, '');
  const units = safeGet(cadReport, ['file_info', 'units']) || 'mm';
  const fileName = safeGet(cadReport, ['file_info', 'file_name']) || designData.page_title;

  // Get geometry information
  const faces = safeGet(cadReport, ['geometry', 'faces']);
  const edges = safeGet(cadReport, ['geometry', 'edges']);
  const vertices = safeGet(cadReport, ['geometry', 'vertices']);
  const solids = safeGet(cadReport, ['geometry', 'solids']);

  // Build additional properties array
  const additionalProperties = [
    {
      "@type": "PropertyValue",
      "name": "Bounding Box (mm)",
      "value": dimensions
    },
    {
      "@type": "PropertyValue", 
      "name": "Volume (mm³)",
      "value": volume
    }
  ];

  // Add geometry properties if available
  if (faces) {
    additionalProperties.push({
      "@type": "PropertyValue",
      "name": "Faces",
      "value": faces.toString()
    });
  }
  if (edges) {
    additionalProperties.push({
      "@type": "PropertyValue", 
      "name": "Edges",
      "value": edges.toString()
    });
  }
  if (vertices) {
    additionalProperties.push({
      "@type": "PropertyValue",
      "name": "Vertices", 
      "value": vertices.toString()
    });
  }
  if (solids) {
    additionalProperties.push({
      "@type": "PropertyValue",
      "name": "Solids",
      "value": solids.toString()
    });
  }

  // Add file type and units
  additionalProperties.push({
    "@type": "PropertyValue",
    "name": "File Type",
    "value": normalizedFileType.toUpperCase()
  });

  if (units) {
    additionalProperties.push({
      "@type": "PropertyValue",
      "name": "Units",
      "value": units
    });
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "additionalType": "https://schema.org/3DModel",
        "@id": "#product",
        "name": productName,
        "description": description,
        "image": imageUrls,
        "primaryImageOfPage": { "@id": "#primary-image" },
        "mpn": mpn,
        ...(creatorName && { "brand": { "@type": "Brand", "name": creatorName } }),
        "additionalProperty": additionalProperties,
        "subjectOf": { "@id": "#cadModel" },
        // No Offer when the file can't be downloaded (a price-less Offer is invalid).
        ...(isDownloadable && {
          "offers": {
            "@type": "Offer",
            "price": isPaid ? Number(designData.price).toFixed(2) : "0.00",
            "priceCurrency": designData?.currency || "USD",
            "availability": "https://schema.org/InStock",
            "url": pageUrl
          }
        })
      },
      {
        "@type": "3DModel",
        "@id": "#cadModel",
        "name": `${productName} – ${normalizedFileType.toUpperCase()} file`,
        "thumbnailUrl": imageUrls[0],
        "encodingFormat": `model/${normalizedFileType}`,
        "additionalProperty": additionalProperties,
        // Use is governed by the site Terms (non-transferable licence, no redistribution).
        "license": `${SITE_URL}/terms-and-conditions`,
        ...(creatorName && { "creator": { "@type": "Person", "name": creatorName } })
      },
      {
        "@type": "WebPage",
        "@id": pageUrl,
        "url": pageUrl,
        "name": isDownloadable && !isPaid
          ? `${productName} – free ${normalizedFileType.toUpperCase()} download`
          : `${productName} – ${normalizedFileType.toUpperCase()} CAD model`,
        "primaryImageOfPage": { "@id": "#primary-image" },
        "about": { "@id": "#product" }
      },
      ...imageObjects,
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData)
      }}
    />
  );
}

export default ProductStructuredData;
