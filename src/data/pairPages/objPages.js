/**
 * Converter pair page copy: OBJ to STEP, IGES, BREP, STL, 3MF, 3DM, PLY and OFF.
 * Every claim here must match what the conversion backend actually does.
 *
 * Backend facts these pages rely on (api_server, freecad/conversion.py and helpers):
 * - OBJ is read as one triangle mesh: groups, MTL materials, UVs, normals and colours are not used.
 *   Quads and polygons become triangles. A face-less OBJ (point cloud) is rebuilt with Poisson reconstruction.
 * - Source units (mm, cm, m, in) are asked only for STEP, IGES and BREP output; mesh outputs keep coordinates as they are.
 * - Mesh to mesh: one intermediate STL, no repair, no decimation, one merged mesh.
 *   3MF output = one uncoloured object in millimetres. 3DM output = Rhino 7 file, one mesh object.
 * - OBJ to IGES: its own writer (obj_to_iges.py). Each "g" group is simplified on its own (aiming for about 100,000
 *   triangles in total) and written as flat faces in mm. "o" lines are not read. Closed groups up to
 *   40,000 faces become solids; open groups stay surfaces. A face-less Rhino OBJ (surf/trim) is written
 *   as trimmed B-splines. Group names are not written.
 * - OBJ to STEP/BREP: repair, then a rebuild that fits planes, cylinders, cones and B-spline surfaces
 *   (no spheres or tori). Skipped above 1,000,000 triangles or 400,000 in one body; then a facet solid
 *   (one flat face per triangle; dense meshes reduced to about 35,000 faces per body, 48,000 per file).
 * - Quality report: free PDF, best effort. Files deleted automatically within 7 days.
 */

const PRIVACY_INTRO =
  'OBJ files are often client assets, scans of real parts or unreleased product shapes. Conversion uploads are handled separately from the public Marathon OS library.'

const PRIVACY_ITEMS = [
  { title: 'Encrypted transfer', description: 'Your file goes to storage over an encrypted connection.' },
  { title: 'Automatic deletion', description: 'The uploaded OBJ, the converted file and the report are deleted automatically within 7 days.' },
  { title: 'You keep ownership', description: 'Converting a file does not give Marathon OS any rights to the design.' },
  { title: 'Never published', description: 'Converted files are not listed in the public Marathon OS CAD library.' },
]

const OBJ_VIEWER = { title: 'Open OBJ viewer', description: 'Check the source mesh before converting', href: '/tools/obj-file-viewer', from: 'OBJ', viewer: true }
const DESIGNER_TOOL = { title: 'Hire a CAD designer', description: 'Rebuild a clean, editable model', href: '/cad-services', from: 'CAD', viewer: true }

