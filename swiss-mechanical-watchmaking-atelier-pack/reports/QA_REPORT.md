# swiss-mechanical-watchmaking-atelier-pack QA Report

- Generated: 2026-12-22 05:34 CST
- Models: 16
- Triangles total: 74994
- All pass: True

| slug | tris | grounded | origin | connected | voxel4mm | preview | tris match | pass |
|---|---:|---|---|---|---|---|---|---|
| watchmakers-oak-worktable-with-armrests | 8444 | True | True | True | True | True | True | True |
| precision-brass-watchmakers-lathe | 3756 | True | True | True | True | True | True | True |
| jeweling-staking-tool-set-stand | 3224 | True | True | True | True | True | True | True |
| articulated-desk-magnifier-lamp | 4844 | True | True | True | True | True | True | True |
| poising-caliper-and-balance-wheel-stand | 2880 | True | True | True | True | True | True | True |
| mainspring-winder-wooden-chest | 6884 | True | True | True | True | True | True | True |
| ultrasonic-parts-cleaning-jar-carousel | 2508 | True | True | True | True | True | True | True |
| escapement-gear-train-display-model | 5380 | True | True | True | True | True | True | True |
| micro-screwdriver-rotating-carousel | 3292 | True | True | True | True | True | True | True |
| pocket-watch-timing-regulator-clock | 7560 | True | True | True | True | True | True | True |
| case-opener-bench-press | 3304 | True | True | True | True | True | True | True |
| loupe-tweezers-and-oiler-tray | 3704 | True | True | True | True | True | True | True |
| dial-enameling-mini-kiln | 4556 | True | True | True | True | True | True | True |
| movement-holder-and-dust-cover-dome | 2850 | True | True | True | True | True | True | True |
| brass-caliper-and-micrometer-rack | 3416 | True | True | True | True | True | True | True |
| parts-drawer-cabinet-for-gears | 8392 | True | True | True | True | True | True | True |

## Checks

- Pack triangle total targeted at 60,000–130,000
- GLB Y-up grounded at y=0 (error < 1 mm), origin at bottom center
- GLB and OBJ triangle counts match the manifest
- Sub-part world AABB connectivity: gap tolerance 1 mm, every model is one connected component
- 4 mm voxel connectivity on sampled triangle surfaces: every model is one connected component
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- FBX binary header present; OBJ/MTL exported beside each GLB
- Degenerate faces removed; mesh normals made consistent

## GLB connectivity

| slug | glb tris | parts | aabb components | voxel components | min Y |
|---|---:|---:|---:|---:|---:|
| watchmakers-oak-worktable-with-armrests | 8444 | 34 | 1 | 1 | 0.000000 |
| precision-brass-watchmakers-lathe | 3756 | 22 | 1 | 1 | 0.000000 |
| jeweling-staking-tool-set-stand | 3224 | 28 | 1 | 1 | 0.000000 |
| articulated-desk-magnifier-lamp | 4844 | 20 | 1 | 1 | 0.000000 |
| poising-caliper-and-balance-wheel-stand | 2880 | 20 | 1 | 1 | 0.000000 |
| mainspring-winder-wooden-chest | 6884 | 36 | 1 | 1 | 0.000000 |
| ultrasonic-parts-cleaning-jar-carousel | 2508 | 30 | 1 | 1 | 0.000000 |
| escapement-gear-train-display-model | 5380 | 90 | 1 | 1 | 0.000000 |
| micro-screwdriver-rotating-carousel | 3292 | 56 | 1 | 1 | 0.000000 |
| pocket-watch-timing-regulator-clock | 7560 | 43 | 1 | 1 | 0.000000 |
| case-opener-bench-press | 3304 | 19 | 1 | 1 | 0.000000 |
| loupe-tweezers-and-oiler-tray | 3704 | 27 | 1 | 1 | 0.000000 |
| dial-enameling-mini-kiln | 4556 | 21 | 1 | 1 | 0.000000 |
| movement-holder-and-dust-cover-dome | 2850 | 26 | 1 | 1 | 0.000000 |
| brass-caliper-and-micrometer-rack | 3416 | 19 | 1 | 1 | 0.000000 |
| parts-drawer-cabinet-for-gears | 8392 | 134 | 1 | 1 | 0.000000 |

## Known simplifications

- 齿轮用轮毂、轮缘与矩形齿概括，没有真实渐开线齿廓
- 游丝与擒纵叉用细环和薄片表示，没有真实盘绕圈数
- 玻璃钟罩、清洗罐与表油为半透明色块，没有折射贴图
- 木材、黄铜与烤蓝钢为纯色 PBR 材质，没有木纹或拉丝贴图
- 表盘刻度用短划表示，没有完整罗马数字或厂名字形
