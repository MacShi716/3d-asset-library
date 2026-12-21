# indian-block-printing-workshop-pack QA Report

- Generated: 2026-12-21 22:37 CST
- Models: 16
- Triangles total: 111644
- All pass: True
- Reimport all_ok: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| carved-sheesham-printing-blocks | 8456 | True | True | True | True | True |
| padded-block-printing-table | 13058 | True | True | True | True | True |
| indigo-madder-dye-vats | 5990 | True | True | True | True | True |
| bamboo-cloth-drying-rack | 5972 | True | True | True | True | True |
| handblock-printed-cloth-rolls | 4844 | True | True | True | True | True |
| natural-dye-pigment-jars | 12358 | True | True | True | True | True |
| wooden-block-storage-rack | 14316 | True | True | True | True | True |
| copper-dye-boiling-hearth | 5204 | True | True | True | True | True |
| printing-mallet-and-chisels | 3632 | True | True | True | True | True |
| alum-mordant-bucket-set | 9010 | True | True | True | True | True |
| cloth-rinsing-stone-trough | 3742 | True | True | True | True | True |
| finished-sari-display-stand | 5668 | True | True | True | True | True |
| pigment-grinding-sil-batta | 3296 | True | True | True | True | True |
| workshop-printing-stool | 6556 | True | True | True | True | True |
| dabu-mud-resist-tray | 5930 | True | True | True | True | True |
| workshop-sheesham-storage-cabinet | 3612 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–15,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- FBX files are binary (`Kaydara FBX Binary`)
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet 1600×1896
- Preview luminance checked: not black, not blank
- Each model keeps named part meshes under a root empty

## Known simplifications

- Procedural hard-surface / low-poly forms; carved paisley and buti motifs are simplified relief, not hand-cut joinery
- No image textures; colors come from PBR base colors only
- Dye liquids in open vats are opaque discs rather than refractive volumes
- Cloth is lightly solidified planes; folds and drape are simplified