export const OBJ_PAIR_PAGES = {
  // ---------------------------------------------------------------- OBJ to STEP
  'obj-to-step': {
    meta: {
      title: 'OBJ to STEP Converter – OBJ Mesh to CAD Solid | Marathon OS',
      description:
        'Convert OBJ to STEP (AP214) online. The mesh is repaired and rebuilt with flat, cylindrical and cone faces where it can be. First 2 files free.',
    },
    h1: 'Convert OBJ to STEP online',
    heroIntro:
      'Turn a Wavefront .obj mesh into a .step file that SolidWorks, Fusion, Inventor, Onshape and FreeCAD open as a body. Pick the units the OBJ was modelled in. The converter repairs small mesh faults and tries to rebuild flat areas, holes and curved areas as real CAD faces. Materials, textures and groups are not carried over.',
    badges: ['First 2 conversions free', '.obj to .step (AP214)', 'Units: mm, cm, m or in'],
    trust: ['Encrypted uploads', 'Files up to 300 MB', 'Deleted automatically within 7 days'],
    uploadHeading: 'Upload your OBJ file',
    uploadHelper: 'One .obj file. No need to add the .mtl or textures. Output is .step.',
    dropzoneHead: 'Drag and drop your OBJ file here',
    convertCta: 'Convert OBJ to STEP',
    samplePrompt: 'No OBJ to hand? Convert the sample OBJ to see the result and the quality report. Samples work without signing in.',
    sampleCta: 'Try a sample OBJ',
    benefits: [
      {
        title: 'Rebuilt faces, not just triangles',
        description: 'Where the mesh allows it, flat regions become single planes and round regions become cylinders, cones or B-spline surfaces.',
      },
      {
        title: 'You set the units',
        description: 'OBJ has no unit field. Choose millimetres, centimetres, metres or inches so the STEP opens at the right size.',
      },
      {
        title: 'Free quality report',
        description: 'When the report is produced, it compares the STEP with your OBJ: closed solid, bounding box, surface coverage and stray geometry.',
      },
      {
        title: 'Check it in the browser',
        description: 'Open the converted STEP in the online viewer to confirm size and shape before you send it on.',
        href: '/tools/step-file-viewer',
        cta: 'Open STEP viewer',
      },
    ],
    resourcesEyebrow: 'Before and after converting',
    resourcesHeading: 'Inspect the OBJ, check the STEP, or get a proper rebuild',
    resourcesIntro:
      'A clean, closed OBJ gives the best STEP. Look at the mesh first, check the result afterwards, and bring in a designer when you need real CAD features.',
    resources: [
      {
        title: 'Check the source OBJ',
        description: 'Look for holes, loose pieces, flipped faces and the overall size before converting.',
        href: '/tools/obj-file-viewer',
        cta: 'Open OBJ viewer',
      },
      {
        title: 'Inspect the STEP output',
        description: 'Confirm that the file opens, measures correctly and looks like the OBJ.',
        href: '/tools/step-file-viewer',
        cta: 'Open STEP viewer',
      },
      {
        title: 'Need sketches and features?',
        description: 'A CAD designer can model the part properly, with dimensions, constraints and a feature tree, using the OBJ as reference.',
        href: '/cad-services',
        cta: 'Hire a CAD designer',
      },
    ],
    workflowHeading: 'How to convert OBJ to STEP online',
    workflowIntro: 'Three steps. Units are the one setting that matters.',
    workflowSteps: [
      ['Upload the OBJ', 'Choose one .obj file up to 300 MB. Verify your email first if you are using your own file; the sample needs no sign-in.'],
      ['Choose the units', 'Pick the unit the OBJ was modelled in. Blender exports are usually in metres. Most CAD and 3D-printing OBJs are in millimetres.'],
      ['Download and check', 'Open the STEP in your CAD program. Measure a known dimension and check whether it reports a solid body. Read the quality report if one was produced.'],
    ],
    workflowCta: 'Convert OBJ to STEP',
    behaviorHeading: 'What happens to an OBJ on the way to STEP',
    behaviorSummary:
      'The OBJ is read as one triangle mesh and scaled to millimetres from the unit you chose. Quads and polygons are split into triangles. For meshes up to 800,000 triangles, small faults are repaired: duplicate and zero-area triangles are removed, faces are oriented consistently, and small holes (simple loops up to 48 edges) are filled. Large openings are left open on purpose. The converter then fits planes, cylinders, cones and B-spline surfaces to regions of the mesh and sews them into a solid. Meshes over 1,000,000 triangles, or with one piece over 400,000, skip that step. They become a facet solid: one flat face per triangle, with dense meshes reduced first to tens of thousands of faces.',
    behaviorNote: 'Spheres and tori are not fitted. Domes, balls and rounded edges come back as B-spline or faceted areas.',
    retainedHeading: 'What carries over',
    changedHeading: 'What is lost or changed',
    retained: [
      'The shape of the mesh, scaled to millimetres from your unit choice',
      'Flat areas as single planar faces, where the rebuild succeeds',
      'Holes and shafts as cylinders or cones, where the rebuild succeeds',
      'A closed solid when the OBJ is watertight',
      'Model orientation (the converter does not rotate the model)',
    ],
    changed: [
      'MTL materials, texture images and UV coordinates',
      'Vertex colours and OBJ group or object names',
      'Smoothing groups and stored normals',
      'Exact spheres and tori',
      'Any feature tree, sketches or dimensions (OBJ never had them)',
    ],
    comparisonHeading: 'OBJ versus STEP',
    comparisonIntro: 'They are built for different jobs. OBJ describes how a surface looks; STEP describes what a part is.',
    comparisonRows: [
      ['Made for', 'Rendering, game assets, scans and polygon modelling', 'Exchanging solid parts between CAD programs'],
      ['Geometry', 'Polygons, often with UVs and normals', 'Boundary representation: faces, edges and solids'],
      ['Appearance', 'Materials and textures through a .mtl file', 'Not carried by this converter'],
      ['Units', 'None stored', 'Stored in the file'],
      ['What CAD does with it', 'Imports as a mesh body, hard to edit', 'Opens as a body you can measure, cut and combine'],
    ],
    chooseToHeading: 'Convert to STEP when',
    chooseTo: [
      'A machinist, supplier or CAD user asked for .step or .stp',
      'You need to measure, cut or add features to a shape that only exists as OBJ',
      'The part is mostly flat faces and round holes, which rebuild well',
      'You do not need the textures or materials in CAD',
    ],
    keepFromHeading: 'Keep the OBJ when',
    keepFrom: [
      'The model is going to Blender, a game engine or a renderer',
      'Textures, UVs and materials matter',
      'It is an organic sculpt or a scan that you only want to print (use OBJ to STL)',
      'You are still editing the polygons',
    ],
    checksHeading: 'Check the STEP before you rely on it',
    checksIntro: 'A file that opens is not the same as a correct part. These checks take a few minutes in your CAD program.',
    checks: [
      ['Measure a known dimension', 'If the part is 1000 times too small, the OBJ was in metres; convert again with Metres. If it is 25.4 times off, use Inches.'],
      ['Look for a solid body', 'Fusion, SolidWorks and FreeCAD all show whether the import is a solid or a set of surfaces. An open OBJ gives surfaces.'],
      ['Check the orientation', 'OBJ files from Blender and game tools often use Y as up. CAD usually uses Z. Rotate the body if it arrives lying on its back.'],
      ['Zoom into round features', 'Holes and shafts that were fitted show as one smooth face. Faceted holes mean that region was not rebuilt.'],
      ['Count the bodies', 'Separate pieces in the OBJ can arrive as separate bodies. Group names from the OBJ are not kept.'],
      ['Read the quality report', 'If a report was produced, check the closed solid, bounding box and surface coverage rows before you send the file on.'],
    ],
    troubleHeading: 'OBJ to STEP troubleshooting',
    troubleIntro: 'Most problems trace back to units, mesh density or holes in the OBJ.',
    problems: [
      {
        title: 'The part is tiny or huge',
        description: 'Cause: OBJ stores no units, and the wrong unit was selected. Blender, for example, exports in metres.',
        fix: 'Convert again with the unit the model was made in: Metres for most Blender files, Millimetres for most CAD and print files.',
      },
      {
        title: 'Everything is faceted',
        description: 'Cause: the OBJ has more than 1,000,000 triangles, or one piece over 400,000, so the rebuild was skipped and a facet solid was made.',
        fix: 'Decimate a copy in Blender (Decimate modifier) or MeshLab to well under 400,000 triangles per piece, then convert again.',
      },
      {
        title: 'It imports as surfaces, not a solid',
        description: 'Cause: the OBJ is not closed. Holes larger than a small loop are left open, so no volume can be made.',
        fix: 'Close the openings in Blender or MeshLab, check for loose and inner faces, then convert again.',
      },
      {
        title: 'A ball or rounded edge looks lumpy',
        description: 'Cause: spheres and tori are not fitted. Those areas become B-spline patches or flat facets.',
        fix: 'Accept it for reference use, or have the feature modelled in CAD.',
      },
      {
        title: 'Colours and textures are gone',
        description: 'Cause: the converter reads geometry only. The .mtl file and texture images are not used.',
        fix: 'Keep the original OBJ package for rendering. Apply appearances again in CAD if you need them.',
      },
      {
        title: 'You need to change a hole size or fillet',
        description: 'Cause: the STEP has faces and a solid, but no feature history to edit.',
        fix: 'Edit the faces directly in CAD, or have the part rebuilt as native features.',
        href: '/cad-services',
      },
    ],
    privacyHeading: 'Your OBJ stays private',
    privacyIntro: PRIVACY_INTRO,
    privacyItems: PRIVACY_ITEMS,
    relatedHeading: 'Related OBJ and STEP tools',
    relatedIntro: 'Other routes for the same OBJ, and the viewers to check it.',
    relatedTools: [
      OBJ_VIEWER,
      { title: 'Open STEP viewer', description: 'Check the converted solid', href: '/tools/step-file-viewer', from: 'STEP', viewer: true },
      { title: 'OBJ to BREP', description: 'Same rebuild, Open CASCADE file', href: '/tools/convert-obj-to-brep', from: 'OBJ', to: 'BREP' },
      { title: 'OBJ to IGES', description: 'Group-by-group IGES for CAM', href: '/tools/convert-obj-to-iges', from: 'OBJ', to: 'IGES' },
      { title: 'OBJ to STL', description: 'Print the mesh instead', href: '/tools/convert-obj-to-stl', from: 'OBJ', to: 'STL' },
      { title: 'STEP to OBJ', description: 'Go back to a mesh for rendering', href: '/tools/convert-step-to-obj', from: 'STEP', to: 'OBJ' },
      DESIGNER_TOOL,
    ],
    popularHeading: 'Other mesh-to-CAD conversions',
    popularIntro: 'The same rebuild runs for other mesh formats.',
    popularCta: 'View all conversion tools',
    popular: [
      { label: 'STL to STEP', path: '/stl-to-step', oneLiner: 'Print mesh to CAD solid' },
      { label: '3MF to STEP', path: '/3mf-to-step', oneLiner: 'Slicer project to CAD solid' },
      { label: 'PLY to STEP', path: '/ply-to-step', oneLiner: 'Scan mesh to CAD solid' },
      { label: '3DM to STEP', path: '/3dm-to-step', oneLiner: 'Rhino file to CAD exchange' },
      { label: 'STEP to STL', path: '/step-to-stl', oneLiner: 'CAD solid to print mesh' },
      { label: 'IGES to STEP', path: '/iges-to-step', oneLiner: 'Older CAD exchange to STEP' },
    ],
    designHubHeading: 'Looking for the part as a real CAD model?',
    designHubIntro: 'Search the Marathon OS library before rebuilding from a mesh. Check dimensions and licence before using any download.',
    faqHeading: 'OBJ to STEP questions',
    faqIntro: 'Units, solids, curved faces, file size, pricing and privacy.',
    faqs: [
      {
        question: 'Will the STEP open as a solid in SolidWorks, Fusion or Onshape?',
        answer: 'Usually, when the OBJ is closed (watertight); the free report’s closed-solid check shows which you got. The converter repairs small holes and sews the faces into a solid. If the OBJ has large openings, those are left open and the STEP arrives as surfaces instead.',
      },
      {
        question: 'Which unit should I pick?',
        answer: 'The unit the OBJ was modelled in. OBJ files store plain numbers with no unit. Blender exports are normally in metres, because one Blender unit is one metre. OBJs from CAD programs and 3D-printing sites are usually in millimetres. If the STEP opens 1000 times too small, convert again with Metres.',
      },
      {
        question: 'Do curved surfaces come back smooth?',
        answer: 'Partly. The converter fits planes, cylinders, cones and B-spline surfaces to the mesh, so holes, shafts and flat faces often come back as single smooth faces. Spheres and tori are not fitted. Areas that cannot be fitted stay faceted.',
      },
      {
        question: 'My OBJ is a high-poly scan. What happens?',
        answer: 'Above 1,000,000 triangles, or 400,000 in any one piece, the rebuild is skipped. The STEP becomes a facet solid with one flat face per triangle, with dense meshes reduced first to tens of thousands of faces. For a better result, decimate a copy below those limits first.',
      },
      {
        question: 'What happens to the materials, textures and groups?',
        answer: 'They are dropped. Only the geometry is read. The .mtl file, texture images, UVs, vertex colours and group names do not reach the STEP. You do not need to upload the .mtl.',
      },
      {
        question: 'Which STEP version do I get?',
        answer: 'STEP AP214, which every mainstream CAD program reads. The file extension is .step.',
      },
      {
        question: 'Is the result an editable CAD model?',
        answer: 'You can measure it, cut it, add features to it and combine it with other bodies. It has no feature history, because an OBJ never contains one. To change a hole by typing a new diameter, the part has to be modelled again in CAD.',
      },
      {
        question: 'How much does OBJ to STEP cost?',
        answer: 'Your first 2 conversions are free, and sample files are always free. After that you pay when you download: {{singlePrice}} for a single file, or as little as {{packPrice}} per file with a credit pack. The quality report is free to view.',
      },
      {
        question: 'Do I need an account?',
        answer: 'To upload your own OBJ you verify your email first. That is also where we send the download link and the quality report when the conversion finishes. You can try the sample OBJ without signing in.',
      },
      {
        question: 'Can I convert several OBJ files at once?',
        answer: 'No. Each conversion takes one OBJ file. Zip archives are not accepted as uploads. Convert the files one after another.',
      },
    ],
    designerTitle: 'Need the part modelled properly?',
    designerBody:
      'A converted OBJ gives you a solid to measure and work from, not design intent. A CAD designer can rebuild it with sketches, dimensions and features you can edit.',
    designerSecondary: 'Convert another OBJ file',
  },

  // ---------------------------------------------------------------- OBJ to IGES
  'obj-to-iges': {
    meta: {
      title: 'OBJ to IGES Converter – Keep OBJ Groups in IGS | Marathon OS',
      description:
        'Convert OBJ to IGES online. Each OBJ group becomes its own piece; closed groups become solids, in millimetres. Dense meshes are reduced. First 2 free.',
    },
    h1: 'Convert OBJ to IGES online',
    heroIntro:
      'Turn an .obj mesh into an .igs file for CAM software, Rhino and older CAD systems. OBJ to IGES has its own route: each OBJ group is simplified and written separately. Closed groups can become solids; open ones stay surfaces. The faces are flat and in millimetres. Dense groups are simplified, which usually keeps the file small enough to work with.',
    badges: ['First 2 conversions free', '.obj to .igs', 'OBJ groups handled separately'],
    trust: ['Encrypted uploads', 'Files up to 300 MB', 'Deleted automatically within 7 days'],
    uploadHeading: 'Upload your OBJ file',
    uploadHelper: 'One .obj file. Groups (g lines) are used; the .mtl is not needed. Output is .igs.',
    dropzoneHead: 'Drag and drop your OBJ file here',
    convertCta: 'Convert OBJ to IGES',
    samplePrompt: 'No OBJ to hand? Convert the sample OBJ to IGES. Samples work without signing in.',
    sampleCta: 'Try a sample OBJ',
    benefits: [
      {
        title: 'Groups stay separate',
        description: 'Each g group in the OBJ is reduced and written on its own, so parts of a model do not melt into one shell.',
      },
      {
        title: 'Closed groups can become solids',
        description: 'A closed group of up to 40,000 faces is sewn into a solid. If those solids read back intact, the IGES is written in B-rep mode; if not, every group is written as surfaces. Open groups stay surfaces.',
      },
      {
        title: 'Sized for CAM',
        description: 'A dense OBJ can hold millions of triangles. Dense groups are simplified, which usually keeps the file small enough for CAM software.',
      },
      {
        title: 'Check it online',
        description: 'Open the IGES in the browser viewer to see the pieces and the size before you send it.',
        href: '/tools/iges-file-viewer',
        cta: 'Open IGES viewer',
      },
    ],
    resourcesEyebrow: 'Before and after converting',
    resourcesHeading: 'Inspect the OBJ groups, check the IGES, or get smooth surfaces',
    resourcesIntro: 'How the OBJ is grouped decides how the IGES is split. Look at it first, check the result after.',
    resources: [
      {
        title: 'Check the source OBJ',
        description: 'See the pieces, holes and overall size of the mesh before converting.',
        href: '/tools/obj-file-viewer',
        cta: 'Open OBJ viewer',
      },
      {
        title: 'Inspect the IGES output',
        description: 'Confirm the pieces, the size in millimetres and which groups came through as solids.',
        href: '/tools/iges-file-viewer',
        cta: 'Open IGES viewer',
      },
      {
        title: 'Need smooth NURBS surfaces?',
        description: 'This route writes flat faces. A CAD designer can model real curved surfaces from the mesh.',
        href: '/cad-services',
        cta: 'Hire a CAD designer',
      },
    ],
    workflowHeading: 'How to convert OBJ to IGES online',
    workflowIntro: 'Prepare the groups, pick the unit, check the pieces.',
    workflowSteps: [
      ['Upload the OBJ', 'Choose one .obj up to 300 MB. If parts should come out separately, export them as separate g groups. Verify your email first for your own files.'],
      ['Choose the units', 'Pick the unit the OBJ was modelled in: millimetres, centimetres, metres or inches. The IGES is written in millimetres.'],
      ['Download and check', 'Open the .igs in your CAM or CAD program. Check the size, which pieces are solids, and whether fine detail survived the reduction.'],
    ],
    workflowCta: 'Convert OBJ to IGES',
    behaviorHeading: 'How OBJ to IGES works',
    behaviorSummary:
      'OBJ to IGES does not go through the general mesh pipeline. The converter reads the vertices, the faces and the g group of each face. Normals, UVs and materials are ignored, and so are o (object) lines. Each group is welded and simplified on its own; groups bigger than a few hundred triangles keep only a fraction of them, and the converter aims for about 100,000 triangles in the whole file. Each remaining triangle becomes a flat face. A group that is closed and has up to 40,000 faces is sewn into a solid, and the IGES is written in B-rep mode when those solids read back intact. Open groups stay as surfaces. The unit is millimetres.',
    behaviorNote: 'An OBJ exported from Rhino with free-form surfaces (surf and trim records) instead of polygons is written as trimmed B-spline surfaces. If this route fails, the general mesh-to-solid conversion runs instead.',
    retainedHeading: 'What carries over',
    changedHeading: 'What is lost or changed',
    retained: [
      'The OBJ g groups, as separate pieces',
      'Closed groups as solids (up to 40,000 faces each)',
      'The overall shape, scaled to millimetres from your unit choice',
      'Free-form Rhino surfaces as trimmed B-splines',
      'Model orientation',
    ],
    changed: [
      'Triangle density: groups are simplified, so fine detail can soften',
      'Group names (the pieces are separate but unnamed)',
      'MTL materials, textures, UVs and normals',
      'Smooth curves: faces are flat, no surface fitting on this route',
      'Large closed groups (over 40,000 faces) stay surfaces',
    ],
    comparisonHeading: 'OBJ versus IGES',
    comparisonIntro: 'IGES is old but still common in CAM and tooling shops. OBJ is common almost everywhere else.',
    comparisonRows: [
      ['Made for', 'Rendering, games, scans and polygon modelling', 'CAD and CAM exchange, especially in older systems'],
      ['Geometry', 'Polygons with optional UVs and normals', 'Surfaces and, in B-rep mode, solids'],
      ['Structure', 'Groups and objects by name', 'Separate pieces; names not written by this route'],
      ['Units', 'None stored', 'Millimetres in files from this converter'],
      ['Typical reader', 'Blender, Unity, Unreal, MeshLab', 'CAM packages, Rhino, older CAD systems'],
    ],
    chooseToHeading: 'Convert to IGES when',
    chooseTo: [
      'A CAM program or supplier accepts IGES but not mesh files',
      'Your OBJ is split into meaningful groups you want kept apart',
      'The mesh is dense and needs to be reduced to open in CAM',
      'Flat-faced geometry is acceptable for the job',
    ],
    keepFromHeading: 'Choose another route when',
    keepFrom: [
      'You need every triangle kept: use OBJ to STL',
      'You want cylinders and planes fitted: use OBJ to STEP',
      'Textures and materials matter: keep the OBJ',
      'The receiving program reads STEP: STEP is usually the better choice',
    ],
    checksHeading: 'Check the IGES before machining',
    checksIntro: 'This route reduces the mesh, so check the detail as well as the size.',
    checks: [
      ['Measure a known dimension', 'The IGES is in millimetres. If it is 1000 times too small, the OBJ was in metres; convert again with Metres selected.'],
      ['Count the pieces', 'Each OBJ g group should be its own piece. If everything is one piece, the OBJ had no g groups.'],
      ['See which pieces are solids', 'Closed groups up to 40,000 faces become solids. Larger or open groups come through as surfaces.'],
      ['Inspect fine detail', 'Small text, thin ribs and sharp edges can soften when a group is simplified. Compare with the OBJ in the viewer.'],
      ['Check for gaps between pieces', 'Groups are simplified separately, so their shared edges may no longer line up exactly.'],
      ['Open it in the target program', 'Load the file in the CAM or CAD system that will use it. Older systems can be slow with many faces.'],
    ],
    troubleHeading: 'OBJ to IGES troubleshooting',
    troubleIntro: 'Problems on this route usually come from groups, units or the reduction.',
    problems: [
      {
        title: 'Everything arrived as one piece',
        description: 'Cause: the OBJ had no g groups. Only g lines split the model; o (object) lines are not used, and Blender writes o lines by default.',
        fix: 'In Blender\'s OBJ exporter, tick Object Groups so each object is written as a g group, then convert again.',
      },
      {
        title: 'Detail looks softer than the OBJ',
        description: 'Cause: each group is simplified to keep the IGES workable, aiming for about 100,000 triangles in total.',
        fix: 'Split the important area into its own group, or use OBJ to STL or OBJ to STEP if you need full density.',
      },
      {
        title: 'A part is surfaces, not a solid',
        description: 'Cause: that group is open, or has more than 40,000 faces after reduction.',
        fix: 'Close the holes in that group, or split it into smaller groups, then convert again.',
      },
      {
        title: 'The model is the wrong size',
        description: 'Cause: OBJ has no unit, and the wrong unit was selected.',
        fix: 'Convert again with the unit the OBJ was made in. Blender exports are usually metres.',
      },
      {
        title: 'Small gaps where groups meet',
        description: 'Cause: neighbouring groups are reduced independently.',
        fix: 'Merge groups that must stay joined into one group before exporting the OBJ.',
      },
      {
        title: 'You need smooth, machinable curves',
        description: 'Cause: this route writes flat faces; it does not fit curved surfaces.',
        fix: 'Try OBJ to STEP, which fits cylinders and cones, or have the surfaces modelled.',
        href: '/cad-services',
      },
    ],
    privacyHeading: 'Your OBJ stays private',
    privacyIntro: PRIVACY_INTRO,
    privacyItems: PRIVACY_ITEMS,
    relatedHeading: 'Related OBJ and IGES tools',
    relatedIntro: 'Alternatives for the same OBJ, and the viewers to check it.',
    relatedTools: [
      OBJ_VIEWER,
      { title: 'Open IGES viewer', description: 'Check the converted pieces', href: '/tools/iges-file-viewer', from: 'IGES', viewer: true },
      { title: 'OBJ to STEP', description: 'Fitted planes and cylinders', href: '/tools/convert-obj-to-step', from: 'OBJ', to: 'STEP' },
      { title: 'OBJ to BREP', description: 'Open CASCADE solid', href: '/tools/convert-obj-to-brep', from: 'OBJ', to: 'BREP' },
      { title: 'IGES to OBJ', description: 'Back to a mesh', href: '/tools/convert-iges-to-obj', from: 'IGES', to: 'OBJ' },
      { title: 'IGES to STEP', description: 'Move IGES into STEP', href: '/tools/convert-iges-to-step', from: 'IGES', to: 'STEP' },
      DESIGNER_TOOL,
    ],
    popularHeading: 'Other IGES conversions',
    popularIntro: 'Routes people use alongside OBJ to IGES.',
    popularCta: 'View all conversion tools',
    popular: [
      { label: 'STL to IGES', path: '/stl-to-iges', oneLiner: 'Print mesh to IGES' },
      { label: 'STEP to IGES', path: '/step-to-iges', oneLiner: 'Exact CAD to IGES' },
      { label: '3DM to IGES', path: '/3dm-to-iges', oneLiner: 'Rhino file to IGES' },
      { label: 'OBJ to STEP', path: '/obj-to-step', oneLiner: 'OBJ to a fitted CAD solid' },
      { label: 'IGES to STEP', path: '/iges-to-step', oneLiner: 'IGES to modern exchange' },
      { label: 'IGES to STL', path: '/iges-to-stl', oneLiner: 'IGES to print mesh' },
    ],
    designHubHeading: 'Looking for the part as a real CAD model?',
    designHubIntro: 'Search the Marathon OS library before converting a mesh. Check dimensions and licence before using any download.',
    faqHeading: 'OBJ to IGES questions',
    faqIntro: 'Groups, solids, reduction, units, pricing and privacy.',
    faqs: [
      {
        question: 'Are my OBJ groups kept?',
        answer: 'Yes, as separate pieces. Each g group is simplified and written on its own. The group names are not written into the IGES, so the pieces arrive unnamed. Only g lines count; o (object) lines are not used.',
      },
      {
        question: 'Why does the IGES have fewer triangles than my OBJ?',
        answer: 'Groups larger than a few hundred triangles keep only a fraction of them, and the converter aims for about 100,000 triangles in the whole file. Groups of a few hundred triangles or fewer are not reduced. A dense mesh written in full as IGES is too heavy for most CAM software.',
      },
      {
        question: 'Will the IGES contain solids or surfaces?',
        answer: 'Both are possible. A closed group of up to 40,000 faces is sewn into a solid, and the IGES is written in B-rep mode when those solids read back intact. If they do not, every group is written as surfaces. Open groups, and larger ones, are always surfaces.',
      },
      {
        question: 'Are curved areas turned into NURBS?',
        answer: 'No. Each triangle becomes a flat face. The one exception is an OBJ from Rhino that holds free-form surfaces (surf and trim records) instead of polygons; those are written as trimmed B-spline surfaces. For fitted cylinders and planes, use OBJ to STEP.',
      },
      {
        question: 'What units is the IGES in?',
        answer: 'Millimetres. Pick the unit your OBJ was modelled in (millimetres, centimetres, metres or inches) and it is scaled to millimetres before writing.',
      },
      {
        question: 'Should I use IGES or STEP for my OBJ?',
        answer: 'Use STEP if the receiving program reads it: the STEP route repairs the mesh, fits planes, cylinders and cones where it can, and sews a solid. Use IGES when a CAM program or supplier needs IGES, or when your OBJ groups must stay as separate pieces.',
      },
      {
        question: 'What happens to materials and textures?',
        answer: 'They are not read. Only vertices, faces and groups are used. The .mtl file, textures, UVs and normals are dropped.',
      },
      {
        question: 'How much does OBJ to IGES cost?',
        answer: 'The first 2 conversions are free, and so are the sample files. After that you pay at download: {{singlePrice}} for one file, or down to {{packPrice}} per file with a credit pack.',
      },
      {
        question: 'Is there a quality report?',
        answer: 'Usually. When it can be made, a free PDF report compares preview meshes of the OBJ and the IGES. It is best effort, so it is not guaranteed for every file.',
      },
    ],
    designerTitle: 'Need real surfaces for machining?',
    designerBody:
      'This route gives CAM software a workable, flat-faced version of your OBJ. A CAD designer can model true curved surfaces and solids for precise machining.',
    designerSecondary: 'Convert another OBJ file',
  },

  // ---------------------------------------------------------------- OBJ to BREP
  'obj-to-brep': {
    meta: {
      title: 'OBJ to BREP Converter – OBJ to Open CASCADE BREP | Marathon OS',
      description:
        'Convert OBJ to an Open CASCADE .brep for FreeCAD, CadQuery and gmsh. Mesh repaired, planes and cylinders fitted where possible. First 2 files free.',
    },
    h1: 'Convert OBJ to BREP online',
    heroIntro:
      'Turn an .obj mesh into a .brep file, the native format of the Open CASCADE kernel used by FreeCAD, CadQuery, build123d and gmsh. The mesh is repaired, then rebuilt with planes, cylinders, cones and B-spline surfaces where it can be, and sewn into a solid. Pick the units the OBJ was modelled in.',
    badges: ['First 2 conversions free', '.obj to .brep', 'For FreeCAD, CadQuery and gmsh'],
    trust: ['Encrypted uploads', 'Files up to 300 MB', 'Deleted automatically within 7 days'],
    uploadHeading: 'Upload your OBJ file',
    uploadHelper: 'One .obj file; the .mtl is not needed. Output is an Open CASCADE .brep.',
    dropzoneHead: 'Drag and drop your OBJ file here',
    convertCta: 'Convert OBJ to BREP',
    samplePrompt: 'No OBJ to hand? Convert the sample OBJ to BREP. Samples work without signing in.',
    sampleCta: 'Try a sample OBJ',
    benefits: [
      {
        title: 'Native to Open CASCADE',
        description: 'BREP is the kernel\'s own format, so FreeCAD, CadQuery and gmsh read the shape without a translator in between.',
      },
      {
        title: 'Fitted faces where possible',
        description: 'Flat regions become planes and round ones become cylinders, cones or B-spline surfaces, then the faces are sewn into a solid.',
      },
      {
        title: 'Ready for scripts and meshing',
        description: 'Load the solid in a CadQuery or build123d script, or mesh it in gmsh for simulation.',
      },
      {
        title: 'Check it online',
        description: 'Open the BREP in the browser viewer to confirm the shape and size.',
        href: '/tools/brep-file-viewer',
        cta: 'Open BREP viewer',
      },
    ],
    resourcesEyebrow: 'Before and after converting',
    resourcesHeading: 'Inspect the OBJ, check the BREP, or get a parametric model',
    resourcesIntro: 'A closed, reasonably sized OBJ gives the cleanest BREP.',
    resources: [
      {
        title: 'Check the source OBJ',
        description: 'Look for holes, loose pieces and the overall size before converting.',
        href: '/tools/obj-file-viewer',
        cta: 'Open OBJ viewer',
      },
      {
        title: 'Inspect the BREP output',
        description: 'Confirm the solid, the size and the faces that were fitted.',
        href: '/tools/brep-file-viewer',
        cta: 'Open BREP viewer',
      },
      {
        title: 'Need a parametric model?',
        description: 'A CAD designer can model the part with sketches and features from the OBJ.',
        href: '/cad-services',
        cta: 'Hire a CAD designer',
      },
    ],
    workflowHeading: 'How to convert OBJ to BREP online',
    workflowIntro: 'Upload, set the units, load the result in your Open CASCADE tool.',
    workflowSteps: [
      ['Upload the OBJ', 'Choose one .obj file up to 300 MB. Verify your email first for your own files; the sample needs no sign-in.'],
      ['Choose the units', 'Pick millimetres, centimetres, metres or inches. BREP files store no unit, so the numbers come out in millimetres.'],
      ['Download and load', 'Open the .brep in FreeCAD (File, Import), read it in CadQuery or build123d, or merge it in gmsh. Check that it is a solid and measures correctly.'],
    ],
    workflowCta: 'Convert OBJ to BREP',
    behaviorHeading: 'What happens to an OBJ on the way to BREP',
    behaviorSummary:
      'The OBJ is read as one triangle mesh, scaled to millimetres from your unit choice, and repaired (for meshes up to 800,000 triangles): duplicate and zero-area triangles are removed, faces are oriented, and small holes are filled. Large openings are left open. The converter then fits planes, cylinders, cones and B-spline surfaces to regions of the mesh and sews the faces into a solid, written with Open CASCADE\'s own BREP writer. Meshes over 1,000,000 triangles, or with one piece over 400,000, skip the fitting and become a facet solid with one flat face per triangle, with dense meshes reduced first to tens of thousands of faces.',
    behaviorNote: 'BREP files have no unit field. Numbers are millimetres; tell your script or mesher that.',
    retainedHeading: 'What carries over',
    changedHeading: 'What is lost or changed',
    retained: [
      'The shape of the mesh, in millimetres',
      'Planes, cylinders and cones where the fitting succeeds',
      'A closed solid when the OBJ is watertight',
      'Separate closed pieces as separate solids',
      'Model orientation',
    ],
    changed: [
      'Materials, textures, UVs and vertex colours',
      'OBJ group and object names',
      'Spheres and tori (not fitted)',
      'Large holes in the mesh (left open)',
      'Any unit label: BREP stores none',
    ],
    comparisonHeading: 'OBJ versus BREP',
    comparisonIntro: 'BREP is a kernel file for engineering tools, not a general exchange format.',
    comparisonRows: [
      ['Made for', 'Rendering, games and polygon modelling', 'Open CASCADE based tools and scripts'],
      ['Geometry', 'Polygons', 'Faces, edges, shells and solids'],
      ['Units', 'None stored', 'None stored; this converter writes millimetres'],
      ['Readers', 'Blender, Unity, MeshLab and most 3D tools', 'FreeCAD, CadQuery, build123d, gmsh, Open CASCADE apps'],
      ['Appearance', 'Materials and textures via .mtl', 'Geometry only'],
    ],
    chooseToHeading: 'Convert to BREP when',
    chooseTo: [
      'You work in FreeCAD, CadQuery, build123d or another Open CASCADE tool',
      'You want to mesh the shape in gmsh for simulation',
      'You want to skip a STEP translation step inside the same kernel',
      'Nobody outside your toolchain needs the file',
    ],
    keepFromHeading: 'Choose another format when',
    keepFrom: [
      'The file goes to SolidWorks, Fusion or a supplier: use STEP',
      'You only need to print it: use STL or 3MF',
      'Textures matter: keep the OBJ',
      'You are still editing the polygons',
    ],
    checksHeading: 'Check the BREP before you build on it',
    checksIntro: 'Quick checks in FreeCAD or your script catch most problems.',
    checks: [
      ['Check it is a solid', 'In FreeCAD use Part, Check geometry. In CadQuery, check the shape type and isValid(). An open OBJ gives a shell, not a solid.'],
      ['Measure a known dimension', 'Numbers are in millimetres. If the part is 1000 times too small, the OBJ was in metres; convert again with Metres.'],
      ['Look at the face count', 'A fitted part has few large faces. Thousands of triangle faces mean the facet fallback was used.'],
      ['Check orientation', 'OBJ files from Blender are often Y-up. Rotate the solid if your scene is Z-up.'],
      ['Count the solids', 'Separate closed pieces in the OBJ can come out as separate solids.'],
      ['Read the quality report', 'If a report was produced, look at closed solid, bounding box and surface coverage.'],
    ],
    troubleHeading: 'OBJ to BREP troubleshooting',
    troubleIntro: 'Most issues come from open meshes, density or units.',
    problems: [
      {
        title: 'FreeCAD shows a shell, not a solid',
        description: 'Cause: the OBJ has openings larger than the small holes the repair fills.',
        fix: 'Close the mesh in Blender or MeshLab, remove inner faces, then convert again.',
      },
      {
        title: 'Thousands of tiny faces',
        description: 'Cause: the OBJ was over 1,000,000 triangles or one piece over 400,000, so a facet solid was made.',
        fix: 'Decimate a copy to well under 400,000 triangles per piece and convert again.',
      },
      {
        title: 'Wrong scale in the script',
        description: 'Cause: the wrong source unit was chosen, or your tool assumes a unit other than millimetres.',
        fix: 'Convert again with the right unit, or scale the shape in your script.',
      },
      {
        title: 'gmsh struggles to mesh the shape',
        description: 'Cause: a facet solid has very many small faces, or the shape is not closed.',
        fix: 'Use a lower-density OBJ so the fitting runs, or close the mesh before converting.',
      },
      {
        title: 'Spherical areas look patchy',
        description: 'Cause: spheres and tori are not fitted, so those areas become B-spline or flat patches.',
        fix: 'Model those features in CAD if exact geometry matters.',
      },
      {
        title: 'You need editable features',
        description: 'Cause: a BREP holds geometry, not a feature history.',
        fix: 'Have the part modelled parametrically.',
        href: '/cad-services',
      },
    ],
    privacyHeading: 'Your OBJ stays private',
    privacyIntro: PRIVACY_INTRO,
    privacyItems: PRIVACY_ITEMS,
    relatedHeading: 'Related OBJ and BREP tools',
    relatedIntro: 'Other routes for the same OBJ, and the viewers to check it.',
    relatedTools: [
      OBJ_VIEWER,
      { title: 'Open BREP viewer', description: 'Check the converted solid', href: '/tools/brep-file-viewer', from: 'BREP', viewer: true },
      { title: 'OBJ to STEP', description: 'Same rebuild, for any CAD program', href: '/tools/convert-obj-to-step', from: 'OBJ', to: 'STEP' },
      { title: 'BREP to STEP', description: 'Share the BREP with other CAD users', href: '/tools/convert-brep-to-step', from: 'BREP', to: 'STEP' },
      { title: 'BREP to OBJ', description: 'Back to a mesh', href: '/tools/convert-brep-to-obj', from: 'BREP', to: 'OBJ' },
      DESIGNER_TOOL,
    ],
    popularHeading: 'Other BREP conversions',
    popularIntro: 'Routes in and out of Open CASCADE BREP.',
    popularCta: 'View all conversion tools',
    popular: [
      { label: 'STL to BREP', path: '/stl-to-brep', oneLiner: 'Print mesh to BREP solid' },
      { label: 'STEP to BREP', path: '/step-to-brep', oneLiner: 'Exact CAD to BREP' },
      { label: 'IGES to BREP', path: '/iges-to-brep', oneLiner: 'IGES surfaces to BREP' },
      { label: 'BREP to STEP', path: '/brep-to-step', oneLiner: 'BREP to CAD exchange' },
      { label: 'BREP to STL', path: '/brep-to-stl', oneLiner: 'BREP to print mesh' },
      { label: 'OBJ to STEP', path: '/obj-to-step', oneLiner: 'OBJ to a CAD solid' },
    ],
    designHubHeading: 'Looking for the part as a real CAD model?',
    designHubIntro: 'Search the Marathon OS library before rebuilding from a mesh. Check dimensions and licence before using any download.',
    faqHeading: 'OBJ to BREP questions',
    faqIntro: 'Solids, units, Open CASCADE tools, pricing and privacy.',
    faqs: [
      {
        question: 'What opens a .brep file?',
        answer: 'Tools built on Open CASCADE: FreeCAD (File, Import), CadQuery and build123d scripts, gmsh, and other OCCT-based apps. SolidWorks, Fusion and Inventor do not read this BREP format; send them OBJ to STEP instead.',
      },
      {
        question: 'Is BREP better than STEP for my OBJ?',
        answer: 'The geometry is the same; both come from the same repair and rebuild. BREP skips a translation step when you stay inside Open CASCADE tools. STEP is the one to send to anyone else.',
      },
      {
        question: 'What units does the BREP use?',
        answer: 'BREP files store no unit at all. You choose the OBJ\'s unit when converting (mm, cm, m or in), the mesh is scaled to millimetres, and the BREP numbers are millimetres.',
      },
      {
        question: 'Will it be a solid?',
        answer: 'Usually, when the OBJ is closed; the free report’s closed-solid check shows which you got. Small holes are filled during repair, but large openings are left open, and then you get a shell instead of a solid.',
      },
      {
        question: 'Are cylinders and planes recreated?',
        answer: 'Where the mesh allows it. The converter fits planes, cylinders, cones and B-spline surfaces. It does not fit spheres or tori. Meshes over 1,000,000 triangles, or with a piece over 400,000, skip fitting and become one flat face per triangle.',
      },
      {
        question: 'Can I mesh the BREP in gmsh?',
        answer: 'Yes, gmsh reads BREP directly. A fitted solid with few faces meshes much more easily than a facet solid with thousands of triangle faces, so keep the OBJ under the fitting limits if you plan to simulate.',
      },
      {
        question: 'How much does it cost?',
        answer: 'The first 2 conversions are free, and sample files are always free. After that, pay at download: {{singlePrice}} for one file, or from {{packPrice}} per file with a credit pack.',
      },
      {
        question: 'Do I need to upload the .mtl file?',
        answer: 'No. Only the geometry in the .obj is read. Materials, textures and colours are not used and do not appear in the BREP.',
      },
    ],
    designerTitle: 'Need a parametric model instead?',
    designerBody:
      'A BREP from an OBJ is a solid you can script against, not a design history. A CAD designer can build the part with dimensions and features.',
    designerSecondary: 'Convert another OBJ file',
  },

  // ---------------------------------------------------------------- OBJ to STL
  'obj-to-stl': {
    meta: {
      title: 'OBJ to STL Converter – OBJ for 3D Printing | Marathon OS',
      description:
        'Convert OBJ to STL for Cura, PrusaSlicer and Bambu Studio. Same triangles, no reduction; textures and colours are dropped. First 2 files free.',
    },
    h1: 'Convert OBJ to STL online',
    heroIntro:
      'Turn an .obj model into an .stl that any slicer or print service accepts. The triangles are kept as they are: no reduction, no smoothing, no repair. Quads are split into triangles, and every group in the OBJ ends up in one STL mesh. Textures, colours and materials are dropped, because STL cannot hold them.',
    badges: ['First 2 conversions free', '.obj to .stl', 'Same triangles, no reduction'],
    trust: ['Encrypted uploads', 'Files up to 300 MB', 'Deleted automatically within 7 days'],
    uploadHeading: 'Upload your OBJ file',
    uploadHelper: 'One .obj file; leave the .mtl and textures out. Output is .stl.',
    dropzoneHead: 'Drag and drop your OBJ file here',
    convertCta: 'Convert OBJ to STL',
    samplePrompt: 'No OBJ to hand? Convert the sample OBJ to STL. Samples work without signing in.',
    sampleCta: 'Try a sample OBJ',
    benefits: [
      {
        title: 'Nothing reduced',
        description: 'Every triangle in the OBJ reaches the STL. A sculpt with millions of faces stays that detailed.',
      },
      {
        title: 'Works in every slicer',
        description: 'STL opens in Cura, PrusaSlicer, Bambu Studio, OrcaSlicer and print service upload forms.',
      },
      {
        title: 'Free mesh report',
        description: 'When produced, the report checks the source and the STL for watertightness, manifold edges and degenerate triangles.',
      },
      {
        title: 'Look before you print',
        description: 'Open the STL in the browser viewer to check it before sending it to the printer.',
        href: '/tools/stl-file-viewer',
        cta: 'Open STL viewer',
      },
    ],
    resourcesEyebrow: 'Before and after converting',
    resourcesHeading: 'Inspect the OBJ, check the STL, or get a printable remodel',
    resourcesIntro: 'The STL is only as printable as the OBJ. Nothing is repaired on this route, so check both.',
    resources: [
      {
        title: 'Check the source OBJ',
        description: 'Look for holes, single-sided planes and loose pieces before converting.',
        href: '/tools/obj-file-viewer',
        cta: 'Open OBJ viewer',
      },
      {
        title: 'Inspect the STL output',
        description: 'Confirm the shape and size before slicing.',
        href: '/tools/stl-file-viewer',
        cta: 'Open STL viewer',
      },
      {
        title: 'Model not printable?',
        description: 'A designer can turn a render-only model into a solid, printable part.',
        href: '/cad-services',
        cta: 'Hire a CAD designer',
      },
    ],
    workflowHeading: 'How to convert OBJ to STL online',
    workflowIntro: 'Upload, convert, slice. There are no settings to get wrong.',
    workflowSteps: [
      ['Upload the OBJ', 'Choose one .obj file up to 300 MB. Verify your email first for your own files; the sample needs no sign-in.'],
      ['Convert to STL', 'The page is already set to STL. There is no unit choice on this route: the coordinates are copied unchanged.'],
      ['Download and slice', 'Load the STL in your slicer. Check the size, then let the slicer flag any open edges.'],
    ],
    workflowCta: 'Convert OBJ to STL',
    behaviorHeading: 'What happens to an OBJ on the way to STL',
    behaviorSummary:
      'The OBJ is read as one triangle mesh. Quads and larger polygons are split into triangles, and all groups and objects are merged into a single mesh. That mesh is written as STL. Nothing else is done: no repair, no hole filling, no reduction and no rescaling. The numbers in the OBJ become the numbers in the STL. If the OBJ has vertices but no faces (a point cloud), a surface is first rebuilt from the points.',
    behaviorNote: 'STL has no unit field. Slicers read the numbers as millimetres, so an OBJ exported in metres will look 1000 times too small.',
    retainedHeading: 'What carries over',
    changedHeading: 'What is lost or changed',
    retained: [
      'Every triangle, at full density',
      'The coordinates, unchanged',
      'Model orientation',
      'Holes and defects, exactly as they were',
    ],
    changed: [
      'Textures, UVs and MTL materials',
      'Vertex colours',
      'Groups and objects (merged into one mesh)',
      'Quads and n-gons (split into triangles)',
      'Smoothing groups and stored normals',
    ],
    comparisonHeading: 'OBJ versus STL',
    comparisonIntro: 'Both are meshes. STL is simpler, which is why every printer workflow accepts it.',
    comparisonRows: [
      ['Faces', 'Triangles, quads and larger polygons', 'Triangles only'],
      ['Appearance', 'Materials, textures and UVs via .mtl', 'None'],
      ['Structure', 'Named groups and objects', 'One mesh'],
      ['Units', 'None stored', 'None stored (slicers assume millimetres)'],
      ['Main use', 'Rendering, games, asset exchange', '3D printing'],
    ],
    chooseToHeading: 'Convert to STL when',
    chooseTo: [
      'You want to print an OBJ model',
      'A print service or older slicer only accepts STL',
      'Colour and texture do not matter for the print',
      'You want the full triangle density kept',
    ],
    keepFromHeading: 'Choose another route when',
    keepFrom: [
      'You print with Bambu, Prusa or Orca and want the unit stored: use OBJ to 3MF',
      'The model goes to CAD for editing: use OBJ to STEP',
      'You need the texture for a colour print: keep the OBJ',
      'The OBJ is still being modelled',
    ],
    checksHeading: 'Check the STL before printing',
    checksIntro: 'This route does not repair anything, so these checks matter more than usual.',
    checks: [
      ['Check the size in the slicer', 'If the model is a speck, the OBJ was in metres (typical for Blender). Scale by 1000 in the slicer, or export the OBJ again in millimetres.'],
      ['Check which way is up', 'OBJ files from Blender and game tools are often Y-up. Lay the model flat in the slicer.'],
      ['Look for open edges', 'Render models often have holes or single-sided planes. The slicer will warn you; fix them in Blender, MeshLab or the slicer\'s repair tool.'],
      ['Separate parts if needed', 'All groups are now one mesh. Use the slicer\'s split tool if pieces should print apart.'],
      ['Check wall thickness', 'Game and render models often have paper-thin walls that look fine on screen but cannot print.'],
      ['Preview the layers', 'Scrub through the slice preview for missing sections before starting the print.'],
    ],
    troubleHeading: 'OBJ to STL troubleshooting',
    troubleIntro: 'Most problems come from OBJ models that were made to be rendered, not printed.',
    problems: [
      {
        title: 'The model is tiny in the slicer',
        description: 'Cause: the OBJ was exported in metres, and slicers read STL numbers as millimetres.',
        fix: 'Scale by 1000% in the slicer, or export again from Blender with the exporter Scale set to 1000.',
      },
      {
        title: 'The slicer reports errors',
        description: 'Cause: the OBJ has holes, flipped faces or non-manifold edges. This route does not repair them.',
        fix: 'Use the slicer\'s repair option, or fix the mesh in Blender (3D-Print Toolbox) or MeshLab first.',
      },
      {
        title: 'The colours are gone',
        description: 'Cause: STL cannot store colour or texture.',
        fix: 'Paint the model in your slicer, or keep the OBJ for colour-capable printing workflows.',
      },
      {
        title: 'Parts are stuck together',
        description: 'Cause: every group in the OBJ was merged into one mesh.',
        fix: 'Use Split to objects or Split to parts in your slicer.',
      },
      {
        title: 'The STL is very large',
        description: 'Cause: nothing is reduced, so a high-poly sculpt stays high-poly.',
        fix: 'Decimate a copy of the OBJ in Blender or MeshLab before converting.',
      },
      {
        title: 'Thin parts disappear when sliced',
        description: 'Cause: walls thinner than the nozzle can print, common in game models.',
        fix: 'Thicken the walls (Solidify modifier in Blender) or have the model reworked for printing.',
        href: '/cad-services',
      },
    ],
    privacyHeading: 'Your OBJ stays private',
    privacyIntro: PRIVACY_INTRO,
    privacyItems: PRIVACY_ITEMS,
    relatedHeading: 'Related OBJ and STL tools',
    relatedIntro: 'Other routes for the same OBJ, and the viewers to check it.',
    relatedTools: [
      OBJ_VIEWER,
      { title: 'Open STL viewer', description: 'Check the converted mesh', href: '/tools/stl-file-viewer', from: 'STL', viewer: true },
      { title: 'OBJ to 3MF', description: 'Slicer file with the unit stored', href: '/tools/convert-obj-to-3mf', from: 'OBJ', to: '3MF' },
      { title: 'STL to OBJ', description: 'Go the other way', href: '/tools/convert-stl-to-obj', from: 'STL', to: 'OBJ' },
      { title: 'OBJ to STEP', description: 'Turn the mesh into a CAD solid', href: '/tools/convert-obj-to-step', from: 'OBJ', to: 'STEP' },
      DESIGNER_TOOL,
    ],
    popularHeading: 'Other mesh conversions for printing',
    popularIntro: 'Routes people use to get files ready for a slicer.',
    popularCta: 'View all conversion tools',
    popular: [
      { label: 'STEP to STL', path: '/step-to-stl', oneLiner: 'CAD solid to print mesh' },
      { label: '3MF to STL', path: '/3mf-to-stl', oneLiner: 'Slicer project to plain STL' },
      { label: 'PLY to STL', path: '/ply-to-stl', oneLiner: 'Scan mesh to print mesh' },
      { label: '3DM to STL', path: '/3dm-to-stl', oneLiner: 'Rhino file to print mesh' },
      { label: 'OBJ to 3MF', path: '/obj-to-3mf', oneLiner: 'OBJ to slicer file' },
      { label: 'STL to STEP', path: '/stl-to-step', oneLiner: 'Print mesh to CAD solid' },
    ],
    designHubHeading: 'Find a print-ready model',
    designHubIntro: 'Search the Marathon OS library for an existing model before fixing a render-only OBJ. Check the licence before printing.',
    faqHeading: 'OBJ to STL questions',
    faqIntro: 'Quality, scale, colours, repair, pricing and privacy.',
    faqs: [
      {
        question: 'Does converting OBJ to STL lose quality?',
        answer: 'No geometry is lost. Every triangle is kept and nothing is reduced or smoothed. Quads are split into two triangles each, which does not change the shape. What you lose is the appearance: textures, colours and materials.',
      },
      {
        question: 'Why is my model so small in the slicer?',
        answer: 'The OBJ was probably exported in metres. Blender, for example, uses metres by default. STL has no unit, and slicers read the numbers as millimetres. Scale by 1000% in the slicer, or set the exporter scale to 1000 and export again.',
      },
      {
        question: 'Will the converter fix holes and errors?',
        answer: 'No. OBJ to STL copies the mesh as it is. If your slicer reports open edges or flipped faces, use its repair tool or fix the mesh in Blender or MeshLab.',
      },
      {
        question: 'Can I keep the colours for a multicolour print?',
        answer: 'Not with STL, which has no colour. OBJ to 3MF does not keep colours either. Paint the model in your slicer after importing.',
      },
      {
        question: 'My OBJ has several objects. What happens?',
        answer: 'They are merged into one STL mesh, still in their positions. Use your slicer\'s split tool to separate them again.',
      },
      {
        question: 'Do I need to upload the .mtl and texture files?',
        answer: 'No. Only the .obj is read. The STL could not use them anyway.',
      },
      {
        question: 'Is there a triangle limit?',
        answer: 'There is no triangle limit on this route, and nothing is reduced. The upload limit is 300 MB.',
      },
      {
        question: 'How much does OBJ to STL cost?',
        answer: 'Your first 2 conversions are free, and sample files are always free. After that, pay when you download: {{singlePrice}} for one file, or from {{packPrice}} per file with a credit pack.',
      },
    ],
    designerTitle: 'Model made for screens, not printers?',
    designerBody:
      'Game and render models often have thin walls, holes and floating parts. A CAD designer can rework the model into a solid, printable part.',
    designerSecondary: 'Convert another OBJ file',
  },

  // ---------------------------------------------------------------- OBJ to 3MF
  'obj-to-3mf': {
    meta: {
      title: 'OBJ to 3MF Converter – OBJ for Bambu, Prusa & Orca | Marathon OS',
      description:
        'Convert OBJ to 3MF for Bambu Studio, PrusaSlicer and OrcaSlicer. One object in millimetres, same triangles, no colours. First 2 files free.',
    },
    h1: 'Convert OBJ to 3MF online',
    heroIntro:
      'Turn an .obj model into a .3mf for Bambu Studio, PrusaSlicer, OrcaSlicer and Cura. You get one 3MF object, named after your file, with every triangle from the OBJ. The 3MF declares millimetres, so the OBJ\'s numbers are read as millimetres. Colours, textures and groups are not carried over.',
    badges: ['First 2 conversions free', '.obj to .3mf', 'One object, millimetres'],
    trust: ['Encrypted uploads', 'Files up to 300 MB', 'Deleted automatically within 7 days'],
    uploadHeading: 'Upload your OBJ file',
    uploadHelper: 'One .obj file; the .mtl is not used. Output is a single-object .3mf.',
    dropzoneHead: 'Drag and drop your OBJ file here',
    convertCta: 'Convert OBJ to 3MF',
    samplePrompt: 'No OBJ to hand? Convert the sample OBJ to 3MF. Samples work without signing in.',
    sampleCta: 'Try a sample OBJ',
    benefits: [
      {
        title: 'Unit written in',
        description: 'Unlike STL, a 3MF states its unit. This one says millimetres, so slicers do not have to guess.',
      },
      {
        title: 'Every triangle kept',
        description: 'No reduction and no smoothing. The 3MF holds the same mesh as the OBJ.',
      },
      {
        title: 'Compressed package',
        description: '3MF is a zip-compressed package, so it is usually much smaller than a text OBJ of the same mesh.',
      },
      {
        title: 'Check before slicing',
        description: 'Open the 3MF in the browser viewer to confirm the size and shape.',
        href: '/tools/3mf-file-viewer',
        cta: 'Open 3MF viewer',
      },
    ],
    resourcesEyebrow: 'Before and after converting',
    resourcesHeading: 'Inspect the OBJ, check the 3MF, or get a printable remodel',
    resourcesIntro: 'Nothing is repaired on this route, so a clean OBJ matters.',
    resources: [
      {
        title: 'Check the source OBJ',
        description: 'Look at the size, holes and loose pieces before converting.',
        href: '/tools/obj-file-viewer',
        cta: 'Open OBJ viewer',
      },
      {
        title: 'Inspect the 3MF output',
        description: 'Confirm the object and its size in millimetres.',
        href: '/tools/3mf-file-viewer',
        cta: 'Open 3MF viewer',
      },
      {
        title: 'Model not printable?',
        description: 'A designer can rework a render model into a solid part.',
        href: '/cad-services',
        cta: 'Hire a CAD designer',
      },
    ],
    workflowHeading: 'How to convert OBJ to 3MF online',
    workflowIntro: 'Upload, convert, open in your slicer.',
    workflowSteps: [
      ['Upload the OBJ', 'Choose one .obj file up to 300 MB. Verify your email first for your own files; the sample needs no sign-in.'],
      ['Convert to 3MF', 'The page is already set to 3MF. There is no unit choice on this route: the OBJ numbers are labelled millimetres.'],
      ['Open in your slicer', 'Import the 3MF into Bambu Studio, PrusaSlicer, OrcaSlicer or Cura. Check the size, then split the object if you need separate parts.'],
    ],
    workflowCta: 'Convert OBJ to 3MF',
    behaviorHeading: 'What happens to an OBJ on the way to 3MF',
    behaviorSummary:
      'The OBJ is read as one triangle mesh. Quads are split into triangles and all groups are merged. The mesh is written as a single 3MF object named after your file, with the unit set to millimetres. There is no repair, no hole filling and no reduction. Materials, textures, UVs and colours are not written, so the object arrives uncoloured.',
    behaviorNote: 'An OBJ exported from Blender in metres will open 1000 times too small, because its numbers are labelled millimetres. Scale it in the slicer or export again in millimetres.',
    retainedHeading: 'What carries over',
    changedHeading: 'What is lost or changed',
    retained: [
      'Every triangle, at full density',
      'Positions of all parts relative to each other',
      'The coordinates, labelled as millimetres',
      'Model orientation',
    ],
    changed: [
      'Groups and objects (one 3MF object)',
      'Colours, textures and materials (none written)',
      'UVs, normals and smoothing groups',
      'Quads and n-gons (split into triangles)',
      'Mesh defects stay as they were',
    ],
    comparisonHeading: 'OBJ versus 3MF',
    comparisonIntro: '3MF was designed for printing. OBJ was designed for graphics.',
    comparisonRows: [
      ['Made for', 'Rendering and asset exchange', '3D printing and slicer projects'],
      ['Units', 'None stored', 'Stored; millimetres in files from this converter'],
      ['Size on disk', 'Plain text, often large', 'Zip-compressed package'],
      ['Structure', 'Named groups and objects', 'Objects; one object from this route'],
      ['Appearance', 'Materials and textures via .mtl', 'Can hold colours, but none are written here'],
    ],
    chooseToHeading: 'Convert to 3MF when',
    chooseTo: [
      'You print with Bambu Studio, PrusaSlicer or OrcaSlicer',
      'You want the unit stored in the file',
      'You want a smaller file than the OBJ',
      'Colour is not needed, or you will paint it in the slicer',
    ],
    keepFromHeading: 'Choose another route when',
    keepFrom: [
      'A print service only takes STL: use OBJ to STL',
      'You need each OBJ group as its own 3MF object',
      'You need the texture colours in the print',
      'The model is going to CAD: use OBJ to STEP',
    ],
    checksHeading: 'Check the 3MF before printing',
    checksIntro: 'A few checks in the slicer save a failed print.',
    checks: [
      ['Check the size', 'The 3MF says millimetres. If the model is tiny, the OBJ was in metres; scale by 1000%.'],
      ['Split parts if needed', 'Everything arrives as one object. Use your slicer\'s split command (Split to objects or Split to parts) to separate disconnected pieces.'],
      ['Lay it flat', 'OBJ files from Blender and game tools are often Y-up. Use the slicer\'s lay-on-face tool.'],
      ['Watch for repair warnings', 'This route does not fix holes or flipped faces. Let the slicer repair them, or fix the OBJ first.'],
      ['Apply colours', 'The object is uncoloured. Paint or assign filaments in the slicer.'],
      ['Preview the slices', 'Check thin walls and floating parts in the layer preview.'],
    ],
    troubleHeading: 'OBJ to 3MF troubleshooting',
    troubleIntro: 'Most issues come from scale, merged parts or render-only models.',
    problems: [
      {
        title: 'The model is tiny',
        description: 'Cause: the OBJ was in metres, and the 3MF labels the numbers as millimetres.',
        fix: 'Scale by 1000% in the slicer, or export the OBJ again with a scale of 1000.',
      },
      {
        title: 'All parts are one object',
        description: 'Cause: OBJ groups are merged; the 3MF holds one object.',
        fix: 'Use the slicer\'s split command to separate disconnected parts.',
      },
      {
        title: 'The colours are missing',
        description: 'Cause: no colours or textures are written on this route.',
        fix: 'Paint the model or assign filaments in the slicer.',
      },
      {
        title: 'The slicer finds errors',
        description: 'Cause: holes or flipped faces in the OBJ. Nothing is repaired here.',
        fix: 'Accept the slicer\'s repair, or fix the mesh in Blender or MeshLab first.',
      },
      {
        title: 'Thin parts vanish when sliced',
        description: 'Cause: render and game models often have walls with no thickness.',
        fix: 'Give the walls thickness before converting, or have the model reworked.',
        href: '/cad-services',
      },
    ],
    privacyHeading: 'Your OBJ stays private',
    privacyIntro: PRIVACY_INTRO,
    privacyItems: PRIVACY_ITEMS,
    relatedHeading: 'Related OBJ and 3MF tools',
    relatedIntro: 'Other routes for the same OBJ, and the viewers to check it.',
    relatedTools: [
      OBJ_VIEWER,
      { title: 'Open 3MF viewer', description: 'Check the converted object', href: '/tools/3mf-file-viewer', from: '3MF', viewer: true },
      { title: 'OBJ to STL', description: 'Plain mesh for any slicer', href: '/tools/convert-obj-to-stl', from: 'OBJ', to: 'STL' },
      { title: '3MF to OBJ', description: 'Go the other way', href: '/tools/convert-3mf-to-obj', from: '3MF', to: 'OBJ' },
      { title: 'STL to 3MF', description: 'Same route from STL', href: '/tools/convert-stl-to-3mf', from: 'STL', to: '3MF' },
      DESIGNER_TOOL,
    ],
    popularHeading: 'Other 3MF conversions',
    popularIntro: 'Routes into and out of 3MF.',
    popularCta: 'View all conversion tools',
    popular: [
      { label: 'STEP to 3MF', path: '/step-to-3mf', oneLiner: 'CAD parts to slicer, with names and colours' },
      { label: 'STL to 3MF', path: '/stl-to-3mf', oneLiner: 'Print mesh to 3MF' },
      { label: '3MF to STL', path: '/3mf-to-stl', oneLiner: '3MF to plain STL' },
      { label: 'PLY to 3MF', path: '/ply-to-3mf', oneLiner: 'Scan mesh to 3MF' },
      { label: 'OBJ to STL', path: '/obj-to-stl', oneLiner: 'OBJ to plain STL' },
      { label: '3MF to STEP', path: '/3mf-to-step', oneLiner: '3MF to CAD solid' },
    ],
    designHubHeading: 'Find a print-ready model',
    designHubIntro: 'Search the Marathon OS library for an existing model before fixing a render-only OBJ. Check the licence before printing.',
    faqHeading: 'OBJ to 3MF questions',
    faqIntro: 'Scale, objects, colours, slicers, pricing and privacy.',
    faqs: [
      {
        question: 'Can my slicer open OBJ directly?',
        answer: 'Often, yes: Bambu Studio, PrusaSlicer, OrcaSlicer and Cura all import OBJ. Convert to 3MF when you want a smaller file with the unit stored, or when a service or printer workflow asks for 3MF.',
      },
      {
        question: 'Does the 3MF keep my OBJ colours or textures?',
        answer: 'No. The 3MF object is uncoloured. Textures, materials and vertex colours from the OBJ are not written. Paint the model in your slicer instead.',
      },
      {
        question: 'Will each OBJ group become a separate object?',
        answer: 'No. Everything is merged into one 3MF object named after your file, with parts kept in place. Use the slicer\'s split command to separate disconnected parts.',
      },
      {
        question: 'What unit is the 3MF in?',
        answer: 'Millimetres. The OBJ\'s numbers are copied unchanged and labelled millimetres. If the OBJ came from Blender in metres, the model will be 1000 times too small; scale it in the slicer.',
      },
      {
        question: 'Is the mesh simplified?',
        answer: 'No. Every triangle is kept. Quads and polygons are split into triangles, which does not change the shape.',
      },
      {
        question: 'Does the converter repair the mesh?',
        answer: 'No. Holes and flipped faces stay as they are. Most slicers offer to repair them when you import.',
      },
      {
        question: 'How much does OBJ to 3MF cost?',
        answer: 'The first 2 conversions are free, and sample files are always free. Then pay at download: {{singlePrice}} for one file, or from {{packPrice}} per file with a credit pack.',
      },
      {
        question: 'How long are my files kept?',
        answer: 'The OBJ, the 3MF and the report are deleted automatically within 7 days. They are never added to the public library.',
      },
    ],
    designerTitle: 'Need the model reworked for printing?',
    designerBody:
      'If the OBJ was built for rendering, it may need thickness, closed surfaces and separate parts. A CAD designer can prepare it properly.',
    designerSecondary: 'Convert another OBJ file',
  },

  // ---------------------------------------------------------------- OBJ to 3DM
  'obj-to-3dm': {
    meta: {
      title: 'OBJ to 3DM Converter – OBJ to Rhino 7 Mesh | Marathon OS',
      description:
        'Convert OBJ to a Rhino 7 .3dm file with the model as one mesh object. Opens in Rhino 7 and 8. Same triangles, no NURBS. First 2 files free.',
    },
    h1: 'Convert OBJ to 3DM online',
    heroIntro:
      'Turn an .obj model into a Rhino .3dm file. The result is a Rhino 7 file holding one triangle mesh object, so it opens in Rhino 7 and Rhino 8 and in tools that read 3DM. It is a mesh, not NURBS. If you have Rhino, it can also import OBJ directly; use this route when someone needs a .3dm file.',
    badges: ['First 2 conversions free', '.obj to .3dm', 'Rhino 7 file, one mesh'],
    trust: ['Encrypted uploads', 'Files up to 300 MB', 'Deleted automatically within 7 days'],
    uploadHeading: 'Upload your OBJ file',
    uploadHelper: 'One .obj file; the .mtl is not used. Output is a Rhino 7 .3dm.',
    dropzoneHead: 'Drag and drop your OBJ file here',
    convertCta: 'Convert OBJ to 3DM',
    samplePrompt: 'No OBJ to hand? Convert the sample OBJ to 3DM. Samples work without signing in.',
    sampleCta: 'Try a sample OBJ',
    benefits: [
      {
        title: 'A real .3dm file',
        description: 'For people, PDM systems and upload forms that accept 3DM but not OBJ.',
      },
      {
        title: 'Rhino 7 format',
        description: 'Written as a Rhino 7 file, which Rhino 7 and Rhino 8 both open.',
      },
      {
        title: 'Every triangle kept',
        description: 'No reduction and no smoothing. The mesh object holds the same triangles as the OBJ.',
      },
      {
        title: 'Check it online',
        description: 'Open the 3DM in the browser viewer to confirm the mesh came through.',
        href: '/tools/3dm-file-viewer',
        cta: 'Open 3DM viewer',
      },
    ],
    resourcesEyebrow: 'Before and after converting',
    resourcesHeading: 'Inspect the OBJ, check the 3DM, or get NURBS surfaces',
    resourcesIntro: 'The 3DM holds a mesh. For smooth NURBS surfaces, the model has to be rebuilt.',
    resources: [
      {
        title: 'Check the source OBJ',
        description: 'Look at the shape, size and pieces before converting.',
        href: '/tools/obj-file-viewer',
        cta: 'Open OBJ viewer',
      },
      {
        title: 'Inspect the 3DM output',
        description: 'Confirm the mesh object and its size.',
        href: '/tools/3dm-file-viewer',
        cta: 'Open 3DM viewer',
      },
      {
        title: 'Need NURBS surfaces?',
        description: 'A designer can model clean NURBS surfaces in Rhino using the mesh as a reference.',
        href: '/cad-services',
        cta: 'Hire a CAD designer',
      },
    ],
    workflowHeading: 'How to convert OBJ to 3DM online',
    workflowIntro: 'Upload, convert, open in Rhino.',
    workflowSteps: [
      ['Upload the OBJ', 'Choose one .obj file up to 300 MB. Verify your email first for your own files; the sample needs no sign-in.'],
      ['Convert to 3DM', 'The page is already set to 3DM. There is no unit choice on this route: coordinates are copied unchanged.'],
      ['Open in Rhino', 'Open the .3dm in Rhino 7 or 8. Check the document units against the size you expect, and split the mesh if you need separate parts.'],
    ],
    workflowCta: 'Convert OBJ to 3DM',
    behaviorHeading: 'What happens to an OBJ on the way to 3DM',
    behaviorSummary:
      'The OBJ is read as one triangle mesh. Quads are split into triangles and every group is merged. That mesh is added to a new Rhino file as a single mesh object, and the file is saved in Rhino 7 format. Nothing is repaired, reduced or converted to NURBS. Materials, textures, UVs, colours and group names are not written.',
    behaviorNote: 'The coordinates are copied as they are. Check Rhino\'s document units and scale the mesh if the size is off.',
    retainedHeading: 'What carries over',
    changedHeading: 'What is lost or changed',
    retained: [
      'Every triangle, at full density',
      'The coordinates, unchanged',
      'Model orientation',
      'Positions of all parts',
    ],
    changed: [
      'Groups and objects (one mesh object)',
      'Materials, textures, UVs and colours',
      'Quads and n-gons (split into triangles)',
      'NURBS: none are created',
      'Mesh defects stay as they were',
    ],
    comparisonHeading: 'OBJ versus 3DM',
    comparisonIntro: '3DM can hold NURBS, meshes, layers and more. This route uses it for a mesh only.',
    comparisonRows: [
      ['Made for', 'Mesh exchange between 3D tools', 'Rhino\'s native file'],
      ['Geometry', 'Polygons', 'NURBS, meshes, curves and more; here one mesh'],
      ['Structure', 'Named groups and objects', 'Layers and objects; here one object'],
      ['Units', 'None stored', 'Stored by Rhino; check them after opening'],
      ['Readers', 'Almost every 3D tool', 'Rhino, Grasshopper and 3DM-aware tools'],
    ],
    chooseToHeading: 'Convert to 3DM when',
    chooseTo: [
      'A colleague, client or system asks for .3dm specifically',
      'You do not have Rhino to import the OBJ yourself',
      'A single mesh object is enough for the job',
      'Materials and groups are not needed',
    ],
    keepFromHeading: 'Keep the OBJ when',
    keepFrom: [
      'You have Rhino: import the OBJ there instead',
      'You need NURBS surfaces, which no automatic route gives',
      'Textures and materials must come with the model',
      'The receiver already reads OBJ',
    ],
    checksHeading: 'Check the 3DM in Rhino',
    checksIntro: 'A few checks after opening.',
    checks: [
      ['Check the size', 'Use Distance or BoundingBox on a known feature. Scale the mesh if the OBJ was in a different unit from the Rhino document.'],
      ['Check which way is up', 'OBJ files from Blender and game tools are often Y-up. Rotate 90 degrees about X if the model lies on its back.'],
      ['Split the mesh if needed', 'Everything is one mesh object. Use SplitDisjointMesh to get the separate pieces back.'],
      ['Look for open edges', 'Use ShowEdges with naked edges on. Nothing was repaired during conversion.'],
      ['Reassign materials', 'The mesh has no materials. Apply them in Rhino if you need to render.'],
      ['Confirm it is a mesh', 'The object type is Mesh. Commands that need NURBS surfaces will not work on it directly.'],
    ],
    troubleHeading: 'OBJ to 3DM troubleshooting',
    troubleIntro: 'Typical issues when opening the converted file in Rhino.',
    problems: [
      {
        title: 'The model is the wrong size',
        description: 'Cause: OBJ has no units, and the numbers were copied as they are.',
        fix: 'Scale the mesh in Rhino (Scale command) to match the original unit.',
      },
      {
        title: 'All pieces are one object',
        description: 'Cause: every OBJ group is merged into one mesh object.',
        fix: 'Run SplitDisjointMesh, or import the OBJ in Rhino directly.',
      },
      {
        title: 'You cannot fillet or trim it',
        description: 'Cause: it is a mesh, not a NURBS surface or polysurface.',
        fix: 'Use mesh tools, try QuadRemesh then ToSubD for organic shapes, or have surfaces modelled.',
        href: '/cad-services',
      },
      {
        title: 'Materials are missing',
        description: 'Cause: the .mtl file and textures are not read or written.',
        fix: 'Apply materials in Rhino, or import the OBJ directly in Rhino with its .mtl.',
      },
      {
        title: 'An older Rhino will not open it',
        description: 'Cause: the file is saved in Rhino 7 format.',
        fix: 'Open it in Rhino 7 or 8 and use Save As to save a copy for the older version.',
      },
    ],
    privacyHeading: 'Your OBJ stays private',
    privacyIntro: PRIVACY_INTRO,
    privacyItems: PRIVACY_ITEMS,
    relatedHeading: 'Related OBJ and 3DM tools',
    relatedIntro: 'Other routes for the same OBJ, and the viewers to check it.',
    relatedTools: [
      OBJ_VIEWER,
      { title: 'Open 3DM viewer', description: 'Check the converted file', href: '/tools/3dm-file-viewer', from: '3DM', viewer: true },
      { title: '3DM to OBJ', description: 'Go the other way', href: '/tools/convert-3dm-to-obj', from: '3DM', to: 'OBJ' },
      { title: 'OBJ to STEP', description: 'Solid with fitted faces for CAD', href: '/tools/convert-obj-to-step', from: 'OBJ', to: 'STEP' },
      { title: 'OBJ to IGES', description: 'Group-by-group IGES', href: '/tools/convert-obj-to-iges', from: 'OBJ', to: 'IGES' },
      DESIGNER_TOOL,
    ],
    popularHeading: 'Other Rhino conversions',
    popularIntro: 'Routes into and out of 3DM.',
    popularCta: 'View all conversion tools',
    popular: [
      { label: 'STEP to 3DM', path: '/step-to-3dm', oneLiner: 'CAD solid to Rhino mesh' },
      { label: 'STL to 3DM', path: '/stl-to-3dm', oneLiner: 'Print mesh to Rhino' },
      { label: '3DM to STEP', path: '/3dm-to-step', oneLiner: 'Rhino to CAD exchange' },
      { label: '3DM to OBJ', path: '/3dm-to-obj', oneLiner: 'Rhino to mesh' },
      { label: 'PLY to 3DM', path: '/ply-to-3dm', oneLiner: 'Scan mesh to Rhino' },
      { label: 'IGES to 3DM', path: '/iges-to-3dm', oneLiner: 'IGES to Rhino mesh' },
    ],
    designHubHeading: 'Looking for an existing model?',
    designHubIntro: 'Search the Marathon OS library before rebuilding a mesh. Check dimensions and licence before using any download.',
    faqHeading: 'OBJ to 3DM questions',
    faqIntro: 'Rhino versions, NURBS, units, groups, pricing and privacy.',
    faqs: [
      {
        question: 'Rhino can open OBJ. Why convert?',
        answer: 'If you have Rhino, importing the OBJ directly is usually the better choice, because Rhino\'s importer offers options for groups and materials. This converter is for when you need to hand over a .3dm file and do not have Rhino, or a system only accepts 3DM.',
      },
      {
        question: 'Will I get NURBS surfaces?',
        answer: 'No. The 3DM holds one triangle mesh object, the same triangles as the OBJ. Turning a mesh into clean NURBS surfaces needs manual modelling.',
      },
      {
        question: 'Which Rhino versions open the file?',
        answer: 'It is saved as a Rhino 7 file, so Rhino 7 and Rhino 8 open it. For an older Rhino, open it in 7 or 8 and save a copy in the older version.',
      },
      {
        question: 'Are my OBJ groups kept as layers or objects?',
        answer: 'No. Everything is merged into one mesh object. In Rhino, SplitDisjointMesh separates pieces that are not connected.',
      },
      {
        question: 'What about units?',
        answer: 'OBJ stores no units, and the coordinates are copied unchanged. After opening, check the Rhino document units and scale the mesh if needed.',
      },
      {
        question: 'Are textures and materials kept?',
        answer: 'No. The .mtl file, textures, UVs and colours are not used. Apply materials in Rhino.',
      },
      {
        question: 'How much does OBJ to 3DM cost?',
        answer: 'Your first 2 conversions are free, and sample files are always free. Then pay at download: {{singlePrice}} for one file, or from {{packPrice}} per file with a credit pack.',
      },
    ],
    designerTitle: 'Need clean NURBS surfaces?',
    designerBody:
      'A mesh in a 3DM file is still a mesh. A CAD designer can model proper NURBS surfaces and solids in Rhino from your OBJ.',
    designerSecondary: 'Convert another OBJ file',
  },

  // ---------------------------------------------------------------- OBJ to PLY
  'obj-to-ply': {
    meta: {
      title: 'OBJ to PLY Converter – OBJ for MeshLab & Open3D | Marathon OS',
      description:
        'Convert OBJ to PLY for MeshLab, CloudCompare and Open3D. Same triangles, no repair or reduction; colours and UVs are dropped. First 2 files free.',
    },
    h1: 'Convert OBJ to PLY online',
    heroIntro:
      'Turn an .obj mesh into a .ply file for MeshLab, CloudCompare, Open3D and other mesh-processing tools. The triangles are kept as they are, with no repair and no reduction. All groups end up in one mesh. Colours, textures and UVs are not carried over, so the PLY holds geometry only.',
    badges: ['First 2 conversions free', '.obj to .ply', 'Same triangles, geometry only'],
    trust: ['Encrypted uploads', 'Files up to 300 MB', 'Deleted automatically within 7 days'],
    uploadHeading: 'Upload your OBJ file',
    uploadHelper: 'One .obj file; the .mtl is not used. Output is .ply.',
    dropzoneHead: 'Drag and drop your OBJ file here',
    convertCta: 'Convert OBJ to PLY',
    samplePrompt: 'No OBJ to hand? Convert the sample OBJ to PLY. Samples work without signing in.',
    sampleCta: 'Try a sample OBJ',
    benefits: [
      {
        title: 'For mesh and scan tools',
        description: 'PLY is a common format in MeshLab, CloudCompare, Open3D and research code.',
      },
      {
        title: 'Nothing reduced',
        description: 'Every triangle in the OBJ reaches the PLY, so measurements and comparisons use the full mesh.',
      },
      {
        title: 'Free mesh report',
        description: 'When produced, the report checks source and output for watertightness, manifold edges and degenerate triangles.',
      },
      {
        title: 'Check it online',
        description: 'Open the PLY in the browser viewer before loading it into your pipeline.',
        href: '/tools/ply-file-viewer',
        cta: 'Open PLY viewer',
      },
    ],
    resourcesEyebrow: 'Before and after converting',
    resourcesHeading: 'Inspect the OBJ, check the PLY, or get a CAD model',
    resourcesIntro: 'The PLY is a straight copy of the OBJ geometry. Check both ends.',
    resources: [
      {
        title: 'Check the source OBJ',
        description: 'Look at the mesh, its size and any holes before converting.',
        href: '/tools/obj-file-viewer',
        cta: 'Open OBJ viewer',
      },
      {
        title: 'Inspect the PLY output',
        description: 'Confirm the mesh came through intact.',
        href: '/tools/ply-file-viewer',
        cta: 'Open PLY viewer',
      },
      {
        title: 'Need a CAD model from the scan?',
        description: 'A designer can model a clean CAD part from scan data.',
        href: '/cad-services',
        cta: 'Hire a CAD designer',
      },
    ],
    workflowHeading: 'How to convert OBJ to PLY online',
    workflowIntro: 'Upload, convert, load into your tool.',
    workflowSteps: [
      ['Upload the OBJ', 'Choose one .obj file up to 300 MB. Verify your email first for your own files; the sample needs no sign-in.'],
      ['Convert to PLY', 'The page is already set to PLY. There is no unit choice on this route: coordinates are copied unchanged.'],
      ['Load and check', 'Open the PLY in MeshLab, CloudCompare or Open3D. Confirm the face count looks right for your OBJ.'],
    ],
    workflowCta: 'Convert OBJ to PLY',
    behaviorHeading: 'What happens to an OBJ on the way to PLY',
    behaviorSummary:
      'The OBJ is read as one triangle mesh. Quads and polygons are split into triangles, and all groups are merged into one mesh. The mesh is passed through an STL step and written as PLY. There is no repair, no reduction and no rescaling. Because of the STL step, colours, UVs and textures cannot come through, even though PLY itself can store vertex colours. An OBJ with vertices but no faces (a point cloud) is first turned into a surface by Poisson reconstruction.',
    behaviorNote: 'If you need per-vertex colour in the PLY, export it from the tool that made the OBJ (MeshLab or Blender) instead.',
    retainedHeading: 'What carries over',
    changedHeading: 'What is lost or changed',
    retained: [
      'Every triangle, at full density',
      'The coordinates, unchanged',
      'Model orientation',
      'Holes and defects, as they were',
    ],
    changed: [
      'Vertex colours (PLY could hold them; this route does not)',
      'Textures, UVs and MTL materials',
      'Normals and smoothing groups',
      'Groups and objects (one mesh)',
      'Quads and n-gons (split into triangles)',
    ],
    comparisonHeading: 'OBJ versus PLY',
    comparisonIntro: 'Both are general meshes. PLY is favoured by scan and research tools.',
    comparisonRows: [
      ['Common in', 'Blender, games, rendering, asset stores', 'MeshLab, CloudCompare, Open3D, research code'],
      ['Extra data', 'UVs, materials via .mtl, groups', 'Per-vertex properties such as colour (not written here)'],
      ['Faces', 'Triangles, quads and n-gons', 'Any polygon; triangles from this route'],
      ['Units', 'None stored', 'None stored'],
      ['Point clouds', 'Possible but uncommon', 'Very common'],
    ],
    chooseToHeading: 'Convert to PLY when',
    chooseTo: [
      'Your tool or script reads PLY more reliably than OBJ',
      'You compare meshes in CloudCompare or MeshLab',
      'You feed an Open3D or research pipeline',
      'Geometry is all you need',
    ],
    keepFromHeading: 'Keep the OBJ when',
    keepFrom: [
      'Colours, UVs or textures must stay with the mesh',
      'The tool already reads OBJ',
      'You need named groups kept apart',
      'The model is heading for a renderer or game engine',
    ],
    checksHeading: 'Check the PLY before processing',
    checksIntro: 'Quick checks in MeshLab or CloudCompare.',
    checks: [
      ['Compare face counts', 'The PLY face count should match the OBJ\'s triangle count, with each quad counted as two.'],
      ['Check the scale', 'Coordinates are copied unchanged. A Blender OBJ in metres stays in metres.'],
      ['Check which way is up', 'OBJ files from Blender are often Y-up; scan tools may expect Z-up.'],
      ['Look for holes', 'Nothing is repaired. Use MeshLab or CloudCompare to find open edges.'],
      ['Separate pieces if needed', 'Groups are merged. Split by connected components in MeshLab to separate them.'],
      ['Check normals', 'Stored OBJ normals are not carried over. Let your tool compute them again if it needs them.'],
    ],
    troubleHeading: 'OBJ to PLY troubleshooting',
    troubleIntro: 'Common issues when the PLY reaches your tool.',
    problems: [
      {
        title: 'The colours are gone',
        description: 'Cause: the route goes through STL, which has no colour, so vertex colours and textures are dropped.',
        fix: 'Export PLY with colour from MeshLab or Blender directly.',
      },
      {
        title: 'Shading looks faceted',
        description: 'Cause: stored OBJ normals and smoothing groups are not carried over.',
        fix: 'Recompute vertex normals in MeshLab or Open3D.',
      },
      {
        title: 'The scale is wrong',
        description: 'Cause: OBJ and PLY both store plain numbers; the original unit carries over silently.',
        fix: 'Scale in your tool, for example with a transform filter in MeshLab.',
      },
      {
        title: 'Pieces are merged',
        description: 'Cause: OBJ groups become one mesh.',
        fix: 'Split by connected components in MeshLab or CloudCompare.',
      },
      {
        title: 'The point cloud came out as a surface',
        description: 'Cause: an OBJ with no faces is rebuilt into a surface before conversion.',
        fix: 'If you wanted points only, export PLY from your scan software instead.',
      },
    ],
    privacyHeading: 'Your OBJ stays private',
    privacyIntro: PRIVACY_INTRO,
    privacyItems: PRIVACY_ITEMS,
    relatedHeading: 'Related OBJ and PLY tools',
    relatedIntro: 'Other routes for the same OBJ, and the viewers to check it.',
    relatedTools: [
      OBJ_VIEWER,
      { title: 'Open PLY viewer', description: 'Check the converted mesh', href: '/tools/ply-file-viewer', from: 'PLY', viewer: true },
      { title: 'PLY to OBJ', description: 'Go the other way', href: '/tools/convert-ply-to-obj', from: 'PLY', to: 'OBJ' },
      { title: 'OBJ to OFF', description: 'Plain mesh for CGAL and libigl', href: '/tools/convert-obj-to-off', from: 'OBJ', to: 'OFF' },
      { title: 'OBJ to STL', description: 'Mesh for printing', href: '/tools/convert-obj-to-stl', from: 'OBJ', to: 'STL' },
      DESIGNER_TOOL,
    ],
    popularHeading: 'Other PLY conversions',
    popularIntro: 'Routes into and out of PLY.',
    popularCta: 'View all conversion tools',
    popular: [
      { label: 'STL to PLY', path: '/stl-to-ply', oneLiner: 'Print mesh to PLY' },
      { label: 'STEP to PLY', path: '/step-to-ply', oneLiner: 'CAD solid to PLY mesh' },
      { label: 'PLY to OBJ', path: '/ply-to-obj', oneLiner: 'PLY to OBJ' },
      { label: 'PLY to STL', path: '/ply-to-stl', oneLiner: 'Scan to print mesh' },
      { label: 'PLY to STEP', path: '/ply-to-step', oneLiner: 'Scan to CAD solid' },
      { label: 'OBJ to OFF', path: '/obj-to-off', oneLiner: 'OBJ to OFF' },
    ],
    designHubHeading: 'Looking for an existing model?',
    designHubIntro: 'Search the Marathon OS library for CAD models. Check dimensions and licence before using any download.',
    faqHeading: 'OBJ to PLY questions',
    faqIntro: 'Colours, quality, scale, point clouds, pricing and privacy.',
    faqs: [
      {
        question: 'Does the PLY keep my OBJ\'s colours?',
        answer: 'No. The conversion passes through an STL step, which has no colour, so vertex colours, textures and UVs are dropped. The PLY holds geometry only.',
      },
      {
        question: 'Is any geometry lost?',
        answer: 'No. Every triangle is kept and nothing is reduced. Quads and polygons are split into triangles, which keeps the shape.',
      },
      {
        question: 'Is the mesh repaired?',
        answer: 'No. Holes, flipped faces and loose pieces stay exactly as they were. MeshLab and Open3D have tools to clean them.',
      },
      {
        question: 'What happens to multiple groups?',
        answer: 'They become one mesh, with every piece in its original position. Split by connected components if you need them apart.',
      },
      {
        question: 'My OBJ is a point cloud. What do I get?',
        answer: 'An OBJ with vertices but no faces is turned into a surface with Poisson reconstruction, then written as PLY. Check the surface closely; if you only want the points, export PLY from your scan software.',
      },
      {
        question: 'What units does the PLY use?',
        answer: 'The same as the OBJ. Neither format stores a unit, and the coordinates are copied unchanged.',
      },
      {
        question: 'How much does OBJ to PLY cost?',
        answer: 'The first 2 conversions are free, and sample files are always free. Then pay at download: {{singlePrice}} for one file, or from {{packPrice}} per file with a credit pack.',
      },
    ],
    designerTitle: 'Need a CAD model from your mesh?',
    designerBody:
      'A PLY is still a mesh. A CAD designer can model a clean, editable part from scan or mesh data.',
    designerSecondary: 'Convert another OBJ file',
  },

  // ---------------------------------------------------------------- OBJ to OFF
  'obj-to-off': {
    meta: {
      title: 'OBJ to OFF Converter – OBJ for CGAL & libigl | Marathon OS',
      description:
        'Convert OBJ to an OFF mesh for CGAL, libigl, Open3D and MeshLab. Triangles only, no repair or reduction; materials dropped. First 2 files free.',
    },
    h1: 'Convert OBJ to OFF online',
    heroIntro:
      'Turn an .obj model into an .off file for geometry-processing libraries and research code: CGAL, libigl, Open3D, MeshLab and Geomview. OFF stores just vertices and faces, which is often all those tools want. The triangles are kept as they are; groups, materials, UVs and normals are left behind.',
    badges: ['First 2 conversions free', '.obj to .off', 'Vertices and triangles only'],
    trust: ['Encrypted uploads', 'Files up to 300 MB', 'Deleted automatically within 7 days'],
    uploadHeading: 'Upload your OBJ file',
    uploadHelper: 'One .obj file; the .mtl is not used. Output is .off.',
    dropzoneHead: 'Drag and drop your OBJ file here',
    convertCta: 'Convert OBJ to OFF',
    samplePrompt: 'No OBJ to hand? Convert the sample OBJ to OFF. Samples work without signing in.',
    sampleCta: 'Try a sample OBJ',
    benefits: [
      {
        title: 'Clean input for algorithms',
        description: 'No UVs, normals, groups or material lines to trip a parser. Just vertices and triangles.',
      },
      {
        title: 'Triangles only',
        description: 'Quads and n-gons are split into triangles, which many geometry libraries expect.',
      },
      {
        title: 'Nothing reduced',
        description: 'Every triangle from the OBJ reaches the OFF. No repair, no smoothing.',
      },
      {
        title: 'Check it online',
        description: 'Open the OFF in the browser viewer before you load it in code.',
        href: '/tools/off-file-viewer',
        cta: 'Open OFF viewer',
      },
    ],
    resourcesEyebrow: 'Before and after converting',
    resourcesHeading: 'Inspect the OBJ, check the OFF, or get a CAD model',
    resourcesIntro: 'The OFF holds the OBJ geometry as it is, defects included.',
    resources: [
      {
        title: 'Check the source OBJ',
        description: 'Look at the mesh and its holes before converting.',
        href: '/tools/obj-file-viewer',
        cta: 'Open OBJ viewer',
      },
      {
        title: 'Inspect the OFF output',
        description: 'Confirm the mesh came through intact.',
        href: '/tools/off-file-viewer',
        cta: 'Open OFF viewer',
      },
      {
        title: 'Need a CAD model?',
        description: 'A designer can turn a mesh into an editable CAD part.',
        href: '/cad-services',
        cta: 'Hire a CAD designer',
      },
    ],
    workflowHeading: 'How to convert OBJ to OFF online',
    workflowIntro: 'Upload, convert, load in your library.',
    workflowSteps: [
      ['Upload the OBJ', 'Choose one .obj file up to 300 MB. Verify your email first for your own files; the sample needs no sign-in.'],
      ['Convert to OFF', 'The page is already set to OFF. There is no unit choice on this route: coordinates are copied unchanged.'],
      ['Load and check', 'Read the OFF with CGAL, libigl, Open3D or MeshLab. Check that the face count is what you expect.'],
    ],
    workflowCta: 'Convert OBJ to OFF',
    behaviorHeading: 'What happens to an OBJ on the way to OFF',
    behaviorSummary:
      'The OBJ is read as one triangle mesh. Quads and polygons are split into triangles, and every group is merged into a single mesh. The mesh passes through an STL step and is written as OFF: a vertex list and a triangle list. Nothing is repaired, reduced or rescaled. Materials, textures, UVs, normals and colours are dropped.',
    behaviorNote: 'Many geometry algorithms need a closed, manifold mesh. This route does not make one, so check the OFF before running them.',
    retainedHeading: 'What carries over',
    changedHeading: 'What is lost or changed',
    retained: [
      'Every triangle, at full density',
      'The coordinates, unchanged',
      'Model orientation',
      'Holes and non-manifold edges, as they were',
    ],
    changed: [
      'Groups and objects (one mesh)',
      'Quads and n-gons (split into triangles)',
      'Normals and smoothing groups',
      'Textures, UVs, materials and colours',
    ],
    comparisonHeading: 'OBJ versus OFF',
    comparisonIntro: 'OFF is a bare-minimum mesh format, which is exactly why geometry code likes it.',
    comparisonRows: [
      ['Common in', 'Blender, games, rendering', 'CGAL, libigl, Geomview, research datasets'],
      ['Contents', 'Vertices, faces, UVs, normals, groups, .mtl link', 'Vertices and faces'],
      ['Faces', 'Triangles, quads and n-gons', 'Any polygon; triangles from this route'],
      ['Units', 'None stored', 'None stored'],
      ['Parsing', 'Many optional record types', 'A header, counts and two lists'],
    ],
    chooseToHeading: 'Convert to OFF when',
    chooseTo: [
      'Your CGAL, libigl or research code reads OFF',
      'You want a triangle-only mesh with nothing extra',
      'You are building a dataset in OFF',
      'Groups and appearance are not needed',
    ],
    keepFromHeading: 'Keep the OBJ when',
    keepFrom: [
      'UVs, normals or materials matter',
      'The tool already reads OBJ',
      'Named groups must stay separate',
      'You want to keep quads for modelling',
    ],
    checksHeading: 'Check the OFF before running algorithms',
    checksIntro: 'Geometry code is strict. These checks avoid confusing failures.',
    checks: [
      ['Compare counts', 'The OFF face count should equal the OBJ\'s triangle count, with each quad counted as two.'],
      ['Check manifoldness', 'Nothing is repaired. Use CGAL\'s or libigl\'s checks, or MeshLab, to find non-manifold edges and holes.'],
      ['Look for zero-area triangles', 'Degenerate triangles in the OBJ are not removed on this route, and some algorithms fail on them.'],
      ['Check the scale', 'Coordinates are copied unchanged. Normalise in code if your method expects a unit box.'],
      ['Check orientation', 'Face winding is not corrected. Reorient faces if your algorithm needs outward normals.'],
      ['Separate components', 'All groups are one mesh. Split by connected components if needed.'],
    ],
    troubleHeading: 'OBJ to OFF troubleshooting',
    troubleIntro: 'Common issues when the OFF reaches your code.',
    problems: [
      {
        title: 'An algorithm rejects the mesh as non-manifold',
        description: 'Cause: the OBJ had holes or non-manifold edges, and this route does not repair them.',
        fix: 'Clean the mesh in MeshLab, or use CGAL\'s polygon mesh repair functions before running the algorithm.',
      },
      {
        title: 'A computation fails on degenerate faces',
        description: 'Cause: zero-area triangles from the OBJ are passed through unchanged.',
        fix: 'Remove zero-area faces in MeshLab or in code before processing.',
      },
      {
        title: 'Normals point inwards',
        description: 'Cause: inconsistent face winding in the OBJ is passed through.',
        fix: 'Reorient faces consistently, for example with MeshLab or CGAL\'s orientation functions.',
      },
      {
        title: 'Groups are merged',
        description: 'Cause: the OFF from this route holds a single mesh.',
        fix: 'Split by connected components, or export each group separately from the source tool.',
      },
      {
        title: 'Materials and UVs are missing',
        description: 'Cause: OFF does not carry them, and they are not read from the OBJ.',
        fix: 'Keep the OBJ for anything that needs appearance data.',
      },
    ],
    privacyHeading: 'Your OBJ stays private',
    privacyIntro: PRIVACY_INTRO,
    privacyItems: PRIVACY_ITEMS,
    relatedHeading: 'Related OBJ and OFF tools',
    relatedIntro: 'Other routes for the same OBJ, and the viewers to check it.',
    relatedTools: [
      OBJ_VIEWER,
      { title: 'Open OFF viewer', description: 'Check the converted mesh', href: '/tools/off-file-viewer', from: 'OFF', viewer: true },
      { title: 'OFF to OBJ', description: 'Go the other way', href: '/tools/convert-off-to-obj', from: 'OFF', to: 'OBJ' },
      { title: 'OBJ to PLY', description: 'Mesh for MeshLab and Open3D', href: '/tools/convert-obj-to-ply', from: 'OBJ', to: 'PLY' },
      { title: 'OBJ to STL', description: 'Mesh for printing', href: '/tools/convert-obj-to-stl', from: 'OBJ', to: 'STL' },
      DESIGNER_TOOL,
    ],
    popularHeading: 'Other OFF conversions',
    popularIntro: 'Routes into and out of OFF.',
    popularCta: 'View all conversion tools',
    popular: [
      { label: 'STL to OFF', path: '/stl-to-off', oneLiner: 'Print mesh to OFF' },
      { label: 'STEP to OFF', path: '/step-to-off', oneLiner: 'CAD solid to OFF mesh' },
      { label: 'OFF to OBJ', path: '/off-to-obj', oneLiner: 'OFF to OBJ' },
      { label: 'OFF to STL', path: '/off-to-stl', oneLiner: 'OFF to print mesh' },
      { label: 'PLY to OFF', path: '/ply-to-off', oneLiner: 'PLY to OFF' },
      { label: 'OBJ to PLY', path: '/obj-to-ply', oneLiner: 'OBJ to PLY' },
    ],
    designHubHeading: 'Looking for an existing model?',
    designHubIntro: 'Search the Marathon OS library for CAD models. Check dimensions and licence before using any download.',
    faqHeading: 'OBJ to OFF questions',
    faqIntro: 'Faces, topology, groups, scale, pricing and privacy.',
    faqs: [
      {
        question: 'Will quads stay quads in the OFF?',
        answer: 'No. OFF can store polygons, but this route splits every quad and n-gon into triangles. Most geometry libraries want triangles anyway.',
      },
      {
        question: 'Is the mesh made manifold or watertight?',
        answer: 'No. Nothing is repaired. Holes and non-manifold edges in the OBJ appear in the OFF. Check before running algorithms that need a closed mesh.',
      },
      {
        question: 'What happens to UVs, normals and materials?',
        answer: 'They are dropped. The OFF has vertices and triangles only.',
      },
      {
        question: 'Are OBJ groups kept?',
        answer: 'No. All groups become one mesh, with every piece in place. Split by connected components if you need them apart.',
      },
      {
        question: 'Are the coordinates changed?',
        answer: 'No. They are copied as they are. Neither OBJ nor OFF stores a unit.',
      },
      {
        question: 'Is there a size or triangle limit?',
        answer: 'Uploads can be up to 300 MB. There is no triangle limit on this route, and nothing is reduced.',
      },
      {
        question: 'How much does OBJ to OFF cost?',
        answer: 'Your first 2 conversions are free, and sample files are always free. Then pay at download: {{singlePrice}} for one file, or from {{packPrice}} per file with a credit pack.',
      },
    ],
    designerTitle: 'Need a CAD model from your mesh?',
    designerBody:
      'An OFF file is ideal for algorithms, not for engineering changes. A CAD designer can model an editable part from the mesh.',
    designerSecondary: 'Convert another OBJ file',
  },
}
