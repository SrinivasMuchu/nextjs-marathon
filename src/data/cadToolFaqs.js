/**
 * CAD tool FAQ content (converter + viewer). Import from Server or Client components.
 * Edit this file to change questions/answers sitewide for those pages.
 */

import { getUniquePairPage } from '@/data/converterPairUniquePages'
import { THREE_MF_PAIR_FAQS } from '@/data/threeMfPairFaqs'
import { getUniqueViewerPage } from '@/data/viewerUniquePages'
import { applyConverterFreePlanText } from '@/lib/converterPricing'

function parseConversionParams(conversionParams) {
  if (!conversionParams || typeof conversionParams !== 'string') return { from: '', to: '' };
  const segment = conversionParams.split('/').filter(Boolean).pop() || conversionParams;
  const parts = segment.split(/-to-|_to_|_/i);
  const from = (parts[0] || '').replace(/\.\w+$/, '');
  const to = (parts[1] || '').replace(/\.\w+$/, '');
  return { from, to };
}

const FORMAT_EXTENSIONS = {
  step: '.step or .stp',
  stp: '.step or .stp',
  iges: '.igs or .iges',
  igs: '.igs or .iges',
  stl: '.stl',
  obj: '.obj',
  ply: '.ply',
  off: '.off',
  brep: '.brp or .brep',
  brp: '.brp or .brep',
  '3dm': '.3dm',
  '3mf': '.3mf',
  dwg: '.dwg',
  dxf: '.dxf',
};

function getFormatExtensions(format) {
  const key = String(format || '').toLowerCase();
  return FORMAT_EXTENSIONS[key] || `.${key}`;
}

const WHY_CONVERT_HINTS = {
  'stl-step': 'STL mesh files are ideal for 3D printing but hard to edit in CAD. Converting STL to STEP gives you a solid model you can modify, dimension, and use in manufacturing workflows.',
  'step-stl': 'STEP is the standard exchange format for CAD. Converting STEP to STL creates a mesh file ready for 3D printing, slicing, and rapid prototyping.',
  'iges-step': 'IGES is a legacy surface-based format. Converting IGES to STEP improves compatibility with modern CAD systems and downstream manufacturing tools.',
  'step-iges': 'Converting STEP to IGES helps share models with older CAD systems or suppliers that still require IGES exchange files.',
  'obj-stl': 'OBJ meshes are common in rendering pipelines. Converting OBJ to STL prepares your model for 3D printing and slicer software.',
  'stl-obj': 'Converting STL to OBJ can help when you need a widely supported mesh format for rendering, game engines, or visualization tools.',
  'dwg-dxf': 'DWG is AutoCAD’s native format. Converting DWG to DXF improves interoperability with other 2D CAD and CAM tools.',
  'dxf-dwg': 'Converting DXF to DWG is useful when you need a native AutoCAD file from a neutral 2D exchange format.',
  'step-3dm': 'STEP is the standard CAD exchange format. Converting STEP to 3DM produces a Rhino-compatible mesh you can open in Rhinoceros without a STEP import plugin.',
  '3dm-step': 'Converting 3DM to STEP helps move Rhino models into CAD/CAM and manufacturing workflows that expect STEP exchange files.',
  'stl-3dm': 'Converting STL to 3DM lets you bring printable meshes into Rhino for surfacing, editing, and visualization.',
  '3dm-stl': 'Converting 3DM to STL prepares Rhino models for 3D printing, slicing, and mesh-based review.',
  'step-3mf': 'Converting STEP to 3MF gives slicers such as PrusaSlicer, Bambu Studio, OrcaSlicer and Cura a print file with units, and each solid becomes its own named, coloured object.',
  '3mf-step': 'Converting 3MF to STEP moves a print file into CAD tools that expect a neutral exchange format. The mesh becomes faceted geometry; it does not recover the original feature history.',
  'stl-3mf': 'Converting STL to 3MF adds a declared unit to the mesh, so modern slicers open the part at the right size.',
  '3mf-stl': 'Converting 3MF to STL is useful when a print service or older slicer only accepts STL. Colours and object names are not kept, because STL cannot store them.',
};

function getWhyConvertAnswer(from, to) {
  const key = `${from}-${to}`.toLowerCase();
  if (WHY_CONVERT_HINTS[key]) return WHY_CONVERT_HINTS[key];
  const fromUpper = from.toUpperCase();
  const toUpper = to.toUpperCase();
  return `Converting ${fromUpper} to ${toUpper} moves CAD data between tools, suppliers, and workflows without installing desktop software. Marathon OS runs the conversion in the cloud; you upload the ${fromUpper} file and download the ${toUpper} result when it is ready.`;
}

