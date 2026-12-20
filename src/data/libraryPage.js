export const LIBRARY_DEFAULT_TITLE =
  'Engineering CAD Library | 3D CAD Models | Marathon OS';

export const LIBRARY_DEFAULT_DESCRIPTION =
  'Browse engineering-ready 3D CAD models. Preview online, download each model in its native format (STEP, IGES, STL, OBJ and more), or convert it.';

export const LIBRARY_DEFAULT_H1 = 'Engineering CAD Design Library';

export const LIBRARY_HUB_H1 = 'The CAD library that thinks in parts, not just files.';

export const LIBRARY_HUB_INTRO =
  'Browse quality-checked 3D CAD models for engineering, product design and manufacturing. Every model carries specs, standards and mating parts — preview online, download the native file or convert it to STEP, STL, IGES and more.';

export const LIBRARY_HUB_SEARCH_PLACEHOLDER =
  'Search by part, standard or spec — "M8", "NEMA 17", "608 bea..."';

export const LIBRARY_DEFAULT_INTRO =
  'Browse quality-checked 3D CAD models for engineering, product design, prototyping and manufacturing. Preview models online, download each in its native format, or convert it with our CAD converter.';

export const LIBRARY_3D_HUB_CARDS = [
  {
    id: 'solids',
    title: 'Edit & Manufacture',
    formats: 'STEP • IGES • BREP',
    description: 'Exact solids to drop into assemblies, run CAM/CNC and simulate.',
    browseLabel: 'Browse solid files',
    href: '/library/file-format/step',
    accent: 'purple',
    icon: 'cube',
    count: '3,240 solids',
  },
  {
    id: 'meshes',
    title: 'Print & Visualize',
    formats: 'STL • OBJ • PLY',
    description: 'Watertight meshes ready to slice, print and render.',
    browseLabel: 'Browse mesh files',
    href: '/library/file-format/stl',
    accent: 'teal',
    icon: 'mesh',
    count: '5,188 meshes',
  },
  {
    id: 'drawings',
    title: 'Cut & Document',
    formats: 'DXF • DWG',
    description: 'Flat profiles for laser, waterjet, router — plus shop drawings.',
    browseLabel: 'Browse 2d files',
    href: '/library/2d-technical-drawings',
    accent: 'orange',
    icon: 'drawing',
    count: '1,860 drawings',
  },
];

export const LIBRARY_FILE_FORMAT_FILTERS = [
  { value: 'STEP', label: 'STEP' },
  { value: 'STP', label: 'STP' },
  { value: 'STL', label: 'STL' },
  { value: 'PLY', label: 'PLY' },
  { value: 'OFF', label: 'OFF' },
  { value: 'IGS', label: 'IGS' },
  { value: 'IGES', label: 'IGES' },
  { value: 'BRP', label: 'BRP' },
  { value: 'BREP', label: 'BREP' },
  { value: 'OBJ', label: 'OBJ' },
  { value: 'DXF', label: 'DXF' },
  { value: 'DWG', label: 'DWG' },
];

export const LIBRARY_BROWSE_FILE_FORMATS = [
  { slug: 'step', label: 'STEP CAD models', apiValue: 'STEP' },
  { slug: 'stl', label: 'STL CAD models', apiValue: 'STL' },
  { slug: 'iges', label: 'IGES CAD models', apiValue: 'IGES' },
  { slug: 'obj', label: 'OBJ 3D models', apiValue: 'OBJ' },
  { slug: 'ply', label: 'PLY models', apiValue: 'PLY' },
  { slug: 'dwg', label: 'DWG drawings', apiValue: 'DWG' },
  { slug: 'dxf', label: 'DXF drawings', apiValue: 'DXF' },
];

export const LIBRARY_BROWSE_CATEGORIES = [
  { slug: 'automotive', label: 'Automotive CAD models' },
  { slug: 'aerospace', label: 'Aerospace CAD models' },
  { slug: 'robotics', label: 'Robotics CAD models' },
  { slug: '3d-printing', label: '3D printing CAD models' },
  { slug: 'architecture', label: 'Architecture CAD models' },
  { slug: 'industrial-design', label: 'Industrial design CAD models' },
  { slug: 'medical', label: 'Medical CAD models' },
  { slug: 'electrical', label: 'Electrical CAD models' },
];

