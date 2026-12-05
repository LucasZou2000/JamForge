# model-faceted-markings · Keep a painted marking on a tapered shell

An inspection scale drawn around a vessel floats at its narrow end and disappears inside its wide end. The marking and shell use different radii. For paint that belongs permanently to the object, author it in the shell's UV parameterization. For replaceable labels on an editable mesh, project the label vertices onto the actual triangles in the object's local frame when building the asset. Rebuild the attachment if the shell changes.

## Source study

In the Sol commercial-airliner study, `section` and `skin` generate changing cross sections. The painted features use the same longitudinal and angular coordinates on the body's texture. This keeps the surface and its markings together across a changing profile. Source ID `TJ-gen_b747_45`, SHA-256 `00d88ea47367937fc130a9c34fba51ef3c224e8c305d0cdc3ad21829677637e1`. The scene is CC BY-NC 4.0. This library includes an independent measuring-pot experiment using stock Three.js geometry. [Source scene](https://threejseval.com/api/scene/gen_b747_45)

## Replay

From the case library run `npm ci` and `node lab/faceted-markings.mjs`. The original r185 fixture places 41 samples of a spiral scale on a 1 m high pot that widens from 0.20 to 0.42 m radius. It targets a 0.5 mm radial lift. A raycast measures the surface during authoring. A separate regular-polygon calculation checks the signed gap to the wall. Negative values put the marking inside the mesh. [Executable comparison](../lab/faceted-markings.mjs)

| Side faces | Constant cylinder, min to max (mm) | Buried samples | Smooth taper, min to max (mm) | Actual triangles, min to max (mm) |
| ---: | ---: | ---: | ---: | ---: |
| 8 | −79.823 to 109.607 | 17 of 41 | 1.224 to 31.090 | 0.500 to 0.500 |
| 32 | −94.432 to 97.333 | 20 of 41 | 0.533 to 2.368 | 0.500 to 0.500 |

The smoother analytic cone reduces one error but can leave a label 31 mm above the eight-sided wall. Increasing tessellation reduces that error at a geometry cost. A projected overlay needs enough vertices along bends and across face boundaries. The measurements cover the sampled vertices and radial gap on a convex shell. Check the space between vertices, depth precision and actual readability in a rendered frame. A concave or double-wall object also needs an explicit choice of target face.