const STEP_TO_3DM_FAQS = [
  {
    question: 'How do I convert a STEP file to 3DM?',
    answer: "Upload your .step or .stp file to the converter at the top of this page and download a Rhino 7 .3dm with the model as one mesh in millimetres. If you have Rhino and need NURBS, open the STEP in Rhino instead; that's free if you already own Rhino. Marathon OS is the paid route: first 2 files free, then {{price}}1 credit per file.",
  },
  {
    question: 'Will the 3DM have NURBS surfaces?',
    answer: 'No. Our STEP to 3DM conversion writes a triangle mesh, not NURBS. For editable NURBS, open the STEP in Rhino: Rhino imports STEP as NURBS surfaces and polysurfaces.',
  },
  {
    question: 'Can Rhino open STEP files directly?',
    answer: "Yes. Rhino opens and imports .step and .stp files as NURBS surfaces and polysurfaces. If you have Rhino, that's the better route for geometry you want to edit.",
  },
  {
    question: 'Is the Marathon OS STEP to 3DM converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert STP to 3DM?',
    answer: 'Yes. .stp is the short extension for STEP; both convert the same way.',
  },
  {
    question: 'Which Rhino versions open the file?',
    answer: "It's a Rhino 7 file, so Rhino 7 and Rhino 8 open it. Rhino 6 and earlier can't open Rhino 7 files.",
  },
  {
    question: 'What units does the 3DM use?',
    answer: "Coordinates are written in millimetres. The converter doesn't set the file's unit setting itself, so if the part opens at the wrong size in Rhino, set the document's model units to millimetres.",
  },
  {
    question: 'Can I edit the mesh in Rhino?',
    answer: "You can move, scale, cut and join it with Rhino's mesh tools. MeshToNURB turns each triangle into a flat surface, which isn't the same as the original NURBS geometry.",
  },
  {
    question: 'Will the assembly stay in separate parts?',
    answer: 'Every part keeps its assembled position, merged into one mesh object without part names, layers or colours.',
  },
  {
    question: 'What mesh settings does the converter use?',
    answer: "A 0.15 mm chord tolerance and about 29° between neighbouring triangles, the same as our STEP to STL converter. There are no quality presets. If any face won't mesh at that setting, the whole model is meshed again slightly coarser; if that mesher fails, a fallback mesher runs from 1.0 mm and its mesh is usually reduced to about 100,000 triangles. Large, mostly flat-faced STEP files (2,000 faces or more, almost all flat) go through a faster reader instead: flat faces are kept as they are, curved faces are meshed at about 1.0 mm, and the mesh can be reduced to about 100,000 triangles. The quality report names the setting that ran. Need a finer mesh? Export from your CAD program at a smaller deviation.",
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. Your conversion comes with a free quality report (PDF) with 12 checks, including the mesh setting used, the triangle count, a bounding-box match with the STEP, the surface-area ratio, missing area, whether the mesh is watertight and the number of bodies.',
  },
  {
    question: 'Which STEP versions are supported?',
    answer: 'STEP files from any CAD program that writes AP203, AP214 or AP242, as .step or .stp, up to 300 MB.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'Are my STEP files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const STEP_TO_3MF_FAQS = [
  {
    question: 'How do I convert a STEP file to 3MF?',
    answer: "Upload your .step or .stp file to the converter at the top of this page and download a 3MF with one object per part, in millimetres. Bambu Studio, PrusaSlicer and OrcaSlicer can also import STEP themselves. Marathon OS is the paid route if your slicer can't: first 2 files free, then {{price}}1 credit per file.",
  },
  {
    question: 'Is the Marathon OS STEP to 3MF converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert STP to 3MF?',
    answer: 'Yes. .stp is the short extension for STEP; both convert the same way.',
  },
  {
    question: 'Will each part be a separate object?',
    answer: 'Yes. Each solid in the STEP becomes its own object in the 3MF, in its assembled position, so you can arrange or assign filaments per part. Large, mostly flat-faced STEP files come through as one uncoloured object instead. Solids are written; loose surfaces may be left out.',
  },
  {
    question: 'Will colours carry over?',
    answer: "They can. When the STEP has colours, each part can take its STEP colour as a 3MF display colour, one colour per part, and parts coloured face by face take their first face's colour. Check them in your slicer before you print. If the STEP is large and mostly flat-faced, or our part-by-part writer can't process the file, you get one uncoloured object named after the file.",
  },
  {
    question: 'Does the 3MF keep units?',
    answer: 'Yes. The 3MF stores millimetres, so slicers open it at the right size.',
  },
  {
    question: 'Should I use 3MF or STL?',
    answer: 'Use 3MF when your slicer reads it: it keeps separate parts and units, and it has room for names and colours. Use STL when a print service or older software asks for it.',
  },
  {
    question: 'Can my slicer open STEP directly?',
    answer: "Bambu Studio, PrusaSlicer and OrcaSlicer can import STEP and mesh it themselves. Converting to 3MF gives you one file that also opens in slicers that can't, with our mesh setting.",
  },
  {
    question: 'Why do round holes look faceted?',
    answer: '3MF stores flat triangles, so every curve becomes a chain of short straight edges. The STEP to STL page explains how to keep holes smooth.',
  },
  {
    question: 'What mesh settings does the converter use?',
    answer: "Each part is meshed at a 0.15 mm chord tolerance and about 29° between neighbouring triangles, the same as our STEP to STL converter. There are no quality presets, and a part that won't mesh at that setting is re-meshed slightly coarser. Large, mostly flat-faced STEP files (2,000 faces or more, almost all flat) go through a faster reader instead: flat faces are kept as they are, curved faces are meshed at about 1.0 mm, and the mesh can be reduced to about 100,000 triangles. The quality report names the setting that ran. Need a finer mesh? Export from your CAD program at a smaller deviation.",
  },
  {
    question: 'Do I get a quality report?',
    answer: "Yes. Your conversion comes with a free quality report (PDF) with 12 checks, including the mesh setting used, the triangle count, a bounding-box match with the STEP, the surface-area ratio, missing area, whether the mesh as a whole is watertight and the number of bodies. If your STEP holds loose surfaces, also check the object list in your slicer: they may be left out.",
  },
  {
    question: 'Which STEP versions are supported?',
    answer: 'STEP files from any CAD program that writes AP203, AP214 or AP242, as .step or .stp, up to 300 MB.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'Are my STEP files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const STEP_TO_BREP_FAQS = [
  {
    question: 'What is a BREP file?',
    answer: "A .brep (or .brp) file is Open CASCADE's native format for a boundary representation: the exact surfaces, edges and vertices of a shape. FreeCAD, CadQuery, gmsh and other tools built on Open CASCADE read it.",
  },
  {
    question: 'How do I convert a STEP file to BREP?',
    answer: 'Upload your .step or .stp file to the converter at the top of this page and download one BREP file with the exact geometry. FreeCAD, which is free, can also open a STEP and export BREP. Marathon OS is the paid route: first 2 files free, then {{price}}1 credit per file.',
  },
  {
    question: 'Is the Marathon OS STEP to BREP converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert STP to BREP?',
    answer: 'Yes. .stp is the short extension for STEP; both convert the same way.',
  },
  {
    question: 'Does STEP to BREP lose geometry?',
    answer: "No. Solids and surfaces stay exact; nothing is meshed. BREP drops what's around the geometry: part names, colours, the assembly tree and PMI.",
  },
  {
    question: 'What units does the BREP use?',
    answer: 'BREP has no unit field. Open CASCADE normally converts STEP to millimetres when it reads it, so expect millimetre coordinates, and check one known dimension after loading.',
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. Your conversion comes with a free quality report (PDF) with 11 checks, including whether the source and output B-rep are valid, the number of solids, a face count match, a bounding-box match with the STEP and whether surface types are preserved. Nothing is healed or sewn, so the report shows the shape as Open CASCADE read it.',
  },
  {
    question: 'Can SolidWorks or Fusion open a BREP file?',
    answer: "Most commercial CAD programs don't import Open CASCADE .brep files. Send them the STEP instead.",
  },
  {
    question: 'Can I mesh the BREP for FEA?',
    answer: 'Yes. gmsh and Salome open .brep files directly, so you can mesh the exact geometry.',
  },
  {
    question: 'Is .brp the same as .brep?',
    answer: 'Yes. Both extensions are used for the same Open CASCADE format.',
  },
  {
    question: 'Can I convert an assembly?',
    answer: 'Yes. It comes out as one compound shape with every part in its assembled position, without names or the assembly tree.',
  },
  {
    question: 'Can I convert BREP back to STEP?',
    answer: 'Yes. Our BREP to STEP conversion keeps the geometry exact.',
  },
  {
    question: 'Which STEP versions are supported?',
    answer: 'STEP files from any CAD program that writes AP203, AP214 or AP242, as .step or .stp, up to 300 MB.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'Are my STEP files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const STEP_TO_IGES_FAQS = [
  {
    question: 'How do I convert a STEP file to IGES?',
    answer: "Upload your .step or .stp file to the converter at the top of this page and download one IGES file with the exact geometry in millimetres. FreeCAD, which is free, can also open a STEP and export IGES. Marathon OS is the paid route if you don't have CAD at hand: first 2 files free, then {{price}}1 credit per file.",
  },
  {
    question: 'Is the Marathon OS STEP to IGES converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert STP to IGES?',
    answer: 'Yes. .stp is the short extension for STEP; both convert the same way.',
  },
  {
    question: 'What is the difference between IGS and IGES?',
    answer: 'None. .igs and .iges are two extensions for the same format, and IGES readers accept both.',
  },
  {
    question: 'Will the IGES open as a solid?',
    answer: 'It can. Closed solids are written in IGES B-rep mode (entity type 186), and programs that read that mode open them as solids. We check the written file for its solids (type 186) and faces. If that check fails, or the STEP holds surfaces, you get trimmed surfaces (type 144) to knit in your CAD program. Open the file to see which you got.',
  },
  {
    question: 'Does STEP to IGES lose geometry?',
    answer: 'No. Curves and surfaces stay exact; nothing is meshed. What our IGES drops is everything around the geometry: part names, colours, the assembly tree and PMI.',
  },
  {
    question: 'What units does the IGES use?',
    answer: 'Millimetres. The IGES header is written with the unit set to MM.',
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. Your conversion comes with a free quality report (PDF) with 11 checks, including whether the source and output B-rep are valid, the number of solids, a face count match, a bounding-box match with the STEP and whether surface types are preserved.',
  },
  {
    question: 'Should I send a supplier STEP or IGES?',
    answer: "STEP, if they accept it: it's the current standard, and our IGES doesn't carry names, colours or the assembly tree. Send IGES when their CAM or CAD system asks for it.",
  },
  {
    question: 'Can I convert an assembly?',
    answer: 'Yes. Every part comes across in its assembled position, but as one model without the assembly tree or part names.',
  },
  {
    question: 'Can I convert IGES back to STEP?',
    answer: 'Yes. Our IGES to STEP conversion keeps the geometry exact.',
  },
  {
    question: 'Are faces healed or sewn before the IGES is written?',
    answer: 'No. Faces are written as they are in your STEP, without sewing or repair. If the STEP has gaps between faces, close them in your CAD program after import.',
  },
  {
    question: 'Which STEP versions are supported?',
    answer: 'STEP files from any CAD program that writes AP203, AP214 or AP242, as .step or .stp, up to 300 MB.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'Are my STEP files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const STEP_TO_OFF_FAQS = [
  {
    question: 'What is an OFF file?',
    answer: 'OFF (Object File Format) is a plain-text polygon mesh format that came from Geomview. It lists the vertex and face counts, then every vertex, then every face. Geometry libraries such as CGAL and libigl read it, and datasets such as ModelNet use it.',
  },
  {
    question: 'How do I convert a STEP file to OFF?',
    answer: 'Upload your .step or .stp file to the converter at the top of this page and download one OFF mesh in millimetres. Marathon OS is a paid route: first 2 files free, then {{price}}1 credit per file.',
  },
  {
    question: 'Is the Marathon OS STEP to OFF converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert STP to OFF?',
    answer: 'Yes. .stp is the short extension for STEP; both convert the same way.',
  },
  {
    question: 'Is the OFF file ASCII?',
    answer: 'Yes. OFF is a plain-text format, so you can open it in a text editor or parse it with a few lines of code.',
  },
  {
    question: 'Will it load with my dataset code?',
    answer: 'It uses the standard layout: the OFF header on its own line, then the counts, vertices and triangles. Standard OFF readers, such as those in Open3D, trimesh, libigl and CGAL, read it.',
  },
  {
    question: 'What units is the OFF in?',
    answer: 'Millimetres. OFF has no unit field, so normalise or scale the mesh in your own code if you need a different scale.',
  },
  {
    question: 'What mesh settings does the converter use?',
    answer: "A 0.15 mm chord tolerance and about 29° between neighbouring triangles, the same as our STEP to STL converter. There are no quality presets. If any face won't mesh at that setting, the whole model is meshed again slightly coarser, and zero-area triangles are dropped. Most STEP files are meshed without a triangle limit; if that mesher fails, a fallback mesher runs from 1.0 mm and its mesh is usually reduced to about 100,000 triangles. Large, mostly flat-faced STEP files (2,000 faces or more, almost all flat) go through a faster reader instead: flat faces are kept as they are, curved faces are meshed at about 1.0 mm, and the mesh can be reduced to about 100,000 triangles. The quality report names the setting that ran.",
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. Your conversion comes with a free quality report (PDF) with 12 checks, including the mesh setting used, the triangle count, a bounding-box match with the STEP, the surface-area ratio, missing area, whether the mesh is watertight and the number of bodies.',
  },
  {
    question: 'Will the assembly stay in separate parts?',
    answer: 'Every part keeps its assembled position, merged into one mesh without part names.',
  },
  {
    question: 'Which STEP versions are supported?',
    answer: 'STEP files from any CAD program that writes AP203, AP214 or AP242, as .step or .stp, up to 300 MB.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'Are my STEP files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const STEP_TO_PLY_FAQS = [
  {
    question: 'How do I convert a STEP file to PLY?',
    answer: 'Upload your .step or .stp file to the converter at the top of this page and download one PLY triangle mesh in millimetres. You can also open the STEP in FreeCAD, which is free, and export PLY there. Marathon OS is the paid route if you only have the STEP: first 2 files free, then {{price}}1 credit per file.',
  },
  {
    question: 'Is the Marathon OS STEP to PLY converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert STP to PLY?',
    answer: 'Yes. .stp is the short extension for STEP; both convert the same way.',
  },
  {
    question: 'Can I choose binary or ASCII PLY?',
    answer: "Not in the converter: there's no encoding option. MeshLab, CloudCompare and Open3D read both. If you need one in particular, open the file in MeshLab and export it again with the Binary encoding box set the way you want.",
  },
  {
    question: 'Does the PLY include colours?',
    answer: "No. It holds vertex positions and triangles, with no colours. STEP colours don't carry over to PLY.",
  },
  {
    question: 'Can I compare my CAD model with a 3D scan?',
    answer: 'Yes. Load the PLY and your scan in CloudCompare, align them and run a cloud-to-mesh distance to see where the scan departs from the CAD.',
  },
  {
    question: 'What units is the PLY in?',
    answer: 'Millimetres. PLY has no unit field, so set the unit or scale in the program you open it in if it expects metres.',
  },
  {
    question: 'What mesh settings does the converter use?',
    answer: "A 0.15 mm chord tolerance and about 29° between neighbouring triangles, the same as our STEP to STL converter. There are no quality presets. If any face won't mesh at that setting, the whole model is meshed again slightly coarser; if that mesher fails, a fallback mesher runs from 1.0 mm and its mesh is usually reduced to about 100,000 triangles. Large, mostly flat-faced STEP files (2,000 faces or more, almost all flat) go through a faster reader instead: flat faces are kept as they are, curved faces are meshed at about 1.0 mm, and the mesh can be reduced to about 100,000 triangles. The quality report names the setting that ran. For a scan comparison, a finer export from your CAD program gives smaller deviations.",
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. Your conversion comes with a free quality report (PDF) with 12 checks, including the mesh setting used, the triangle count, a bounding-box match with the STEP, the surface-area ratio, missing area, whether the mesh is watertight and the number of bodies.',
  },
  {
    question: 'Will the assembly stay in separate parts?',
    answer: 'Every part keeps its assembled position, merged into one mesh without part names.',
  },
  {
    question: 'Which STEP versions are supported?',
    answer: 'STEP files from any CAD program that writes AP203, AP214 or AP242, as .step or .stp, up to 300 MB.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'Are my STEP files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const STEP_TO_STL_FAQS = [
  {
    question: 'How do I convert a STEP file to STL for 3D printing?',
    answer: 'Upload your .step or .stp file to the converter at the top of this page and download one binary STL in millimetres, ready for PrusaSlicer, Bambu Studio, Cura or any other slicer. You can also export STL from your CAD program or from FreeCAD, which is free. Marathon OS is the paid route if you only have the STEP: first 2 files free, then {{price}}1 credit per file.',
  },
  {
    question: 'Is the Marathon OS STEP to STL converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download, credits never expire and the quality report is free.',
  },
  {
    question: 'Can I convert STP to STL?',
    answer: 'Yes. .stp is the short extension for STEP; both convert the same way.',
  },
  {
    question: 'Why do round holes come out faceted when I convert STEP to STL?',
    answer: 'STL stores only flat triangles, so every curve becomes a chain of short straight edges. Our converter uses a 0.15 mm chord tolerance and about 29° between triangles, so small holes get fewer segments than large ones. For smoother holes, export from CAD with a 0.01-0.03 mm deviation and a 5-10° angle.',
  },
  {
    question: 'What mesh settings does the converter use?',
    answer: 'A 0.15 mm chord tolerance and about 29° between neighbouring triangles, with no quality presets. If any face won\'t mesh, the whole model is meshed again at the next coarser setting: 0.2 and then 0.25 mm at the same angle, then 0.5 and 1.0 mm at a wider angle. If the mesher fails outright, a fallback mesher runs from 1.0 mm and its mesh is usually reduced to about 100,000 triangles. Large, mostly flat-faced STEP files (2,000 faces or more, almost all flat) go through a faster reader instead: flat faces are kept as they are, curved faces are meshed at about 1.0 mm, and the mesh can be reduced to about 100,000 triangles. The quality report names the setting that ran. Need a finer mesh for resin prints or small holes? Export the STL from your CAD program with the settings in the export guide on this page.',
  },
  {
    question: 'Does converting STEP to STL lose quality?',
    answer: 'STL can only store flat triangles, so curved STEP surfaces become small facets, and STL drops units, colours, part names and feature history. For most FDM prints the facets are smaller than the printer can show. For resin prints or visible curves, export from CAD at a finer deviation. Keep the STEP as your editable master.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'Can I 3D print a STEP file directly?',
    answer: 'Some slicers can. PrusaSlicer, Bambu Studio and OrcaSlicer open STEP files and mesh them on import, where you can set the deflection yourself. Many other slicers, print services and print farms still expect STL.',
  },
  {
    question: 'Why is my STL the wrong size in the slicer?',
    answer: 'STL files do not store units and slicers assume millimetres. If a part is about 25 times too small, it was written in inches: scale it by 2540%. If it is about 25 times too large, scale it by 3.937%. Our STL is always written in millimetres, the unit slicers assume.',
  },
  {
    question: 'Will the STL be watertight?',
    answer: "If the STEP contains valid closed solids, the STL is normally closed too. The free quality report re-reads the STL and tells you whether it's watertight. Your slicer will also show a repair warning if it isn't.",
  },
  {
    question: 'Can I convert a STEP assembly to STL?',
    answer: 'Yes. An assembly comes out as one STL, with every part in its assembled position. Each body stays a separate shell, so you can use Split to objects in your slicer; bodies that touch may split as one object. To print parts separately, you can also export each part from CAD.',
  },
  {
    question: 'Which STEP versions are supported?',
    answer: 'STEP files from any CAD program that writes AP203, AP214 or AP242, as .step or .stp, up to 300 MB. That includes AP242 files that hold only a mesh.',
  },
  {
    question: 'Is the STL binary or ASCII?',
    answer: 'Binary, the compact form every slicer reads. A binary STL is four to five times smaller than the same mesh written as ASCII.',
  },
  {
    question: 'Should I use 3MF instead of STL?',
    answer: '3MF stores units, colours and multiple named objects, and PrusaSlicer, Bambu Studio, OrcaSlicer and Cura all read it. Convert STEP to 3MF when your slicer supports it. STL is still the safest choice when a print service or older software asks for a mesh.',
  },
  {
    question: 'Can I convert STL back to STEP?',
    answer: "Yes, with the STL to STEP converter. It rebuilds flat and cylindrical faces as real CAD surfaces where it can, but it can't recover the original feature history. Keep your original STEP if you will need to edit the design.",
  },
  {
    question: 'Are my STEP files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design.",
  },
];

const STL_TO_STEP_FAQS = [
  {
    question: 'How do I convert STL to STEP?',
    answer: 'Upload the .stl file to the converter at the top of this page, choose the units the model was made in and download the .step file. It opens in SolidWorks, Fusion, Onshape, Inventor and FreeCAD, and it\'s a solid when the rebuild succeeds. You can also convert an STL yourself in FreeCAD, which is free; holes stay faceted there. Marathon OS is the paid route: first 2 files free, then {{price}}1 credit per file.',
  },
  {
    question: 'Will the STEP file be editable?',
    answer: 'When the rebuild succeeds, yes, as a solid body. You can cut, drill, extrude, shell and measure it with normal CAD tools. Flat areas come back as single faces, and on clean meshes many holes and chamfers are fitted as cylinders and cones. It has no feature history, so you edit the geometry directly instead of changing a dimension in a sketch.',
  },
  {
    question: 'Is the Marathon OS STL to STEP converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert STL to STP?',
    answer: 'Yes. .stp is the short extension for STEP; both are the same ISO 10303 format, and every CAD program that opens one opens the other.',
  },
  {
    question: 'Which STEP version do I get?',
    answer: 'STEP AP214, in millimetres.',
  },
  {
    question: 'Is this an AI STL to STEP converter?',
    answer: 'It doesn\'t use generative AI. The rebuild fits planes, cylinders and cones to the mesh with geometry algorithms, so it never invents detail the STL doesn\'t have.',
  },
  {
    question: 'Is STL to STEP the same as mesh to solid or mesh to B-rep?',
    answer: 'Yes. A STEP solid is a boundary representation (B-rep): faces bounded by edges that close into a volume. Converting STL to STEP is how you turn a mesh into a solid that CAD programs can cut, drill and combine. A plain mesh-to-solid conversion keeps one face per triangle; this one also merges flat areas and fits holes and chamfers on clean meshes.',
  },
  {
    question: 'How accurate is the STEP compared with the STL?',
    answer: 'The free quality report measures it. It compares the STEP surface with the original mesh and gives the mean and maximum deviation in millimetres, and it says whether the result is a closed solid. The STEP cannot be more accurate than the STL it came from: a coarse mesh gives a coarse solid.',
  },
  {
    question: 'Can I convert OBJ, 3MF or PLY to STEP?',
    answer: 'Yes. Use the OBJ to STEP, 3MF to STEP, PLY to STEP or OFF to STEP converter. They work the same way as this page, with the same pricing.',
  },
  {
    question: 'Can I convert an STL from Printables, Thingiverse or MakerWorld?',
    answer: 'Yes. Those models are almost always in millimetres, so keep the default units. Check the model\'s licence before you modify or sell a part based on it; converting the file does not change the licence.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'Why does the STEP open as surfaces instead of a solid?',
    answer: 'Two possible causes. The STL may not be watertight: holes, gaps or overlapping triangles stop it enclosing a volume. Repair the mesh and convert again. Or, on some very fine or complex meshes, the rebuilt faces don\'t close into a solid. The free quality report\'s Closed solid check tells you which you got.',
  },
  {
    question: 'Why are the holes in my STEP still faceted?',
    answer: 'The rebuild couldn\'t fit a cylinder to that mesh. Holes with more segments in the STL fit better, and a CAD designer can rebuild them exactly.',
  },
  {
    question: 'Which units should I choose?',
    answer: 'The units the model was designed in. STL files do not store units, and models from Printables, Thingiverse, MakerWorld and most slicers are in millimetres. If the part opens about 25 times too small, convert again with inches.',
  },
  {
    question: 'Can I convert a 3D scan or a sculpted model?',
    answer: 'Yes, but scans and organic shapes have few flat or round areas to fit, so they come back made of many small faces. Meshes over 1 million triangles skip the rebuild and come back as flat faces (very dense meshes are reduced first, to tens of thousands of faces), usually a solid if the mesh is watertight. For engineering use of a scan, having a designer rebuild the part usually gives a better result.',
  },
  {
    question: 'How long does an STL to STEP conversion take?',
    answer: 'It depends on the mesh. Large or dense meshes can take 10 minutes or more, and we email you when the STEP is ready.',
  },
  {
    question: 'Why is the STEP file bigger than the STL?',
    answer: 'It depends on the result. A rebuilt part with large flat and round faces can be small. A faceted result is usually much larger than the STL, because STEP stores every face with its edges and vertices.',
  },
  {
    question: 'Which is better, STL or STEP?',
    answer: 'Neither; they do different jobs. STL is the file slicers and 3D printers need. STEP is the file CAD programs, suppliers and CAM software expect. Keep the STL for printing and use the STEP when you need to edit, measure or send the part to someone working in CAD.',
  },
  {
    question: 'What should I check after converting?',
    answer: 'Open the quality report first: it shows whether the STEP is a closed solid and how far it deviates from the mesh. Then open the STEP in your CAD program, measure a feature you know the size of to confirm the units, and look at a hole to see whether it came back as one cylindrical face.',
  },
  {
    question: 'My conversion failed. What should I do?',
    answer: 'You are only charged when you download a file, so a failed conversion costs nothing. The most common causes are a mesh with holes or overlapping triangles, or a very dense mesh. Repair or simplify the STL in a mesh editor and try again, or contact us with the file name.',
  },
  {
    question: 'Which programs can open the STEP file?',
    answer: 'Any program that imports STEP AP214, such as SolidWorks, Fusion, Inventor, Onshape, CATIA, Creo, NX, Solid Edge, FreeCAD and Rhino.',
  },
  {
    question: 'Are my STL files private?',
    answer: 'Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren\'t added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.',
  },
];

const IGES_TO_3DM_FAQS = [
  {
    question: 'How do I convert an IGES file to 3DM?',
    answer: "Upload your .iges or .igs file to the converter at the top of this page and download a Rhino 7 .3dm with the model as one mesh in millimetres. If you have Rhino and need NURBS, open the IGES in Rhino instead; that's free if you already own Rhino. Marathon OS is the paid route: first 2 files free, then {{price}}1 credit per file.",
  },
  {
    question: 'Will the 3DM have NURBS surfaces?',
    answer: 'No. Our IGES to 3DM conversion writes a triangle mesh, not NURBS. For editable NURBS, open the IGES in Rhino: Rhino imports IGES as NURBS surfaces and polysurfaces.',
  },
  {
    question: 'Can Rhino open IGES files directly?',
    answer: "Yes. Rhino opens and imports .iges and .igs files as NURBS surfaces and polysurfaces. If you have Rhino, that's the better route for geometry you want to edit.",
  },
  {
    question: 'Is the Marathon OS IGES to 3DM converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert IGS to 3DM?',
    answer: 'Yes. .igs is the short extension for IGES; both convert the same way.',
  },
  {
    question: 'Which Rhino versions open the file?',
    answer: "It's a Rhino 7 file, so Rhino 7 and Rhino 8 open it. Rhino 6 and earlier can't open Rhino 7 files.",
  },
  {
    question: 'What units does the 3DM use?',
    answer: 'The coordinates are millimetres. When Rhino opens the file, check the model units. If they are not millimetres, change them without scaling the geometry.',
  },
  {
    question: 'Can I edit the mesh in Rhino?',
    answer: "You can move, scale, cut and join it with Rhino's mesh tools. MeshToNURB turns each triangle into a flat surface, which isn't the same as the original NURBS geometry.",
  },
  {
    question: 'Will the assembly stay in separate parts?',
    answer: 'Every part keeps its assembled position, merged into one mesh object without part names, layers or colours.',
  },
  {
    question: 'What mesh settings does the converter use?',
    answer: "A 0.15 mm chord tolerance and about 29° between neighbouring triangles, the same as our STEP converters. There are no quality presets. If any face won't mesh at that setting, the whole model is meshed again coarser (0.2, 0.25, 0.5 and then 1.0 mm). If that mesher fails outright, a fallback mesher runs from 1.0 mm and its mesh is usually reduced to about 100,000 triangles. The quality report names the setting that ran.",
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. Your 3DM comes with a free PDF quality report with 12 checks, including whether the mesh is watertight, degenerate triangles, mesh uniformity, a bounding-box match with the IGES and how much of the surface the mesh covers. For a surface-only IGES, the solid and watertight checks are marked not applicable.',
  },
  {
    question: 'Which IGES files can I upload?',
    answer: 'IGES files from any CAD program, as .iges or .igs, up to 300 MB. We read both solids (type 186) and trimmed surfaces (type 144). Files that use commas as decimal points, which some SolidWorks setups write, are fixed before reading.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an IGES to 3DM conversion take?',
    answer: 'It depends on the file. Large assemblies can take several minutes, and we email you when the file is ready.',
  },
  {
    question: 'Are my IGES files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const IGES_TO_3MF_FAQS = [
  {
    question: 'How do I convert an IGES file to 3MF?',
    answer: 'Upload your .iges or .igs file to the converter at the top of this page and download a 3MF with one object per solid, in millimetres. Marathon OS is a paid route: first 2 files free, then {{price}}1 credit per file.',
  },
  {
    question: 'Is the Marathon OS IGES to 3MF converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert IGS to 3MF?',
    answer: 'Yes. .igs is the short extension for IGES; both convert the same way.',
  },
  {
    question: 'Will each part be a separate object?',
    answer: "Yes. Each solid becomes its own object in its assembled position, so you can arrange or assign filaments per part. Parts without solids, such as trimmed surfaces, come through as surface objects, and loose surfaces can each become a separate object.",
  },
  {
    question: 'Will colours carry over?',
    answer: "They can. When the IGES has colours, each part can take its IGES colour as a 3MF display colour, one colour per part, and parts coloured face by face take their first face's colour. Check them in your slicer before you print. If our part-by-part writer can't process the file, you get one uncoloured object named after the file.",
  },
  {
    question: 'Does the 3MF keep units?',
    answer: 'Yes. The 3MF declares millimetres, so slicers open it at the right size.',
  },
  {
    question: 'Should I use 3MF or STL?',
    answer: 'Use 3MF when your slicer reads it: it keeps separate parts and units, and it has room for names and colours. Use STL when a print service or older software asks for it.',
  },
  {
    question: 'What if my IGES is only surfaces?',
    answer: 'It converts, but the objects are surfaces, not solids, and slicers need closed solids to print. Knit the surfaces into a solid in your CAD program first, or hire a CAD designer to do it.',
  },
  {
    question: 'What mesh settings does the converter use?',
    answer: "Every part is meshed at a 0.15 mm chord tolerance and about 29° between neighbouring triangles, the same as our other IGES mesh outputs. A part whose faces won't mesh at that setting is meshed again coarser, up to 1.0 mm. If the part-by-part writer fails, the single-object fallback uses our 1.0 mm setting. There are no quality presets.",
  },
  {
    question: 'Do I get a quality report?',
    answer: "Yes. Your 3MF comes with a free PDF quality report with 12 checks, including whether the mesh is watertight, degenerate triangles, a bounding-box match with the IGES and how much of the surface the mesh covers. If your IGES holds loose surfaces, also check the object list in your slicer: they come through as objects that aren't solids.",
  },
  {
    question: 'Which IGES files can I upload?',
    answer: 'IGES files from any CAD program, as .iges or .igs, up to 300 MB. We read both solids (type 186) and trimmed surfaces (type 144). Files that use commas as decimal points, which some SolidWorks setups write, are fixed before reading.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an IGES to 3MF conversion take?',
    answer: 'It depends on the file. Large assemblies can take several minutes, and we email you when the file is ready.',
  },
  {
    question: 'Are my IGES files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const IGES_TO_BREP_FAQS = [
  {
    question: 'What is a BREP file?',
    answer: "A .brep (or .brp) file is Open CASCADE's native format for a boundary representation: the exact surfaces, edges and vertices of a shape. FreeCAD, CadQuery, gmsh and other tools built on Open CASCADE read it.",
  },
  {
    question: 'How do I convert an IGES file to BREP?',
    answer: 'Upload your .iges or .igs file to the converter at the top of this page and download one BREP file with the exact geometry. FreeCAD, which is free, can also open an IGES and export BREP. Marathon OS is the paid route: first 2 files free, then {{price}}1 credit per file.',
  },
  {
    question: 'Is the Marathon OS IGES to BREP converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert IGS to BREP?',
    answer: 'Yes. .igs is the short extension for IGES; both convert the same way.',
  },
  {
    question: 'Does IGES to BREP lose geometry?',
    answer: "No. Curves and surfaces stay exact; nothing is meshed. BREP drops what's around the geometry: part names, colours, layers and any assembly structure.",
  },
  {
    question: 'Will the BREP be a solid?',
    answer: "If the IGES holds B-rep solids (type 186), the BREP holds solids. If it holds trimmed surfaces (type 144), the BREP holds the same loose faces: we don't sew them.",
  },
  {
    question: 'What units does the BREP use?',
    answer: 'BREP has no unit field. The coordinates are millimetres, so set millimetres in the tool that loads it.',
  },
  {
    question: 'Can SolidWorks or Fusion open a BREP file?',
    answer: "Most commercial CAD programs don't import Open CASCADE .brep files. Convert IGES to STEP for them instead.",
  },
  {
    question: 'Can I mesh the BREP for FEA?',
    answer: 'Yes. gmsh and Salome open .brep files directly, so you can mesh the exact geometry.',
  },
  {
    question: 'Is .brp the same as .brep?',
    answer: 'Yes. Both extensions are used for the same Open CASCADE format.',
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. Your BREP comes with a free PDF quality report with 11 checks, including a valid B-rep, the number of solids, a face count match with the IGES, a bounding-box match and whether surface types are preserved.',
  },
  {
    question: 'Can I convert BREP back to IGES?',
    answer: 'Yes. Our BREP to IGES conversion keeps the geometry exact.',
  },
  {
    question: 'Which IGES files can I upload?',
    answer: 'IGES files from any CAD program, as .iges or .igs, up to 300 MB. We read both solids (type 186) and trimmed surfaces (type 144). Files that use commas as decimal points, which some SolidWorks setups write, are fixed before reading.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an IGES to BREP conversion take?',
    answer: 'It depends on the file. Large assemblies can take a while, and we email you when the file is ready.',
  },
  {
    question: 'Are my IGES files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const IGES_TO_OBJ_FAQS = [
  {
    question: 'How do I convert an IGES file to OBJ?',
    answer: "Upload your .iges or .igs file to the converter at the top of this page and download one OBJ mesh in millimetres. FreeCAD, which is free, can also open an IGES and export OBJ. Marathon OS is the paid route if you don't have CAD at hand: first 2 files free, then {{price}}1 credit per file.",
  },
  {
    question: 'Is the Marathon OS IGES to OBJ converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert IGS to OBJ?',
    answer: 'Yes. .igs is the short extension for IGES; both convert the same way.',
  },
  {
    question: 'Why is my OBJ 1000 times too big in Blender?',
    answer: "OBJ files don't store units. Ours is written in millimetres, and Blender reads 1 unit as 1 metre. Set Scale to 0.001 in Blender's OBJ importer, or scale the object after import.",
  },
  {
    question: 'Does the OBJ include materials or colours?',
    answer: "No. You get one .obj file with geometry only and no materials, so IGES colours don't carry over. Assign materials in your 3D tool after import. If you need separate parts, IGES to 3MF writes one object per solid and can carry a display colour for each.",
  },
  {
    question: 'Will the assembly stay in separate parts?',
    answer: 'Every part keeps its assembled position, but the OBJ holds them as one mesh object without part names. In Blender, Separate › By Loose Parts splits it into pieces.',
  },
  {
    question: 'What mesh settings does the converter use?',
    answer: "A 0.15 mm chord tolerance and about 29° between neighbouring triangles, the same as our STEP converters. There are no quality presets. If any face won't mesh at that setting, the whole model is meshed again coarser (0.2, 0.25, 0.5 and then 1.0 mm). If that mesher fails outright, a fallback mesher runs from 1.0 mm and its mesh is usually reduced to about 100,000 triangles. The quality report names the setting that ran.",
  },
  {
    question: 'Can I get a finer mesh?',
    answer: "Yes, two ways. Export the mesh from your CAD program at a smaller deviation; FreeCAD, which is free, opens IGES files. Or convert IGES to STEP first: our STEP to OBJ converter meshes at a 0.15 mm chord tolerance. That's two conversions.",
  },
  {
    question: 'How do I reduce the triangle count for games or the web?',
    answer: "There is no triangle cap on the main mesher, so a large curved part can be dense. To go lower, decimate after import, for example with Blender's Decimate modifier.",
  },
  {
    question: 'What if my IGES is only surfaces?',
    answer: 'It still converts. Trimmed surfaces are meshed and their edges welded, but gaps between surfaces can leave the mesh open. For surface-only files, the quality report marks the solid and watertight checks as not applicable, so check the mesh before you print it.',
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. Your OBJ comes with a free PDF quality report with 12 checks, including whether the mesh is watertight, degenerate triangles, mesh uniformity, a bounding-box match with the IGES and how much of the surface the mesh covers. For a surface-only IGES, the solid and watertight checks are marked not applicable.',
  },
  {
    question: 'Can I convert OBJ back to IGES?',
    answer: "Yes. Our OBJ to IGES conversion rebuilds an IGES file from the mesh. Curved areas may stay faceted, and there's no feature tree. Keep your original IGES if you will need the exact geometry.",
  },
  {
    question: 'Which IGES files can I upload?',
    answer: 'IGES files from any CAD program, as .iges or .igs, up to 300 MB. We read both solids (type 186) and trimmed surfaces (type 144). Files that use commas as decimal points, which some SolidWorks setups write, are fixed before reading.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an IGES to OBJ conversion take?',
    answer: 'It depends on the file. Large assemblies can take several minutes, and we email you when the file is ready.',
  },
  {
    question: 'Are my IGES files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const IGES_TO_OFF_FAQS = [
  {
    question: 'What is an OFF file?',
    answer: 'OFF (Object File Format) is a plain-text polygon mesh format that came from Geomview. It lists the vertex and face counts, then every vertex, then every face. Geometry libraries such as CGAL and libigl read it, and datasets such as ModelNet use it.',
  },
  {
    question: 'How do I convert an IGES file to OFF?',
    answer: 'Upload your .iges or .igs file to the converter at the top of this page and download one OFF mesh in millimetres. Marathon OS is a paid route: first 2 files free, then {{price}}1 credit per file.',
  },
  {
    question: 'Is the Marathon OS IGES to OFF converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert IGS to OFF?',
    answer: 'Yes. .igs is the short extension for IGES; both convert the same way.',
  },
  {
    question: 'Is the OFF file ASCII?',
    answer: 'Yes. OFF is a plain-text format, so you can open it in a text editor or parse it with a few lines of code.',
  },
  {
    question: 'Will it load with my dataset code?',
    answer: 'It uses the standard layout: the OFF header on its own line, then the counts, vertices and triangles. Standard OFF readers, such as those in Open3D, trimesh, libigl and CGAL, read it.',
  },
  {
    question: 'What units is the OFF in?',
    answer: 'Millimetres. OFF has no unit field, so normalise or scale the mesh in your own code if you need a different scale.',
  },
  {
    question: 'What mesh settings does the converter use?',
    answer: "A 0.15 mm chord tolerance and about 29° between neighbouring triangles, the same as our STEP converters. There are no quality presets. If any face won't mesh at that setting, the whole model is meshed again coarser (0.2, 0.25, 0.5 and then 1.0 mm). If that mesher fails outright, a fallback mesher runs from 1.0 mm and its mesh is usually reduced to about 100,000 triangles. The quality report names the setting that ran.",
  },
  {
    question: 'Can I get a finer mesh?',
    answer: "Yes, two ways. Export the mesh from your CAD program at a smaller deviation; FreeCAD, which is free, opens IGES files. Or convert IGES to STEP first: our STEP to OFF converter meshes at a 0.15 mm chord tolerance. That's two conversions.",
  },
  {
    question: 'Will the assembly stay in separate parts?',
    answer: 'Every part keeps its assembled position, merged into one mesh without part names.',
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. Your OFF comes with a free PDF quality report with 12 checks, including whether the mesh is watertight, degenerate triangles, mesh uniformity, a bounding-box match with the IGES and how much of the surface the mesh covers. For a surface-only IGES, the solid and watertight checks are marked not applicable.',
  },
  {
    question: 'Which IGES files can I upload?',
    answer: 'IGES files from any CAD program, as .iges or .igs, up to 300 MB. We read both solids (type 186) and trimmed surfaces (type 144). Files that use commas as decimal points, which some SolidWorks setups write, are fixed before reading.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an IGES to OFF conversion take?',
    answer: 'It depends on the file. Large assemblies can take several minutes, and we email you when the file is ready.',
  },
  {
    question: 'Are my IGES files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const IGES_TO_PLY_FAQS = [
  {
    question: 'How do I convert an IGES file to PLY?',
    answer: "Upload your .iges or .igs file to the converter at the top of this page and download one PLY triangle mesh in millimetres. FreeCAD, which is free, can also open an IGES and export a mesh. Marathon OS is the paid route if you don't have CAD at hand: first 2 files free, then {{price}}1 credit per file.",
  },
  {
    question: 'Is the Marathon OS IGES to PLY converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert IGS to PLY?',
    answer: 'Yes. .igs is the short extension for IGES; both convert the same way.',
  },
  {
    question: 'Is the PLY binary or ASCII?',
    answer: 'We use our mesh library\'s default PLY encoding, so check the header line if your code needs one form. MeshLab, CloudCompare and Open3D read both binary and ASCII PLY. If you need ASCII, open it in MeshLab and export with Binary encoding turned off.',
  },
  {
    question: 'Does the PLY include colours?',
    answer: "No. IGES colours don't carry over to our PLY.",
  },
  {
    question: 'Can I compare my CAD model with a 3D scan?',
    answer: 'Yes. Load the PLY and your scan in CloudCompare, align them and run a cloud-to-mesh distance to see where the scan departs from the CAD. At our setting, facets on large curves can sit up to about 1 mm from the true surface, so keep that in mind when you read small distances.',
  },
  {
    question: 'What units is the PLY in?',
    answer: 'Millimetres. PLY has no unit field, so set the unit or scale in the program you open it in if it expects metres.',
  },
  {
    question: 'What mesh settings does the converter use?',
    answer: "A 0.15 mm chord tolerance and about 29° between neighbouring triangles, the same as our STEP converters. There are no quality presets. If any face won't mesh at that setting, the whole model is meshed again coarser (0.2, 0.25, 0.5 and then 1.0 mm). If that mesher fails outright, a fallback mesher runs from 1.0 mm and its mesh is usually reduced to about 100,000 triangles. The quality report names the setting that ran.",
  },
  {
    question: 'Can I get a finer mesh?',
    answer: "Yes, two ways. Export the mesh from your CAD program at a smaller deviation; FreeCAD, which is free, opens IGES files. Or convert IGES to STEP first: our STEP to PLY converter meshes at a 0.15 mm chord tolerance. That's two conversions.",
  },
  {
    question: 'Will the assembly stay in separate parts?',
    answer: 'Every part keeps its assembled position, merged into one mesh without part names.',
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. Your PLY comes with a free PDF quality report with 12 checks, including whether the mesh is watertight, degenerate triangles, mesh uniformity, a bounding-box match with the IGES and how much of the surface the mesh covers. For a surface-only IGES, the solid and watertight checks are marked not applicable.',
  },
  {
    question: 'Which IGES files can I upload?',
    answer: 'IGES files from any CAD program, as .iges or .igs, up to 300 MB. We read both solids (type 186) and trimmed surfaces (type 144). Files that use commas as decimal points, which some SolidWorks setups write, are fixed before reading.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an IGES to PLY conversion take?',
    answer: 'It depends on the file. Large assemblies can take several minutes, and we email you when the file is ready.',
  },
  {
    question: 'Are my IGES files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const IGES_TO_STEP_FAQS = [
  {
    question: 'How do I convert an IGES file to STEP?',
    answer: "Upload your .iges or .igs file to the converter at the top of this page and download one AP214 STEP file in millimetres, with your IGES faces copied as they are. FreeCAD, which is free, can also open an IGES and export STEP. Marathon OS is the paid route if you don't have CAD at hand: first 2 files free, then {{price}}1 credit per file.",
  },
  {
    question: 'Is the Marathon OS IGES to STEP converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert IGS to STP?',
    answer: 'Yes. .igs is the short extension for IGES and .stp for STEP; they convert the same way.',
  },
  {
    question: 'Will the STEP be a solid?',
    answer: "If the IGES holds B-rep solids (type 186), they're written as STEP solids. If it holds trimmed surfaces (type 144), the STEP holds the same surfaces: we don't sew them, so knit them in your CAD program. In a file where we rebuild a face whose trim STEP can't store, the faces are written as separate surfaces.",
  },
  {
    question: 'Does IGES to STEP lose geometry?',
    answer: "Usually not. Nothing is meshed, and faces are copied as they are. An invalid face may be repaired or replaced with a simpler face, which can change its shape. What doesn't carry over is the information around the geometry: part names, colours, layers and any assembly structure.",
  },
  {
    question: 'What units does the STEP use?',
    answer: 'Millimetres. STEP records its unit, so CAD programs open the file at the right size. If the IGES was drawn in inches, check one known dimension after import.',
  },
  {
    question: 'Why convert IGES to STEP?',
    answer: 'STEP is the current ISO standard for exchanging exact 3D models, and most CAD programs, suppliers and CAM tools read it. IGES is older, and many IGES files hold only surfaces. Converting gives you the geometry in the format people ask for.',
  },
  {
    question: 'Can I convert an assembly?',
    answer: 'Yes. Every part comes across in its assembled position, as one model without part names or the assembly tree.',
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. Your STEP comes with a free PDF quality report with 11 checks, including a valid B-rep, the number of solids, a face count match with the IGES, a bounding-box match and whether surface types are preserved.',
  },
  {
    question: 'Can I convert STEP back to IGES?',
    answer: 'Yes. Our STEP to IGES conversion keeps the geometry exact. Closed solids can be written as IGES B-rep solids; otherwise you get trimmed surfaces.',
  },
  {
    question: 'Which IGES files can I upload?',
    answer: 'IGES files from any CAD program, as .iges or .igs, up to 300 MB. We read both solids (type 186) and trimmed surfaces (type 144). Files that use commas as decimal points, which some SolidWorks setups write, are fixed before reading.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an IGES to STEP conversion take?',
    answer: 'It depends on the file. Large assemblies can take several minutes, and we email you when the file is ready.',
  },
  {
    question: 'Are my IGES files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const IGES_TO_STL_FAQS = [
  {
    question: 'How do I convert an IGES file to STL?',
    answer: "Upload your .iges or .igs file to the converter at the top of this page and download one binary STL in millimetres. FreeCAD, which is free, can also open an IGES and export STL. Marathon OS is the paid route if you don't have CAD at hand: first 2 files free, then {{price}}1 credit per file.",
  },
  {
    question: 'Is the Marathon OS IGES to STL converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Can I convert IGS to STL?',
    answer: 'Yes. .igs is the short extension for IGES; both convert the same way.',
  },
  {
    question: 'Will the STL be watertight?',
    answer: "For a valid closed solid, normally yes: neighbouring faces share their edge points, so the mesh closes. The quality report checks whether the mesh came out watertight. An IGES of loose surfaces can leave gaps we can't close.",
  },
  {
    question: 'Is the STL binary or ASCII?',
    answer: "Binary. It's smaller than ASCII, and every slicer reads it.",
  },
  {
    question: 'What units is the STL in?',
    answer: 'Millimetres. STL has no unit field, and most slicers read STL as millimetres, so the part comes in at the right size.',
  },
  {
    question: 'What mesh settings does the converter use?',
    answer: "A 0.15 mm chord tolerance and about 29° between neighbouring triangles, the same as our STEP converters. There are no quality presets. If any face won't mesh at that setting, the whole model is meshed again coarser (0.2, 0.25, 0.5 and then 1.0 mm). If that mesher fails outright, a fallback mesher runs from 1.0 mm and its mesh is usually reduced to about 100,000 triangles. The quality report names the setting that ran.",
  },
  {
    question: 'Can I get a finer mesh?',
    answer: "Yes, two ways. Export the mesh from your CAD program at a smaller deviation; FreeCAD, which is free, opens IGES files. Or convert IGES to STEP first: our STEP to STL converter meshes at a 0.15 mm chord tolerance. That's two conversions.",
  },
  {
    question: 'What if my IGES is only surfaces?',
    answer: 'It still converts. Trimmed surfaces are meshed and their edges welded, but gaps between surfaces can leave the mesh open. For surface-only files, the quality report marks the solid and watertight checks as not applicable, so check the mesh before you print it.',
  },
  {
    question: 'Will the assembly stay in separate parts?',
    answer: 'Every part keeps its assembled position, merged into one mesh without part names.',
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. Your STL comes with a free PDF quality report with 12 checks, including whether the mesh is watertight, degenerate triangles, mesh uniformity, a bounding-box match with the IGES and how much of the surface the mesh covers. For a surface-only IGES, the solid and watertight checks are marked not applicable.',
  },
  {
    question: 'Can I convert an STL back to IGES?',
    answer: "Yes. Our STL to IGES conversion rebuilds an IGES file from the mesh. Curved areas may stay faceted, and there's no feature tree. Keep your original IGES if you will need the exact geometry.",
  },
  {
    question: 'Which IGES files can I upload?',
    answer: 'IGES files from any CAD program, as .iges or .igs, up to 300 MB. We read both solids (type 186) and trimmed surfaces (type 144). Files that use commas as decimal points, which some SolidWorks setups write, are fixed before reading.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an IGES to STL conversion take?',
    answer: 'It depends on the file. Large assemblies can take several minutes, and we email you when the file is ready.',
  },
  {
    question: 'Are my IGES files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const STL_TO_3DM_FAQS = [
  {
    question: 'How do I convert an STL file to 3DM?',
    answer: 'Upload the .stl file to the converter at the top of this page and download a Rhino 7 .3dm with the mesh as one object. If you have Rhino, you can also import the STL there and save a .3dm. Marathon OS is the paid route: first 2 files free, then {{price}}1 credit per file.',
  },
  {
    question: 'Will the 3DM have NURBS surfaces?',
    answer: 'No. An STL is triangles, and our 3DM keeps them as a mesh. For faces you can edit, convert STL to STEP and open the STEP in Rhino.',
  },
  {
    question: 'Can Rhino open STL files directly?',
    answer: 'Yes. Rhino imports .stl files as meshes. Convert here when someone asks for a .3dm file.',
  },
  {
    question: 'Is the Marathon OS STL to 3DM converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Which Rhino versions open the file?',
    answer: "It's a Rhino 7 file, so Rhino 7 and Rhino 8 open it. Rhino 6 and earlier can't open Rhino 7 files.",
  },
  {
    question: 'What units does the 3DM use?',
    answer: 'We read the STL as millimetres, because STL has no unit field, and write its coordinates unchanged. Check the model units in Rhino after opening. If your STL was modelled in inches, the part opens 25.4 times too small: scale it by 25.4 in Rhino.',
  },
  {
    question: 'Does the converter change my mesh?',
    answer: 'No. We write the same triangles to 3DM: nothing is repaired, smoothed, reduced or remeshed. If the STL has holes or flipped triangles, the 3DM has them too.',
  },
  {
    question: 'Can I edit the mesh in Rhino?',
    answer: "You can move, scale, cut and join it with Rhino's mesh tools. MeshToNURB turns each triangle into a flat surface, which isn't a smooth NURBS model.",
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. The conversion comes with a free quality report (PDF). It checks whether the mesh is watertight, looks for non-manifold edges and degenerate triangles, and reports its bounding box. The checks run on the mesh read from your STL, not on the 3DM file itself.',
  },
  {
    question: 'Which STL files can I upload?',
    answer: 'Binary or ASCII .stl files up to 300 MB. This route has no triangle limit and does not reduce the mesh, so a dense STL gives an equally dense Rhino mesh.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an STL to 3DM conversion take?',
    answer: 'It depends on the file. Large meshes take longer, and we email you when the file is ready.',
  },
  {
    question: 'Are my STL files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const STL_TO_3MF_FAQS = [
  {
    question: 'How do I convert an STL file to 3MF?',
    answer: "Upload the .stl file to the converter at the top of this page and download a 3MF with your mesh as one object, in millimetres. Most slicers can also open the STL and save a 3MF project themselves. Marathon OS is the paid route if you'd rather not: first 2 files free, then {{price}}1 credit per file.",
  },
  {
    question: 'Is the Marathon OS STL to 3MF converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Why convert STL to 3MF?',
    answer: "3MF stores the unit, so slicers open the part at the right size without guessing, and it's the project format modern slicers use. If your slicer opens the STL fine and nobody asks for 3MF, you don't need to convert.",
  },
  {
    question: 'Does the converter change my mesh?',
    answer: 'No. We write the same triangles to 3MF: nothing is repaired, smoothed, reduced or remeshed. If the STL has holes or flipped triangles, the 3MF has them too.',
  },
  {
    question: 'What units does the 3MF use?',
    answer: 'Millimetres, stored in the file. We read the STL as millimetres, because STL has no unit field. If your STL was modelled in inches, the part opens 25.4 times too small: scale it by 25.4 in the slicer.',
  },
  {
    question: 'Will separate parts become separate objects?',
    answer: 'No. An STL is one list of triangles, so you get one object. Bambu Studio, PrusaSlicer and OrcaSlicer can split it into parts. For one object per part, with names and colours, convert from the original CAD file instead, for example STEP to 3MF.',
  },
  {
    question: 'Will colours carry over?',
    answer: 'No. STL has no standard colour data, so the 3MF object has no colour. Set colours and filaments in the slicer.',
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. The conversion comes with a free quality report (PDF). It checks whether the mesh is watertight, looks for non-manifold edges and degenerate triangles, and compares the size with the STL. A mesh that is not watertight may slice badly, so check this first.',
  },
  {
    question: 'Can I convert 3MF back to STL?',
    answer: 'Yes. Our 3MF to STL conversion merges every printable object into one STL, scaled to millimetres. Colours are dropped.',
  },
  {
    question: 'Which STL files can I upload?',
    answer: 'Binary or ASCII .stl files up to 300 MB, from any CAD program, slicer, 3D scanner or model site.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an STL to 3MF conversion take?',
    answer: 'It depends on the file. Large meshes take longer, and we email you when the file is ready.',
  },
  {
    question: 'Are my STL files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const STL_TO_BREP_FAQS = [
  {
    question: 'How do I convert an STL file to BREP?',
    answer: 'Upload the .stl file to the converter at the top of this page, choose the units the model was made in and download the BREP file. FreeCAD, which is free, can also turn a mesh into a shape and export BREP, but every triangle becomes a face there. Marathon OS is the paid route: first 2 files free, then {{price}}1 credit per file.',
  },
  {
    question: 'Is the Marathon OS STL to BREP converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'What is a BREP file?',
    answer: "A .brep (or .brp) file is Open CASCADE's native format for a boundary representation: the surfaces, edges and vertices of a shape. FreeCAD, CadQuery, gmsh and other tools built on Open CASCADE read it.",
  },
  {
    question: 'Which units should I choose?',
    answer: 'The units the model was designed in. STL files do not store units, and models from Printables, Thingiverse, MakerWorld and most slicers are in millimetres. If the part opens about 25 times too small, convert again with inches.',
  },
  {
    question: 'Why does the BREP open as surfaces instead of a solid?',
    answer: "Usually because the STL isn't watertight. An open mesh can't enclose a volume, and we don't fill large openings. A closed mesh is usually written as a solid, whether it was rebuilt or faceted, but not always. Repair the holes in a mesh editor and convert again. The free quality report's Closed solid check shows which you got.",
  },
  {
    question: 'Why are the holes still faceted?',
    answer: 'The rebuild couldn\'t fit a cylinder to that mesh. Holes with more segments in the STL fit better, and a CAD designer can rebuild them exactly.',
  },
  {
    question: 'Do you repair the mesh first?',
    answer: 'Meshes up to 800,000 triangles are cleaned before the rebuild: degenerate and duplicate triangles are removed, triangles are oriented consistently and small pinholes (simple loops of up to 48 edges) are closed. Large openings are left alone, because filling them would invent a wall. Bigger meshes go in as they are.',
  },
  {
    question: 'Is this an AI STL to BREP converter?',
    answer: "It doesn't use generative AI. The rebuild fits planes, cylinders, cones and free-form surfaces to the mesh with geometry algorithms, so it never invents detail the STL doesn't have.",
  },
  {
    question: 'Can I convert a 3D scan or a sculpted model?',
    answer: 'Yes, but scans and organic shapes have few flat or round areas to fit, so they come back made of many small faces. Meshes over 1 million triangles, or with one body over 400,000, skip the rebuild and come back faceted, one flat face per triangle; a very dense mesh may be reduced first. For engineering use of a scan, having a designer rebuild the part usually gives a better result.',
  },
  {
    question: 'Can SolidWorks or Fusion open a BREP file?',
    answer: "Most commercial CAD programs don't import Open CASCADE .brep files. Convert STL to STEP for them instead; it uses the same rebuild.",
  },
  {
    question: 'Can I mesh the BREP for FEA?',
    answer: 'Yes. gmsh and Salome open .brep files directly.',
  },
  {
    question: 'Is .brp the same as .brep?',
    answer: 'Yes. Both extensions are used for the same Open CASCADE format.',
  },
  {
    question: 'Which STL files can I upload?',
    answer: 'Binary or ASCII .stl files up to 300 MB, from any CAD program, slicer, 3D scanner or model site.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an STL to BREP conversion take?',
    answer: 'It depends on the mesh. Large or dense meshes can take 10 minutes or more, and we email you when the file is ready.',
  },
  {
    question: 'Are my STL files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const STL_TO_IGES_FAQS = [
  {
    question: 'How do I convert an STL file to IGES?',
    answer: 'Upload the .stl file to the converter at the top of this page, choose the units the model was made in and download the IGES file. FreeCAD, which is free, can also turn a mesh into a shape and export IGES, but every triangle becomes a face there. Marathon OS is the paid route: first 2 files free, then {{price}}1 credit per file.',
  },
  {
    question: 'Is the Marathon OS STL to IGES converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'What is the difference between IGS and IGES?',
    answer: 'None. .igs and .iges are two extensions for the same format, and IGES readers accept both.',
  },
  {
    question: 'Which units should I choose?',
    answer: 'The units the model was designed in. STL files do not store units, and models from Printables, Thingiverse, MakerWorld and most slicers are in millimetres. If the part opens about 25 times too small, convert again with inches.',
  },
  {
    question: 'Will the IGES open as a solid?',
    answer: "It can. A closed mesh usually becomes a closed solid, whether it was rebuilt or faceted. When that solid passes our read-back check, it's written in IGES B-rep mode (type 186), which CAD programs open as a solid. If the STL isn't watertight, or the read-back check fails, you get trimmed surfaces to knit in your CAD program.",
  },
  {
    question: 'Why are the holes still faceted?',
    answer: "The rebuild couldn't fit a cylinder to that mesh. Holes with more segments in the STL fit better, and a CAD designer can rebuild them exactly.",
  },
  {
    question: 'Do you repair the mesh first?',
    answer: 'Meshes up to 800,000 triangles are cleaned before the rebuild: degenerate and duplicate triangles are removed, triangles are oriented consistently and small pinholes (simple loops of up to 48 edges) are closed. Large openings are left alone, because filling them would invent a wall. Bigger meshes go in as they are.',
  },
  {
    question: 'Is this an AI STL to IGES converter?',
    answer: "It doesn't use generative AI. The rebuild fits planes, cylinders, cones and free-form surfaces to the mesh with geometry algorithms, so it never invents detail the STL doesn't have.",
  },
  {
    question: 'Can I convert a 3D scan or a sculpted model?',
    answer: 'Yes, but scans and organic shapes have few flat or round areas to fit, so they come back made of many small faces. Meshes over 1 million triangles, or with one body over 400,000, skip the rebuild and come back faceted, one flat face per triangle; a very dense mesh may be reduced first. For engineering use of a scan, having a designer rebuild the part usually gives a better result.',
  },
  {
    question: 'Should I send a supplier STEP or IGES?',
    answer: "STEP, if they accept it: it's the current standard, and STL to STEP uses the same rebuild. Send IGES when their CAM or CAD system asks for it.",
  },
  {
    question: 'Which STL files can I upload?',
    answer: 'Binary or ASCII .stl files up to 300 MB, from any CAD program, slicer, 3D scanner or model site.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an STL to IGES conversion take?',
    answer: 'It depends on the mesh. Large or dense meshes can take 10 minutes or more, and we email you when the file is ready.',
  },
  {
    question: 'Are my STL files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const STL_TO_OBJ_FAQS = [
  {
    question: 'How do I convert an STL file to OBJ?',
    answer: "Upload the .stl file to the converter at the top of this page and download one OBJ mesh. Blender, which is free, also imports STL and exports OBJ. Marathon OS is the paid route if you'd rather not install anything: first 2 files free, then {{price}}1 credit per file.",
  },
  {
    question: 'Is the Marathon OS STL to OBJ converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Does the converter change my mesh?',
    answer: 'No. We write the same triangles to OBJ: nothing is repaired, smoothed, reduced or remeshed. If the STL has holes or flipped triangles, the OBJ has them too.',
  },
  {
    question: 'What units is the OBJ in?',
    answer: 'The same numbers as your STL. Neither format stores units, so a millimetre STL gives a millimetre OBJ, and an inch STL gives an inch OBJ.',
  },
  {
    question: 'Why is my OBJ 1000 times too big in Blender?',
    answer: "OBJ files don't store units, and Blender reads 1 unit as 1 metre. A millimetre model comes in 1000 times too big. Set Scale to 0.001 in Blender's OBJ importer, or scale the object after import.",
  },
  {
    question: 'Does the OBJ include materials or colours?',
    answer: 'No. STL has no standard colour or material data, and you download one .obj file with none. Assign materials in your 3D tool after import.',
  },
  {
    question: 'Will separate bodies stay separate?',
    answer: 'They come across in one mesh object, each in its place. In Blender, Separate › By Loose Parts splits them into pieces.',
  },
  {
    question: 'Can I reduce the triangle count?',
    answer: "Not here: this route keeps every triangle. Decimate after import, for example with Blender's Decimate modifier.",
  },
  {
    question: 'Will the OBJ look smoother than the STL?',
    answer: 'No. OBJ stores the same flat triangles, so curves look as faceted as they did in the STL. Shade Smooth in Blender softens them on screen.',
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. The conversion comes with a free quality report (PDF). It checks whether the STL and the OBJ are watertight, looks for non-manifold edges and degenerate triangles, and compares the size with the STL.',
  },
  {
    question: 'Can I convert OBJ back to STL?',
    answer: 'Yes. Our OBJ to STL conversion splits polygons into triangles. Groups, materials and UVs are dropped, because STL has no place for them.',
  },
  {
    question: 'Which STL files can I upload?',
    answer: 'Binary or ASCII .stl files up to 300 MB, from any CAD program, slicer, 3D scanner or model site.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an STL to OBJ conversion take?',
    answer: 'It depends on the file. Large meshes take longer, and we email you when the file is ready.',
  },
  {
    question: 'Are my STL files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const STL_TO_OFF_FAQS = [
  {
    question: 'What is an OFF file?',
    answer: 'OFF (Object File Format) is a plain-text polygon mesh format that came from Geomview. It lists the vertex and face counts, then every vertex, then every face. Geometry libraries such as CGAL and libigl read it, and datasets such as ModelNet use it.',
  },
  {
    question: 'How do I convert an STL file to OFF?',
    answer: "Upload the .stl file to the converter at the top of this page and download one OFF mesh. MeshLab, which is free, also opens STL and exports OFF. Marathon OS is the paid route if you'd rather not install anything: first 2 files free, then {{price}}1 credit per file.",
  },
  {
    question: 'Is the Marathon OS STL to OFF converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Is the OFF file ASCII?',
    answer: 'Yes. OFF is a plain-text format, so you can open it in a text editor or parse it with a few lines of code.',
  },
  {
    question: 'Will it load with my dataset code?',
    answer: 'It uses the standard layout: the OFF header on its own line, then the counts, vertices and triangles. Standard OFF readers, such as those in Open3D, trimesh, libigl and CGAL, read it.',
  },
  {
    question: 'Does the converter change my mesh?',
    answer: 'No. We write the same triangles to OFF: nothing is repaired, smoothed, reduced or remeshed. If the STL has holes or flipped triangles, the OFF has them too.',
  },
  {
    question: 'What units is the OFF in?',
    answer: 'The same numbers as your STL. Neither format stores units, so a millimetre STL gives a millimetre OFF, and an inch STL gives an inch OFF.',
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. The conversion comes with a free quality report (PDF). It checks whether the STL and the OFF are watertight, looks for non-manifold edges and degenerate triangles, and compares the size with the STL. That tells you before training or a boolean step whether the mesh is closed.',
  },
  {
    question: 'Can I convert OFF back to STL?',
    answer: 'Yes. Our OFF to STL conversion splits faces into triangles. Any colours in the OFF are dropped.',
  },
  {
    question: 'Which STL files can I upload?',
    answer: 'Binary or ASCII .stl files up to 300 MB. This route has no triangle limit and does not reduce the mesh, so a dense STL gives an equally dense OFF.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an STL to OFF conversion take?',
    answer: 'It depends on the file. Large meshes take longer, and we email you when the file is ready.',
  },
  {
    question: 'Are my STL files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

const STL_TO_PLY_FAQS = [
  {
    question: 'How do I convert an STL file to PLY?',
    answer: "Upload the .stl file to the converter at the top of this page and download one PLY mesh. MeshLab, which is free, also opens STL and exports PLY. Marathon OS is the paid route if you'd rather not install anything: first 2 files free, then {{price}}1 credit per file.",
  },
  {
    question: 'Is the Marathon OS STL to PLY converter free?',
    answer: 'First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire.',
  },
  {
    question: 'Is the PLY binary or ASCII?',
    answer: 'MeshLab, CloudCompare, Open3D and Blender read both forms. If a tool needs one encoding, open the PLY in MeshLab and export it with Binary encoding turned on or off.',
  },
  {
    question: 'Does the converter change my mesh?',
    answer: 'No. We write the same triangles to PLY: nothing is repaired, smoothed, reduced or remeshed. If the STL has holes or flipped triangles, the PLY has them too.',
  },
  {
    question: 'Does the PLY include colours?',
    answer: 'No. STL has no standard colour data, so the PLY has no vertex colours. CloudCompare and MeshLab can colour it later, for example by distance to a scan.',
  },
  {
    question: 'What units is the PLY in?',
    answer: 'The same numbers as your STL. Neither format stores units, so a millimetre STL gives a millimetre PLY, and an inch STL gives an inch PLY.',
  },
  {
    question: 'Can I compare a print or scan with the STL?',
    answer: 'Yes. Load the PLY and your scan in CloudCompare, align them and run a cloud-to-mesh distance to see where they differ.',
  },
  {
    question: 'Do I get a quality report?',
    answer: 'Yes. The conversion comes with a free quality report (PDF). It checks whether the STL and the PLY are watertight, looks for non-manifold edges and degenerate triangles, and compares the size with the STL.',
  },
  {
    question: 'Can I convert PLY back to STL?',
    answer: "Yes. Our PLY to STL conversion splits faces into triangles; PLY colours don't carry over to STL.",
  },
  {
    question: 'Which STL files can I upload?',
    answer: 'Binary or ASCII .stl files up to 300 MB, from any CAD program, slicer, 3D scanner or model site.',
  },
  {
    question: 'Do I need an account?',
    answer: 'To upload your own file, sign in with Google or an emailed code. The sample file works without signing in.',
  },
  {
    question: 'How long does an STL to PLY conversion take?',
    answer: 'It depends on the file. Large meshes take longer, and we email you when the file is ready.',
  },
  {
    question: 'Are my STL files private?',
    answer: "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically after 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy.",
  },
];

/**
 * Swap live price tokens in FAQ answers.
 * - {{price}} → "$X.XX or " (prefix before "1 credit")
 * - {{singlePrice}} → "$X.XX" (standalone single download)
 * - {{packPrice}} → lowest credit-pack per-file label
 */
/**
 * Fill {{price}} / {{singlePrice}} / {{packPrice}} tokens and, when `pricingInfo` is
 * given, rewrite the "first 2 free" wording to the admin's active free plan.
 */
export function withConverterFaqPrice(faqs, priceLabel, packPriceLabel = '', pricingInfo = null) {
  const paid = priceLabel ? `${priceLabel} or ` : '';
  const single = priceLabel || 'a one-time payment';
  const pack = packPriceLabel || 'a lower per-file rate';
  return (faqs || []).map((item) => ({
    ...item,
    question: applyConverterFreePlanText(item.question, pricingInfo),
    answer: applyConverterFreePlanText(
      String(item.answer || '')
        .replaceAll('{{price}}', paid)
        .replaceAll('{{singlePrice}}', single)
        .replaceAll('{{packPrice}}', pack),
      pricingInfo,
    ),
  }));
}

/** Format-pair FAQs for /tools/convert-{from}-to-{to} pages (B5.2). Falls back to generic list. */
export function getConverterFaqQuestions(conversionParams) {
  if (!conversionParams) return cadConverterFaqQuestions;

  const pairKey = String(conversionParams).toLowerCase().split('/').filter(Boolean).pop();
  if (pairKey === 'step-to-3dm') return STEP_TO_3DM_FAQS;
  if (pairKey === 'step-to-3mf') return STEP_TO_3MF_FAQS;
  if (pairKey === 'step-to-brep') return STEP_TO_BREP_FAQS;
  if (pairKey === 'step-to-iges') return STEP_TO_IGES_FAQS;
  if (pairKey === 'step-to-off') return STEP_TO_OFF_FAQS;
  if (pairKey === 'step-to-ply') return STEP_TO_PLY_FAQS;
  if (pairKey === 'step-to-stl') return STEP_TO_STL_FAQS;
  if (pairKey === 'stl-to-step') return STL_TO_STEP_FAQS;
  if (pairKey === 'stl-to-3dm') return STL_TO_3DM_FAQS;
  if (pairKey === 'stl-to-3mf') return STL_TO_3MF_FAQS;
  if (pairKey === 'stl-to-brep') return STL_TO_BREP_FAQS;
  if (pairKey === 'stl-to-iges') return STL_TO_IGES_FAQS;
  if (pairKey === 'stl-to-obj') return STL_TO_OBJ_FAQS;
  if (pairKey === 'stl-to-off') return STL_TO_OFF_FAQS;
  if (pairKey === 'stl-to-ply') return STL_TO_PLY_FAQS;
  if (pairKey === 'iges-to-3dm') return IGES_TO_3DM_FAQS;
  if (pairKey === 'iges-to-3mf') return IGES_TO_3MF_FAQS;
  if (pairKey === 'iges-to-brep') return IGES_TO_BREP_FAQS;
  if (pairKey === 'iges-to-obj') return IGES_TO_OBJ_FAQS;
  if (pairKey === 'iges-to-off') return IGES_TO_OFF_FAQS;
  if (pairKey === 'iges-to-ply') return IGES_TO_PLY_FAQS;
  if (pairKey === 'iges-to-step') return IGES_TO_STEP_FAQS;
  if (pairKey === 'iges-to-stl') return IGES_TO_STL_FAQS;
  if (THREE_MF_PAIR_FAQS[pairKey]) return THREE_MF_PAIR_FAQS[pairKey];

  const uniquePage = getUniquePairPage(conversionParams);
  if (uniquePage?.faqs?.length) return uniquePage.faqs;

  const { from, to } = parseConversionParams(conversionParams);
  if (!from || !to) return cadConverterFaqQuestions;

  const fromUpper = from.toUpperCase();
  const toUpper = to.toUpperCase();
  const fromExt = getFormatExtensions(from);
  const toExt = getFormatExtensions(to);

  return [
    {
      question: `How do I convert ${fromUpper} to ${toUpper} online?`,
      answer: `Upload your ${fromUpper} file (${fromExt}) to Marathon OS, choose ${toUpper} as the output format, and download the converted file when it is ready. No desktop software installation is required.`,
    },
    {
      question: `Why convert ${fromUpper} to ${toUpper}?`,
      answer: getWhyConvertAnswer(from, to),
    },
    {
      question: `What ${fromUpper} and ${toUpper} file extensions are supported?`,
      answer: `This converter accepts ${fromExt} input files and outputs ${toExt}. Upload up to 300 MB per file.`,
    },
    {
      question: `Is the ${fromUpper} to ${toUpper} converter free?`,
      answer: `Your first 2 CAD file conversions on Marathon OS are free, any size up to 300 MB. Free conversions are counted per account and per device. After that, each converted file needs a small fee or 1 credit, paid only when you download it.`,
    },
    {
      question: 'How is my data stored and secured?',
      answer:
        'Uploads and downloads use HTTPS. Files are processed in the cloud and deleted automatically after 7 days. Converted files are not added to the public CAD library unless you publish them.',
    },
    {
      question: 'Do I need any special software or training?',
      answer: `No — upload your ${fromUpper} file and download ${toUpper} directly in your browser. No plugins or desktop CAD tools required.`,
    },
    {
      question: `Can I convert large ${fromUpper} models to ${toUpper}?`,
      answer: `Yes. You can upload files up to 300 MB for ${fromUpper} to ${toUpper} conversion. Large assemblies can take several minutes; we email you when the file is ready.`,
    },
  ];
}

export const cadConverterFaqQuestions = [
  {
    question: 'What is Marathon OS 3D CAD File Converter?',
    answer:
      'A browser-based tool for converting common CAD, mesh, and 2D drawing formats without installing desktop software.',
  },
  {
    question: 'Which file formats are supported?',
    answer:
      'STEP (.step, .stp), IGES (.igs, .iges), STL (.stl), PLY (.ply), OFF (.off), BREP (.brp, .brep), OBJ (.obj), 3DM (.3dm), 3MF (.3mf), DWG (.dwg), and DXF (.dxf).',
  },
  {
    question: 'Is the converter free to use?',
    answer: 'Your first 2 CAD file conversions are free, any size up to 300 MB. Free conversions are counted per account and per device. After that, each converted file needs a small fee or 1 credit, paid only when you download it.',
  },
  {
    question: 'What is the maximum file size?',
    answer: 'You can upload files up to 300 MB.',
  },
  {
    question: 'How is my data stored and secured?',
    answer:
      'Uploads and downloads use HTTPS. Files are processed in the cloud and deleted automatically after 7 days. Converted files are not added to the public CAD library unless you publish them.',
  },
  {
    question: 'Do I need any special software or training?',
    answer: 'No—just upload your file and convert it directly in your browser. No downloads or plugins required.',
  },
  {
    question: 'Can I convert large and complex CAD models?',
    answer:
      'Yes. Uploads are supported up to 300 MB. Large assemblies can take several minutes; we email you when the file is ready.',
  },
];

export const cadViewerFaqQuestions = [
  {
    question: 'What is a CAD viewer?',
    answer:
      'A CAD viewer lets you open and preview 2D/3D CAD files without editing them—useful for quick reviews and sharing.',
  },
  {
    question: 'Can I open STEP and IGES files online?',
    answer: 'Yes—upload your .step/.stp or .igs/.iges file to preview it directly in your browser.',
  },
  {
    question: 'Do I need to install any software?',
    answer: 'No. Marathon OS CAD Viewer is browser-based—no downloads required.',
  },
  {
    question: 'Which file formats are supported?',
    answer: 'STEP/STP, IGES/IGS, STL, OBJ, PLY, OFF, BREP, 3DM, 3MF, DXF and DWG. DXF opens immediately. DWG is converted to DXF first.',
  },
  {
    question: 'Is this CAD viewer free?',
    answer:
      'Yes. You can preview CAD files online for free, with uploads up to 300 MB per file (DWG/DXF up to 150 MB).',
  },
  {
    question: 'What is the max file size?',
    answer: 'Up to 300 MB per upload (DWG/DXF up to 150 MB).',
  },
  {
    question: 'Will my file stay private?',
    answer:
      'Uploads use HTTPS. Files stay private and are deleted automatically after 7 days. See the Privacy Policy for details.',
  },
  {
    question: 'Why does my model look broken (holes/missing faces)?',
    answer:
      'Some CAD exchange formats (especially surface-based files like IGES) may import with gaps. Try converting to STEP or re-exporting with healed/stitched surfaces.',
  },
  {
    question: 'Can I convert my file to another format?',
    answer: 'Yes—use the 3D File Converter at /tools/3d-cad-file-converter.',
  },
  {
    question: 'Does it work on Mac / Windows?',
    answer:
      'Yes—because it runs in your browser (no installation needed), it works on Mac and Windows with a modern browser.',
  },
];

export function getViewerFaqQuestions(cadType, options = {}) {
  const uniquePage = getUniqueViewerPage(cadType, options);
  if (uniquePage?.faqs?.length) return uniquePage.faqs;
  return cadViewerFaqQuestions;
}
