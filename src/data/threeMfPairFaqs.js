export const THREE_MF_PAIR_FAQS = {
  "3mf-to-3dm": [
    {
      "question": "How do I convert a 3MF file to 3DM?",
      "answer": "Upload the .3mf file to the converter at the top of this page and download a Rhino 7 .3dm with the printable objects as one mesh object, in millimetres. First 2 files free, then {{price}}1 credit per file."
    },
    {
      "question": "Will the 3DM have NURBS surfaces?",
      "answer": "No. A 3MF is triangles, and our 3DM keeps them as a mesh. For faces you can edit, convert 3MF to STEP and open the STEP in Rhino. That rebuild fits planes, cylinders, cones and free-form surfaces where the mesh allows."
    },
    {
      "question": "Is the Marathon OS 3MF to 3DM converter free?",
      "answer": "First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire."
    },
    {
      "question": "Which Rhino versions open the file?",
      "answer": "It's a Rhino 7 file, so Rhino 7 and Rhino 8 open it. Rhino 6 and earlier can't open Rhino 7 files. rhino3dm in Python or JavaScript can read it too."
    },
    {
      "question": "What units does the 3DM use?",
      "answer": "The coordinates are in millimetres. A 3MF stores its unit and we scale to millimetres, so a 3MF saved in inches comes out at the right size. Open or import it into a millimetre document so Rhino doesn't rescale it."
    },
    {
      "question": "What happens to the separate objects and colours in my 3MF?",
      "answer": "The printable objects are merged into one mesh object, each in its place. Colours, painted regions, object names and print settings aren't carried over, and there are no Rhino layers. Use ExplodeMesh in Rhino to split pieces that don't touch."
    },
    {
      "question": "Does the converter change the mesh?",
      "answer": "No repair, smoothing, reduction or remeshing. The objects are merged into one mesh and scaled to millimetres; the triangles are otherwise as they were."
    },
    {
      "question": "Can I edit the mesh in Rhino?",
      "answer": "You can move, scale, cut and join it with Rhino's mesh tools. MeshToNURB turns each triangle into a flat surface, which isn't a smooth NURBS model."
    },
    {
      "question": "Do I get a quality report?",
      "answer": "Usually, yes: a free PDF report is made alongside the file when it can be. For a mesh-to-mesh job like this it compares the mesh taken from the 3MF with the result: watertight, manifold edges, degenerate triangles and bounding box. The 3DM itself is checked through a mesh copy."
    },
    {
      "question": "Which 3MF files can I upload?",
      "answer": ".3mf files up to 300 MB, one at a time: slicer projects from Bambu Studio, OrcaSlicer or PrusaSlicer, exports from CAD programs, or models from MakerWorld and Printables."
    },
    {
      "question": "Do I need an account?",
      "answer": "To upload your own file, sign in with Google or an emailed code."
    },
    {
      "question": "How long does a 3MF to 3DM conversion take?",
      "answer": "It depends on the file. There is no surface fitting on this route, so it is usually quicker than 3MF to STEP. We email you when the file is ready."
    },
    {
      "question": "Are my 3MF files private?",
      "answer": "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy."
    }
  ],
  "3mf-to-brep": [
    {
      "question": "How do I convert a 3MF file to BREP?",
      "answer": "Upload the .3mf file to the converter at the top of this page and download the BREP file. FreeCAD, which is free, can import a mesh, turn it into a shape and export BREP, but every triangle becomes a face there. Ours merges flat areas and fits curves first. First 2 files free, then {{price}}1 credit per file."
    },
    {
      "question": "Is the Marathon OS 3MF to BREP converter free?",
      "answer": "First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire."
    },
    {
      "question": "What is a BREP file?",
      "answer": "A .brep (or .brp) file is Open CASCADE's native format for a boundary representation: the surfaces, edges and vertices of a shape. FreeCAD, CadQuery, build123d, gmsh and other tools built on Open CASCADE read it."
    },
    {
      "question": "What units is the BREP in?",
      "answer": "BREP has no unit field, so the file holds bare numbers. They are millimetres: a 3MF stores its unit, and we scale to millimetres before the rebuild. In gmsh, set mesh sizes in millimetres."
    },
    {
      "question": "Why does the BREP open as surfaces instead of a solid?",
      "answer": "Usually because the mesh isn't watertight: an open mesh has no closed shell to make a solid from. Closed meshes normally come back as solids, through the rebuild or the faceted fallback. Close the gaps in the 3MF, for example with your slicer's repair, and convert again."
    },
    {
      "question": "Which surfaces does the rebuild fit?",
      "answer": "Planes, cylinders, cones and free-form B-spline surfaces, where the mesh is clean enough. Spheres and tori aren't fitted; they come back as free-form or faceted faces. Over 1 million triangles, or 400,000 in one body, fitting is skipped and you get one flat face per triangle."
    },
    {
      "question": "Do you repair the mesh first?",
      "answer": "Meshes up to 800,000 triangles are cleaned before the rebuild: degenerate and duplicate triangles are removed, triangles are oriented consistently and small pinholes are closed. Large openings are left alone, because filling them would invent a wall. Bigger meshes go in as they are."
    },
    {
      "question": "How do I load several objects from the BREP?",
      "answer": "Every printable object is written into one BREP file. It can load as one shape holding several solids or shells. In CadQuery or build123d, loop over its solids; in FreeCAD, use Part > Compound > Explode compound."
    },
    {
      "question": "Can SolidWorks or Fusion open a BREP file?",
      "answer": "Most commercial CAD programs don't import Open CASCADE .brep files. Convert 3MF to STEP for them instead; it uses the same rebuild."
    },
    {
      "question": "Is .brp the same as .brep?",
      "answer": "Yes. Both extensions are used for the same Open CASCADE format."
    },
    {
      "question": "Can I convert a Bambu Studio or PrusaSlicer project?",
      "answer": "Yes. Bambu Studio, OrcaSlicer and PrusaSlicer projects are 3MF files. We rebuild the printable objects. Objects set not to print, modifiers, negative volumes, support blockers and support enforcers are left out, so they don't turn into extra solids. If every object is set not to print, we keep them all."
    },
    {
      "question": "Do I need an account?",
      "answer": "To upload your own file, sign in with Google or an emailed code."
    },
    {
      "question": "How long does a 3MF to BREP conversion take?",
      "answer": "It depends on the mesh. Fitting surfaces takes longer than a plain mesh conversion, especially on large or dense meshes. We email you when the file is ready."
    },
    {
      "question": "Are my 3MF files private?",
      "answer": "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy."
    }
  ],
  "3mf-to-iges": [
    {
      "question": "How do I convert a 3MF file to IGES?",
      "answer": "Upload the .3mf file to the converter at the top of this page and download the IGES file. FreeCAD, which is free, can import a mesh and export IGES, but every triangle becomes a face there. Ours merges flat areas and fits curves first. First 2 files free, then {{price}}1 credit per file."
    },
    {
      "question": "Is the Marathon OS 3MF to IGES converter free?",
      "answer": "First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire."
    },
    {
      "question": "What is the difference between IGS and IGES?",
      "answer": "None. .igs and .iges are two extensions for the same format, and IGES readers accept both."
    },
    {
      "question": "What units is the IGES in?",
      "answer": "Millimetres. The 3MF's unit is converted, and the IGES unit flag is set to millimetres, so CAM and CAD programs import it at the right size."
    },
    {
      "question": "Will the IGES open as a solid?",
      "answer": "It can. When the rebuild gives a closed solid and the B-rep version keeps every face, the file is written in IGES B-rep mode (type 186), which CAD programs open as a solid. Otherwise you get trimmed surfaces (type 144) to knit in your CAD program. An open mesh always gives surfaces."
    },
    {
      "question": "Will my CAM program see the holes?",
      "answer": "Where the rebuild fits a cylinder, a hole is one cylindrical face your CAM can select. Holes exported with few segments may not fit and stay faceted. Spheres and tori aren't fitted at all."
    },
    {
      "question": "Do you repair the mesh first?",
      "answer": "Meshes up to 800,000 triangles are cleaned before the rebuild: degenerate and duplicate triangles are removed, triangles are oriented consistently and small pinholes are closed. Large openings are left alone, because filling them would invent a wall. Bigger meshes go in as they are."
    },
    {
      "question": "Should I send a supplier STEP or IGES?",
      "answer": "STEP, if they accept it: it's the current standard, and 3MF to STEP uses the same rebuild. Send IGES when their CAM or CAD system asks for it."
    },
    {
      "question": "Can I convert a Bambu Studio or PrusaSlicer project?",
      "answer": "Yes. Bambu Studio, OrcaSlicer and PrusaSlicer projects are 3MF files. We rebuild the printable objects. Objects set not to print, modifiers, negative volumes, support blockers and support enforcers are left out, so they don't turn into extra solids. If every object is set not to print, we keep them all."
    },
    {
      "question": "Do I get a quality report?",
      "answer": "Usually, yes: a free PDF report is made when it can be. It says whether the mesh was watertight, whether the IGES is a closed solid, and how its size compares with the 3MF. The editable-features score isn't given for IGES."
    },
    {
      "question": "Do I need an account?",
      "answer": "To upload your own file, sign in with Google or an emailed code."
    },
    {
      "question": "How long does a 3MF to IGES conversion take?",
      "answer": "It depends on the mesh. Fitting surfaces takes longer than a plain mesh conversion, especially on large or dense meshes. We email you when the file is ready."
    },
    {
      "question": "Are my 3MF files private?",
      "answer": "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy."
    }
  ],
  "3mf-to-obj": [
    {
      "question": "How do I convert a 3MF file to OBJ?",
      "answer": "Upload the .3mf file to the converter at the top of this page and download one OBJ mesh in millimetres. Blender can also import 3MF with an add-on and export OBJ. Ours needs no install: first 2 files free, then {{price}}1 credit per file."
    },
    {
      "question": "Is the Marathon OS 3MF to OBJ converter free?",
      "answer": "First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire."
    },
    {
      "question": "Why is my OBJ 1000 times too big in Blender?",
      "answer": "OBJ files don't store units. Ours is written in millimetres, and Blender reads 1 unit as 1 metre. Set Scale to 0.001 in Blender's OBJ importer, or scale the object after import."
    },
    {
      "question": "What happens to the separate objects in my 3MF?",
      "answer": "The printable objects are merged into one mesh object, each where it sat on the build plate. In Blender, Separate > By Loose Parts splits pieces that don't touch. Object names aren't carried over."
    },
    {
      "question": "Will colours or textures carry over?",
      "answer": "No. Colours and painted regions are dropped during conversion, no .mtl material file is written and the OBJ has no UV coordinates. Assign materials in your 3D tool, and unwrap UVs before texturing."
    },
    {
      "question": "Can I convert a Bambu Studio or PrusaSlicer project?",
      "answer": "Yes. Slicer projects are 3MF files. We read the printable objects; objects set not to print, modifiers, negative volumes, support blockers and support enforcers are left out. If every object is set not to print, we keep them all."
    },
    {
      "question": "Does the converter change the mesh?",
      "answer": "No repair, smoothing, reduction or remeshing. The objects are merged into one mesh and scaled to millimetres. For games or the web, reduce the triangle count yourself after import."
    },
    {
      "question": "Do I get a quality report?",
      "answer": "Usually, yes: a free PDF report is made alongside the file when it can be. It compares the mesh taken from the 3MF with the OBJ: watertight, manifold edges, degenerate triangles and bounding box."
    },
    {
      "question": "Can I convert OBJ back to 3MF?",
      "answer": "Yes. Our OBJ to 3MF conversion reads the OBJ as millimetres and writes it as one 3MF object, without colours."
    },
    {
      "question": "Do I need an account?",
      "answer": "To upload your own file, sign in with Google or an emailed code."
    },
    {
      "question": "How long does a 3MF to OBJ conversion take?",
      "answer": "Usually not long: nothing is fitted or repaired on this route. Large meshes take longer, and we email you when the file is ready."
    },
    {
      "question": "Are my 3MF files private?",
      "answer": "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy."
    }
  ],
  "3mf-to-off": [
    {
      "question": "What is an OFF file?",
      "answer": "OFF (Object File Format) is a plain-text polygon mesh format that came from Geomview. It lists the vertex and face counts, then every vertex, then every face. Geometry libraries such as CGAL and libigl read it, and datasets such as ModelNet use it."
    },
    {
      "question": "How do I convert a 3MF file to OFF?",
      "answer": "Upload the .3mf file to the converter at the top of this page and download one OFF mesh in millimetres. First 2 files free, then {{price}}1 credit per file."
    },
    {
      "question": "Is the Marathon OS 3MF to OFF converter free?",
      "answer": "First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire."
    },
    {
      "question": "Is the OFF file ASCII?",
      "answer": "Yes. You can open it in a text editor or parse it with a few lines of code. For large meshes, a binary format such as PLY is smaller."
    },
    {
      "question": "What happens to the separate objects in my 3MF?",
      "answer": "The printable objects are merged into one vertex and face list, each in its place. Pieces that don't touch stay separate connected components, so split them by connectivity if you need one part per file."
    },
    {
      "question": "What units is the OFF in?",
      "answer": "Millimetres, converted from the unit stored in the 3MF. OFF has no unit field, so normalise or scale the mesh in your own code if your model expects a unit sphere or cube."
    },
    {
      "question": "Is the mesh watertight?",
      "answer": "Only if the 3MF was. Nothing is repaired, smoothed, reduced or remeshed on this route. The free quality report, when it's produced, says whether the source and the output are watertight and manifold."
    },
    {
      "question": "Can I convert a Bambu Studio or PrusaSlicer project?",
      "answer": "Yes. We read the printable objects; objects set not to print, modifiers, negative volumes, support blockers and support enforcers are left out of the OFF. If every object is set not to print, we keep them all."
    },
    {
      "question": "Can I convert OFF back to 3MF?",
      "answer": "Yes. Our OFF to 3MF conversion reads the OFF as millimetres and writes it as one 3MF object."
    },
    {
      "question": "Do I need an account?",
      "answer": "To upload your own file, sign in with Google or an emailed code."
    },
    {
      "question": "How long does a 3MF to OFF conversion take?",
      "answer": "Usually not long: nothing is fitted or repaired on this route. Large meshes take longer, and we email you when the file is ready."
    },
    {
      "question": "Are my 3MF files private?",
      "answer": "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy."
    }
  ],
  "3mf-to-ply": [
    {
      "question": "How do I convert a 3MF file to PLY?",
      "answer": "Upload the .3mf file to the converter at the top of this page and download one binary PLY in millimetres. First 2 files free, then {{price}}1 credit per file."
    },
    {
      "question": "Is the Marathon OS 3MF to PLY converter free?",
      "answer": "First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire."
    },
    {
      "question": "Is the PLY binary or ASCII?",
      "answer": "Binary, the compact form MeshLab, CloudCompare and Open3D read. If you need ASCII, open it in MeshLab and export with Binary encoding turned off."
    },
    {
      "question": "Can I use it to compare a scan of my print with the model?",
      "answer": "Yes. Load the PLY and your scan in CloudCompare, align them and compute cloud-to-mesh distances. Keep only the scanned part in the 3MF before converting, because all printable objects are merged into one mesh."
    },
    {
      "question": "Will colours carry over?",
      "answer": "No. PLY can store per-vertex colour, but colours and painted regions are dropped during conversion, so the PLY has none."
    },
    {
      "question": "What units is the PLY in?",
      "answer": "Millimetres, converted from the unit stored in the 3MF. PLY has no unit field, so scale by 0.001 if your Open3D or PCL code works in metres."
    },
    {
      "question": "Does the converter change the mesh?",
      "answer": "No repair, smoothing, reduction or remeshing. The printable objects are merged into one mesh and scaled to millimetres; objects set not to print, modifiers, negative parts and support blockers or enforcers are left out. If every object is set not to print, we keep them all."
    },
    {
      "question": "Do I get a quality report?",
      "answer": "Usually, yes: a free PDF report is made alongside the file when it can be. It compares the mesh taken from the 3MF with the PLY: watertight, manifold edges, degenerate triangles and bounding box."
    },
    {
      "question": "Can I convert PLY back to 3MF?",
      "answer": "Yes. Our PLY to 3MF conversion reads the PLY as millimetres and writes it as one 3MF object, without colours."
    },
    {
      "question": "Do I need an account?",
      "answer": "To upload your own file, sign in with Google or an emailed code."
    },
    {
      "question": "How long does a 3MF to PLY conversion take?",
      "answer": "Usually not long: nothing is fitted or repaired on this route. Large meshes take longer, and we email you when the file is ready."
    },
    {
      "question": "Are my 3MF files private?",
      "answer": "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy."
    }
  ],
  "3mf-to-step": [
    {
      "question": "How do I convert a 3MF file to STEP?",
      "answer": "Upload the .3mf file to the converter at the top of this page and download the .step file. FreeCAD, which is free, can import a mesh and turn it into a shape, but every triangle becomes a face there. Ours merges flat areas and fits curves first. First 2 files free, then {{price}}1 credit per file."
    },
    {
      "question": "Is the Marathon OS 3MF to STEP converter free?",
      "answer": "First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire."
    },
    {
      "question": "Can I convert 3MF to STP?",
      "answer": "Yes. .stp is the short extension for STEP; both are the same format."
    },
    {
      "question": "Which STEP version do I get?",
      "answer": "STEP AP214. AP242 output isn't offered."
    },
    {
      "question": "Do I need to choose units?",
      "answer": "No. A 3MF stores its unit, and we scale it to millimetres before the rebuild, so a 3MF saved in inches comes out at the right size."
    },
    {
      "question": "Why does the STEP open as surfaces instead of a solid?",
      "answer": "Usually because the mesh isn't watertight: an open mesh has no closed shell to make a solid from. Closed meshes normally come back as solids, through the rebuild or the faceted fallback. Close the gaps in the 3MF, for example with your slicer's repair, and convert again."
    },
    {
      "question": "Which surfaces does the rebuild fit?",
      "answer": "Planes, cylinders, cones and free-form B-spline surfaces, where the mesh is clean enough. Spheres and tori, such as rounded fillets, aren't fitted; they come back as free-form or faceted faces. Holes exported with more segments fit better."
    },
    {
      "question": "What happens with very large 3MF files?",
      "answer": "Over 1 million triangles, or 400,000 in one body, surface fitting is skipped. You get a faceted model with one flat face per triangle, and very dense meshes are simplified first. Reduce the mesh in your slicer or Blender first if you want the full rebuild."
    },
    {
      "question": "Do you repair the mesh first?",
      "answer": "Meshes up to 800,000 triangles are cleaned before the rebuild: degenerate and duplicate triangles are removed, triangles are oriented consistently and small pinholes are closed. Large openings are left alone, because filling them would invent a wall. Bigger meshes go in as they are."
    },
    {
      "question": "Is this an AI 3MF to STEP converter?",
      "answer": "It doesn't use generative AI. The rebuild fits surfaces to the mesh with geometry algorithms, so it doesn't invent detail the mesh doesn't have. There's no feature tree in the result."
    },
    {
      "question": "What happens to a multi-plate slicer project?",
      "answer": "Every printable object, from every plate, is rebuilt in its place in one STEP file, without names or colours. Objects set not to print, modifiers, negative volumes, support blockers and support enforcers are left out (if every object is set not to print, we keep them all). Delete the objects you don't want in the slicer first."
    },
    {
      "question": "Do I get a quality report?",
      "answer": "Usually, yes: a free PDF report is made when it can be. It says whether the mesh was watertight, whether the STEP is a closed solid, how its size compares with the 3MF and how much of it is editable faces rather than triangles."
    },
    {
      "question": "Do I need an account?",
      "answer": "To upload your own file, sign in with Google or an emailed code."
    },
    {
      "question": "How long does a 3MF to STEP conversion take?",
      "answer": "It depends on the mesh. Fitting surfaces takes longer than a plain mesh conversion, especially on large or dense meshes. We email you when the file is ready."
    },
    {
      "question": "Are my 3MF files private?",
      "answer": "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy."
    }
  ],
  "3mf-to-stl": [
    {
      "question": "How do I convert a 3MF file to STL?",
      "answer": "Upload the .3mf file to the converter at the top of this page and download one binary STL in millimetres. Bambu Studio, PrusaSlicer and OrcaSlicer can also open a 3MF and export STL themselves. Ours works without a slicer: first 2 files free, then {{price}}1 credit per file."
    },
    {
      "question": "Is the Marathon OS 3MF to STL converter free?",
      "answer": "First 2 files free, any size up to 300 MB. Free conversions are counted per account and per device. After that, {{price}}1 credit per file. Credit packs bring it down to {{packPrice}} per file. Prices include tax, you pay only when you click Download and credits never expire."
    },
    {
      "question": "Why do I get one STL instead of several?",
      "answer": "We merge the printable objects into one STL, each in its place. Bambu Studio, PrusaSlicer and OrcaSlicer can split it into parts, or export one STL per object straight from the 3MF."
    },
    {
      "question": "What happens to a multi-plate project?",
      "answer": "Objects from every plate go into the one STL, at their positions in the project. If you only want one plate, delete the other plates' objects in the slicer before you convert."
    },
    {
      "question": "Will colours or AMS painting carry over?",
      "answer": "No. Colours and painted regions are dropped during conversion, and STL has no standard colour data. Keep the 3MF for multi-colour prints."
    },
    {
      "question": "What units is the STL in?",
      "answer": "Millimetres. A 3MF stores its unit, and we convert it, so a 3MF saved in inches comes out at the right size. STL has no unit field, and slicers read STL as millimetres, so it imports at the right size."
    },
    {
      "question": "Are modifiers, support blockers and enforcers included?",
      "answer": "No. Objects set not to print, modifiers, negative volumes, support blockers and support enforcers are left out, so they don't print as solid parts. If every object is set not to print, we keep them rather than return an empty file."
    },
    {
      "question": "Does the converter change the mesh?",
      "answer": "No repair, smoothing, reduction or remeshing. The objects are merged into one mesh and scaled to millimetres, so a 3MF that slices cleanly gives an STL that slices cleanly."
    },
    {
      "question": "Do I get a quality report?",
      "answer": "Usually, yes: a free PDF report is made alongside the file when it can be. It says whether the 3MF and the STL are watertight and manifold, which is worth knowing before you slice."
    },
    {
      "question": "Can I convert STL back to 3MF?",
      "answer": "Yes. Our STL to 3MF conversion writes the triangles as one 3MF object, with millimetres stored."
    },
    {
      "question": "Do I need an account?",
      "answer": "To upload your own file, sign in with Google or an emailed code."
    },
    {
      "question": "How long does a 3MF to STL conversion take?",
      "answer": "Usually not long: nothing is fitted or repaired on this route. Large meshes take longer, and we email you when the file is ready."
    },
    {
      "question": "Are my 3MF files private?",
      "answer": "Uploads and downloads use HTTPS. Uploaded and converted files are deleted automatically within 7 days, and converted files aren't added to the public CAD library unless you publish them. You keep ownership of your design. See the Privacy Policy."
    }
  ]
};
