# korean-hanji-papermaking-workshop-pack QA Report

- Generated: 2026-12-21 23:21 CST
- Models: 16
- Triangles total: 110916
- All pass: True
- Reimport all_ok: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| dak-bark-soaking-trough | 3836 | True | True | True | True | True |
| dak-bark-steaming-cauldron | 8272 | True | True | True | True | True |
| pulp-beating-stone-table | 3664 | True | True | True | True | True |
| hanji-sheet-forming-bamboo-screen | 11868 | True | True | True | True | True |
| pulp-stirring-wooden-vat | 9600 | True | True | True | True | True |
| wet-hanji-press-rack | 10748 | True | True | True | True | True |
| hanji-drying-board-wall | 4032 | True | True | True | True | True |
| finished-hanji-stack | 5244 | True | True | True | True | True |
| hanji-scroll-rack | 6864 | True | True | True | True | True |
| papermaking-tool-rack | 6632 | True | True | True | True | True |
| dak-bark-raw-bundle | 9380 | True | True | True | True | True |
| pulp-filtering-bamboo-sieve | 7080 | True | True | True | True | True |
| hanji-lantern-skeleton | 6532 | True | True | True | True | True |
| hanji-mounting-workbench | 5344 | True | True | True | True | True |
| workshop-wooden-door-window | 7964 | True | True | True | True | True |
| hanji-paper-storage-cabinet | 3856 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- FBX files are binary (`Kaydara FBX Binary`)
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet 1600×1856
- Preview luminance checked: not black, not blank
- Each model keeps named part meshes under a root empty

## Known simplifications

- Procedural hard-surface / low-poly forms; bark fibers, bamboo screen weave, and drying-board grain are simplified geometry, not scanned craft detail
- No image textures; colors come from PBR base colors only
- Soaking water, vat pulp, and lye surfaces are translucent discs rather than refractive volumes
- Hanji sheets are thin solidified planes; wrinkles, deckle edges, and wet drape are simplified
- Lantern ribs and window lattice are regular procedural repeats rather than hand-tied joinery