export const LIBRARY_FILE_FORMAT_PAGES = {
  step: {
    apiValue: 'STEP',
    // Backend filter also matches the short extension (file_type is stored as either).
    apiQuery: 'STEP,STP',
    title: 'STEP CAD Models Library | Download STEP Files | Marathon OS',
    description:
      'Browse and download STEP 3D CAD models for engineering and manufacturing. Preview models online and filter by category, price and popularity on Marathon OS.',
    h1: 'STEP CAD Models',
    intro:
      'Browse quality-checked STEP CAD models for product design, mechanical engineering and manufacturing workflows. Preview online and download STEP files ready for CAD software.',
  },
  stl: {
    apiValue: 'STL',
    title: 'STL CAD Models Library | Download STL Files | Marathon OS',
    description:
      'Browse and download STL 3D models for 3D printing and mesh workflows. Preview models online and filter by category, price and popularity on Marathon OS.',
    h1: 'STL CAD Models',
    intro:
      'Browse STL mesh models for 3D printing, prototyping and visualization. Preview online and download STL files for slicers and CAD tools.',
  },
  iges: {
    apiValue: 'IGES',
    // Backend filter also matches the short extension (file_type is stored as either).
    apiQuery: 'IGES,IGS',
    title: 'IGES CAD Models Library | Download IGES Files | Marathon OS',
    description:
      'Browse and download IGES 3D CAD models for legacy CAD exchange. Preview models online and filter by category, price and popularity on Marathon OS.',
    h1: 'IGES CAD Models',
    intro:
      'Browse IGES CAD models for engineering exchange and legacy design workflows. Preview online and download IGES files for CAD review and conversion.',
  },
  obj: {
    apiValue: 'OBJ',
    title: 'OBJ 3D Models Library | Download OBJ Files | Marathon OS',
    description:
      'Browse and download OBJ 3D models for visualization and mesh workflows. Preview models online and filter by category, price and popularity on Marathon OS.',
    h1: 'OBJ 3D Models',
    intro:
      'Browse OBJ mesh models for rendering, visualization and 3D workflows. Preview online and download OBJ files for design and prototyping projects.',
  },
  ply: {
    apiValue: 'PLY',
    title: 'PLY Models Library | Download PLY Files | Marathon OS',
    description:
      'Browse and download PLY 3D models for scan data and mesh workflows. Preview models online and filter by category, price and popularity on Marathon OS.',
    h1: 'PLY Models',
    intro:
      'Browse PLY mesh models for 3D scanning, visualization and engineering review. Preview online and download PLY files for CAD and rendering tools.',
  },
  dwg: {
    apiValue: 'DWG',
    title: 'DWG Drawings Library | Download DWG CAD Files | Marathon OS',
    description:
      'Browse and download DWG CAD drawings for architecture and mechanical documentation. Preview online and filter by category, price and popularity on Marathon OS.',
    h1: 'DWG Drawings',
    intro:
      'Browse DWG drawing files for architecture, mechanical design and documentation workflows. Preview online and download DWG files for AutoCAD-compatible tools.',
  },
  dxf: {
    apiValue: 'DXF',
    title: 'DXF Drawings Library | Download DXF CAD Files | Marathon OS',
    description:
      'Browse and download DXF CAD drawings for 2D documentation and CNC workflows. Preview online and filter by category, price and popularity on Marathon OS.',
    h1: 'DXF Drawings',
    intro:
      'Browse DXF drawing files for 2D CAD, CNC and documentation workflows. Preview online and download DXF files for CAD and manufacturing tools.',
  },
};

