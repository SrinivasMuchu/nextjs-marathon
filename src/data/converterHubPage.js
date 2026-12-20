import { getConverterFreePlanBadge, getConverterFreePlanSummary } from '@/lib/converterPricing'

// Offer text (free count, size limit) is an admin setting: never hard-code it below.
// Use getConverterHubBadges / getConverterHubFaqs with server pricing-info instead.
export const CONVERTER_HUB_PAGE = {
  meta: {
    // Written for the default plan; the page rewrites it via applyConverterFreePlanText.
    title: 'Online CAD File Converter – First 2 Files Free | Marathon OS',
    description:
      'Convert CAD and 3D files online between STEP, STL, 3MF, IGES, OBJ, PLY, BREP, 3DM, DWG and DXF. Secure browser-based conversion with 300 MB uploads and auto-delete in 7 days.',
  },
  h1: 'Online 3D CAD file converter',
  // badges[0] (the free-plan offer) is filled in by getConverterHubBadges.
  badges: [null, '11 supported formats', 'No software installation'],
  intro:
    'Convert CAD solids, surface models, polygon meshes and 2D drawings between 11 common engineering formats. Choose the file you have and the format required by your CAD, CAM, 3D-printing, visualization or supplier workflow.',
  expectationNote:
    'Format conversion preserves compatible data. It does not recreate proprietary feature history or information that the destination format cannot store.',
  trust: ['Encrypted uploads', 'Up to 300 MB', 'Automatically deleted within 7 days'],
  uploadHeading: 'Upload your CAD, mesh or drawing file',
  uploadHelper: 'Upload a supported file. Marathon OS will detect its format, then show only compatible output options.',
  dropzoneHead: 'Drag and drop your file here',
  samplePrompt: 'No file available? Choose a sample that matches the workflow you want to test.',
  outputPlaceholder: 'Choose a compatible format',
  convertBeforeSelection: 'Choose an output format',
  sampleUseCases: {
    step: 'CAD exchange',
    stl: '3D printing',
    ply: 'scan data',
    iges: 'legacy CAD exchange',
    obj: 'polygon mesh',
  },
  popularEyebrow: 'Most-used CAD workflows',
  popularHeading: 'Start with the exact conversion you need',
  popularIntro: 'Go directly to a dedicated route with the input and output already selected.',
  popular: [
    { from: 'STEP', to: 'STL', href: '/tools/convert-step-to-stl', description: 'Create a triangle mesh for slicing, prototyping and 3D printing.' },
    { from: 'STL', to: 'STEP', href: '/tools/convert-stl-to-step', description: 'Move a triangle mesh into a STEP-compatible CAD exchange workflow without promising recovered feature history.' },
    { from: 'IGES', to: 'STEP', href: '/tools/convert-iges-to-step', description: 'Move legacy surfaces and wireframes into a modern CAD exchange container.' },
    { from: 'STEP', to: 'IGES', href: '/tools/convert-step-to-iges', description: 'Prepare STEP geometry for a supplier or legacy system that requires IGES.' },
    { from: 'OBJ', to: 'STL', href: '/tools/convert-obj-to-stl', description: 'Create a standard mesh for slicing and 3D-printing workflows.' },
    { from: 'OBJ', to: 'STEP', href: '/tools/convert-obj-to-step', description: 'Create a STEP-compatible representation from polygon geometry for CAD import and inspection.' },
    { from: '3DM', to: 'STEP', href: '/tools/convert-3dm-to-step', description: 'Move Rhino geometry into a STEP-based CAD or manufacturing handoff.' },
    { from: 'STEP', to: '3DM', href: '/tools/convert-step-to-3dm', description: 'Convert STEP geometry to a Rhino 3DM mesh (not NURBS).' },
    { from: 'DXF', to: 'DWG', href: '/tools/convert-dxf-to-dwg', description: 'Move exchange drawings into a DWG-compatible editing workflow.' },
    { from: 'DWG', to: 'DXF', href: '/tools/convert-dwg-to-dxf', description: 'Create an exchange drawing for applications that accept DXF.' },
  ],
  formatsEyebrow: 'Supported formats',
  formatsHeading: 'CAD, mesh and drawing formats in one converter',
  formatsIntro: 'Select a destination according to the geometry and information the next application can use.',
  formats: [
    { label: 'STEP / STP', filter: 'STEP', description: 'Neutral CAD exchange for boundary-representation geometry, surfaces, solids, assemblies and product structure.', extensions: '.step, .stp', cta: 'View STEP converters' },
    { label: 'IGES / IGS', filter: 'IGES', description: 'Legacy CAD exchange for curves, wireframes and surface geometry.', extensions: '.iges, .igs', cta: 'View IGES converters' },
    { label: 'STL', filter: 'STL', description: 'Triangle-mesh format used for slicing and 3D printing. Standard STL does not define units, materials or feature history.', extensions: '.stl', cta: 'View STL converters' },
    { label: '3MF', filter: '3MF', description: '3D-printing format read by PrusaSlicer, Bambu Studio, OrcaSlicer and Cura. Stores units, multiple named objects and colours in one file.', extensions: '.3mf', cta: 'View 3MF converters' },
    { label: 'OBJ', filter: 'OBJ', description: 'Polygon-mesh format that can reference materials and textures through separate files.', extensions: '.obj', cta: 'View OBJ converters' },
    { label: 'PLY', filter: 'PLY', description: 'Polygon and scan-data format that can store vertex, face and color attributes.', extensions: '.ply', cta: 'View PLY converters' },
    { label: 'OFF', filter: 'OFF', description: 'Compact polygon-geometry format commonly used in research and geometry-processing workflows.', extensions: '.off', cta: 'View OFF converters' },
    { label: 'BREP', filter: 'BREP', description: 'Boundary-representation geometry describing faces, edges and vertices.', extensions: '.brep, .brp', cta: 'View BREP converters' },
    { label: '3DM', filter: '3DM', description: 'Rhino and OpenNURBS format that can contain NURBS curves, surfaces, solids, meshes and object data.', extensions: '.3dm', cta: 'View 3DM converters' },
    { label: 'DWG', filter: 'DWG', description: 'CAD drawing format used for native drawing entities, layers, blocks and annotations.', extensions: '.dwg', cta: 'View DWG converters' },
    { label: 'DXF', filter: 'DXF', description: 'Drawing-exchange format used to move supported CAD entities between drafting applications.', extensions: '.dxf', cta: 'View DXF converters' },
  ],
  workflowEyebrow: 'How it works',
  workflowHeading: 'Convert CAD files online in three steps',
  workflowIntro: 'No desktop installation or plugin is required to start a conversion.',
  workflowSteps: [
    ['Upload the source file', 'Drag and drop a supported CAD, mesh or drawing file up to 300 MB.'],
    ['Choose a compatible output', 'Select the format required by the next application. Marathon OS should show only conversion routes supported for the detected input.'],
    ['Convert, download and inspect', 'Download the converted file, then verify geometry, units, structure and compatibility in the application used for the next step.'],
  ],
  workflowCta: 'Start a conversion',
  qualityEyebrow: 'Read before converting',
  qualityHeading: 'What different conversion types can change',
  qualityIntro: 'A file extension is also a data model. When formats represent geometry differently, some information must be translated, approximated or omitted.',
  qualityNotes: [
    { title: 'CAD solids and surfaces to mesh', description: 'STEP, IGES, BREP or 3DM geometry is tessellated into triangles or polygons. Parametric features, exact analytic surfaces, assemblies and product metadata may be lost.', cta: 'View CAD-to-mesh routes', filter: 'STEP' },
    { title: 'Mesh to CAD exchange', description: 'STL, 3MF, OBJ, PLY or OFF geometry may become faceted surfaces, a sewn shell or a solid where the mesh is valid. Conversion does not recreate sketches, constraints or native feature history.', cta: 'View mesh-to-CAD routes', filter: 'STL' },
    { title: 'CAD exchange to CAD exchange', description: 'Compatible surfaces, solids and topology can be translated, but proprietary features, application metadata, materials and assembly relationships may change.', cta: 'View CAD exchange routes', filter: 'IGES' },
    { title: 'DWG and DXF drawing exchange', description: 'Layers and common entities may transfer, while fonts, external references, proxy objects, dimensions and application-specific data may require review.', cta: 'View drawing routes', filter: 'DWG' },
    { title: 'If the output looks wrong', description: 'First verify that the source opens correctly and matches the expected units. Repair invalid geometry before retrying. Do not automatically convert through STEP unless the documented route is known to improve that specific case.', cta: 'Open CAD viewer', href: '/tools/3d-cad-viewer' },
  ],
  useEyebrow: 'When to use it',
  useHeading: 'Built for common engineering handoffs',
  useIntro: 'Choose a direct conversion when the geometry is usable and the next tool simply requires another supported format.',
  useCases: [
    { title: '3D printing', description: 'Convert compatible CAD geometry to STL, 3MF or another supported mesh for slicing and prototyping.' },
    { title: 'Supplier handoff', description: 'Provide a neutral file format that a manufacturer, vendor or client can open.' },
    { title: 'CAD inspection', description: 'Create a format that can be opened in a browser viewer or the receiving CAD application for review.' },
    { title: 'Rhino and visualization', description: 'Move compatible geometry between 3DM, STEP, OBJ and other supported workflows.' },
    { title: 'Legacy migration', description: 'Translate IGES or DXF data for a newer exchange or editing workflow.' },
    { title: 'Mesh-to-CAD handoff', description: 'Package mesh geometry for CAD import or inspection when a clean parametric reconstruction is not required.' },
  ],
  directoryEyebrow: 'All conversion routes',
  directoryHeading: 'Find the exact input and output pair',
  directoryIntro: 'Choose the format you have, then open the dedicated converter for the result you need. Every dedicated page should arrive with both formats already selected.',
  directoryFilters: ['All', 'STEP', 'IGES', 'STL', '3MF', 'OBJ', 'PLY', 'OFF', 'BREP', '3DM', 'DWG', 'DXF'],
  directoryEmptyTitle: 'No matching conversion found',
  directoryEmptyBody: 'Check the source and destination formats, or use the main converter to see compatible outputs for your file.',
  directoryEmptyCta: 'Use the main converter',
  resourcesHeading: 'Continue the workflow after conversion',
  resourcesIntro: 'Inspect the result, find a starting model, open a technical drawing or request specialist help when conversion is not enough.',
  resources: [
    { title: 'Open a CAD file', description: 'Inspect geometry, scale and orientation before or after conversion.', href: '/tools/3d-cad-viewer', cta: 'Open CAD viewer' },
    { title: 'Browse CAD models', description: 'Find an existing engineering model that may shorten the design process.', href: '/library', cta: 'Browse 3D models' },
    { title: 'Browse technical drawings', description: 'Review available 2D drawing resources for quoting, documentation and manufacturing.', href: '/library/2d-technical-drawings', cta: 'Browse 2D drawings' },
    { title: 'Create 2D drawings from STEP', description: 'Turn a supported STEP or STP model into a multi-view drawing set when a format conversion is not enough.', href: '/tools/convert-step-to-2d-drawing', cta: 'Create 2D drawings' },
    { title: 'Hire a CAD designer', description: 'Request repair, remodeling, tolerances or a production-ready native file.', href: '/cad-services', cta: 'Get CAD design support' },
  ],
  faqHeading: 'Frequently asked questions about CAD file conversion',
  faqIntro: 'Answers about supported formats, conversion quality, pricing, file limits and privacy.',
  faqs: [
    {
      question: 'What can I convert with the Marathon OS CAD converter?',
      answer: 'Marathon OS supports direct routes between selected STEP, STP, IGES, IGS, STL, 3MF, OBJ, PLY, OFF, BREP, 3DM, DWG and DXF files. Available outputs depend on the detected input format.',
    },
    {
      question: 'Is the online CAD converter free?',
      // Filled in by getConverterHubFaqs from the admin free plan.
      pricing: true,
    },
    {
      question: 'What is the maximum file size?',
      answer: 'You can upload a supported file up to 300 MB. Processing time and output size depend on the source format, geometry and model complexity.',
    },
    {
      question: 'Will conversion preserve every CAD feature?',
      answer: 'No. Compatible geometry can transfer, but native feature history, proprietary metadata, materials, textures, assemblies, fonts or drawing objects may change or be omitted when the destination format cannot represent them.',
    },
    {
      question: 'Can a mesh be converted into a parametric CAD model?',
      answer: 'A mesh can be placed into a STEP, IGES or BREP-compatible representation, but automatic format conversion does not reconstruct the original sketches, constraints or feature tree. A native rebuild is required when those features matter.',
    },
    {
      question: 'Do I need CAD software to convert a file?',
      answer: 'No desktop CAD software is required to upload and convert a supported file. You should still open the result in the target application or viewer to verify it before production use.',
    },
    {
      question: 'How are uploaded files handled?',
      answer: 'Files are transferred securely, processed privately, excluded from the public CAD library and automatically deleted within 7 days. You retain ownership of the uploaded design.',
    },
    {
      question: 'What should I do if the converted file is incorrect?',
      answer: 'Confirm the source file opens correctly, verify its unit and repair invalid geometry. If the task requires new features, tolerances or a clean native model, use a CAD design service rather than repeatedly changing formats.',
    },
  ],
  designerTitle: 'When conversion is not enough',
  designerBody:
    'Use the converter when the geometry is correct and only the file format needs to change. Work with a vetted CAD designer when the model is damaged, incomplete, missing tolerances or needs a production-ready native rebuild.',
  designerSecondary: 'Start a conversion',
  designHubHeading: 'Find an existing model before starting from scratch',
  designHubIntro: 'Search the Marathon OS library for a usable starting point. Review dimensions, licensing and production suitability before using a downloaded file.',
}

export function getConverterHubBadges(pricingInfo) {
  return [getConverterFreePlanBadge(pricingInfo), ...CONVERTER_HUB_PAGE.badges.slice(1)]
}

export function getConverterHubFaqs(pricingInfo) {
  return CONVERTER_HUB_PAGE.faqs.map(({ pricing, ...faq }) =>
    pricing ? { ...faq, answer: getConverterFreePlanSummary(pricingInfo) } : faq,
  )
}

export const CONVERTER_FILTER_EVENT = 'marathon-converter-filter'