export const LIBRARY_CATEGORY_PAGES = {
  automotive: {
    title: 'Automotive 3D CAD Models to Download | Marathon OS',
    description:
      'Browse automotive 3D CAD models for vehicle design, engineering and prototyping. Preview in 3D and download native STEP, STL or IGES files.',
    h1: 'Automotive CAD Models',
    intro:
      'Browse automotive CAD models for vehicle components, assemblies and engineering projects. Preview online and download files for design, simulation and manufacturing.',
  },
  aerospace: {
    title: 'Aerospace 3D CAD Models to Download | Marathon OS',
    description:
      'Browse aerospace 3D CAD models for aircraft and space engineering projects. Preview in 3D and download native STEP, STL or IGES files.',
    h1: 'Aerospace CAD Models',
    intro:
      'Browse aerospace CAD models for aircraft structures, components and engineering workflows. Preview online and download files for analysis and manufacturing.',
  },
  robotics: {
    title: 'Robotics 3D CAD Models to Download | Marathon OS',
    description:
      'Browse robotics 3D CAD models for mechanisms, assemblies and automation projects. Preview in 3D and download native STEP, STL or IGES files.',
    h1: 'Robotics CAD Models',
    intro:
      'Browse robotics CAD models for arms, grippers, frames and automation assemblies. Preview online and download files for prototyping and production.',
  },
  '3d-printing': {
    title: '3D Printing 3D CAD Models to Download | Marathon OS',
    description:
      'Browse 3D printing CAD models for prototypes and printable parts. Preview in 3D and download native STL or STEP files.',
    h1: '3D Printing CAD Models',
    intro:
      'Browse CAD models suited for 3D printing workflows. Preview online and download STL, STEP and mesh files for slicers and print-ready projects.',
  },
  architecture: {
    title: 'Architecture 3D CAD Models to Download | Marathon OS',
    description:
      'Browse architecture 3D CAD models for building components and design documentation. Preview online and download native DWG, DXF or STEP files.',
    h1: 'Architecture CAD Models',
    intro:
      'Browse architecture CAD models for building elements, fixtures and design documentation. Preview online and download files for BIM and CAD workflows.',
  },
  'industrial-design': {
    title: 'Industrial Design 3D CAD Models to Download | Marathon OS',
    description:
      'Browse industrial design 3D CAD models for product concepts and manufacturing-ready parts. Preview in 3D and download native STEP or STL files.',
    h1: 'Industrial Design CAD Models',
    intro:
      'Browse industrial design CAD models for consumer products, enclosures and production parts. Preview online and download files for design and manufacturing.',
  },
  medical: {
    title: 'Medical 3D CAD Models to Download | Marathon OS',
    description:
      'Browse medical 3D CAD models for devices, instruments and healthcare product design. Preview in 3D and download native STEP or STL files.',
    h1: 'Medical CAD Models',
    intro:
      'Browse medical CAD models for devices, fixtures and healthcare product development. Preview online and download files for engineering review and prototyping.',
  },
  electrical: {
    title: 'Electrical 3D CAD Models to Download | Marathon OS',
    description:
      'Browse electrical 3D CAD models for enclosures, connectors and electromechanical assemblies. Preview in 3D and download native STEP or STL files.',
    h1: 'Electrical CAD Models',
    intro:
      'Browse electrical CAD models for enclosures, connectors and electromechanical components. Preview online and download files for product design and manufacturing.',
  },
};

export {
  getLibraryQuickLinks,
  getLibraryCardConvertTargets,
  getDesignPageDownloadOptions,
  getDesignPageDrawingHref,
  getPreferredDesignConvertTarget,
  getDesignConversionSocialProofRows,
  getDesignPageSoftwareLine,
  getConvertTargetBlurb,
  designPageSupports2dPdf,
  isLibraryDesignFree,
  withLibrarySource,
} from './crossTemplateLinks';

export function formatPrimaryFileFormat(fileType) {
  const key = String(fileType || 'step').toUpperCase();
  return key;
}

export function hasPreviewAvailable(design) {
  const ft = String(design?.file_type || '').toLowerCase();
  if (ft === 'dxf' || ft === 'dwg') {
    const files = Array.isArray(design?.supporting_files) ? design.supporting_files : [];
    return files.some((f) => {
      const name = f?.name || f?.fileName || '';
      const mime = String(f?.type || '').toLowerCase();
      const url = f?.url || f?.fileUrl || '';
      if (!url) return false;
      if (mime.startsWith('image/')) return true;
      return /\.(png|jpe?g|webp|gif|bmp|svg)(\?|$)/i.test(name || url);
    });
  }
  return Boolean(design?.is_glb);
}
