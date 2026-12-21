# bohemian-crystal-glass-engraving-workshop-pack QA Report

- Generated: 2026-12-22 06:15 CST
- Models: 16
- Triangles total: 87028
- All pass: True

| slug | tris | grounded | origin | connected | voxel4mm | preview | tris match | pass |
|---|---:|---|---|---|---|---|---|---|
| copper-wheel-crystal-engraving-lathe | 7800 | True | True | True | True | True | True | True |
| diamond-wheel-glass-cutting-bench | 3864 | True | True | True | True | True | True | True |
| wooden-polishing-wheel-trough-stand | 1848 | True | True | True | True | True | True | True |
| faceted-bohemian-crystal-decanter-set | 7724 | True | True | True | True | True | True | True |
| ruby-and-cobalt-flashed-vase-rack | 6848 | True | True | True | True | True | True | True |
| crystal-chandelier-prism-assembly-stand | 7972 | True | True | True | True | True | True | True |
| engraving-copper-disc-spindle-cabinet | 8392 | True | True | True | True | True | True | True |
| emery-slurry-jar-and-oil-brush-tray | 3168 | True | True | True | True | True | True | True |
| crystal-goblet-pattern-marking-turntable | 5264 | True | True | True | True | True | True | True |
| acid-polishing-ceramic-dipping-vat | 7564 | True | True | True | True | True | True | True |
| annealing-crate-with-straw-packed-blanks | 4932 | True | True | True | True | True | True | True |
| illuminated-crystal-inspection-lightbox | 2072 | True | True | True | True | True | True | True |
| glassmakers-caliper-and-stencil-wall-board | 4344 | True | True | True | True | True | True | True |
| heavy-cut-crystal-fruit-bowl-pedestal | 4572 | True | True | True | True | True | True | True |
| cobalt-enamel-gilding-brush-desk | 5184 | True | True | True | True | True | True | True |
| artisan-wooden-stool-and-water-bucket | 5480 | True | True | True | True | True | True | True |

## Checks

- Pack triangle total targeted at 60,000–130,000
- GLB Y-up grounded at y=0 (error < 1 mm), origin at bottom center
- GLB and OBJ triangle counts match the manifest
- Sub-part world AABB connectivity: gap tolerance 1 mm, every model is one connected component
- 4 mm voxel connectivity on sampled triangle surfaces: every model is one connected component
- Preview PNGs 1024×1024 with Chinese and English titles and size/triangle labels; contact sheet is a 4×4 grid
- Preview luminance checked: not black, not blank
- FBX binary header present; OBJ/MTL exported beside each GLB
- Degenerate faces removed; mesh normals made consistent

## GLB connectivity

| slug | glb tris | parts | aabb components | voxel components | min Y |
|---|---:|---:|---:|---:|---:|
| copper-wheel-crystal-engraving-lathe | 7800 | 61 | 1 | 1 | 0.000000 |
| diamond-wheel-glass-cutting-bench | 3864 | 41 | 1 | 1 | 0.000000 |
| wooden-polishing-wheel-trough-stand | 1848 | 19 | 1 | 1 | 0.000000 |
| faceted-bohemian-crystal-decanter-set | 7724 | 16 | 1 | 1 | 0.000000 |
| ruby-and-cobalt-flashed-vase-rack | 6848 | 14 | 1 | 1 | 0.000000 |
| crystal-chandelier-prism-assembly-stand | 7972 | 48 | 1 | 1 | 0.000000 |
| engraving-copper-disc-spindle-cabinet | 8392 | 64 | 1 | 1 | 0.000000 |
| emery-slurry-jar-and-oil-brush-tray | 3168 | 27 | 1 | 1 | 0.000000 |
| crystal-goblet-pattern-marking-turntable | 5264 | 38 | 1 | 1 | 0.000000 |
| acid-polishing-ceramic-dipping-vat | 7564 | 23 | 1 | 1 | 0.000000 |
| annealing-crate-with-straw-packed-blanks | 4932 | 33 | 1 | 1 | 0.000000 |
| illuminated-crystal-inspection-lightbox | 2072 | 18 | 1 | 1 | 0.000000 |
| glassmakers-caliper-and-stencil-wall-board | 4344 | 23 | 1 | 1 | 0.000000 |
| heavy-cut-crystal-fruit-bowl-pedestal | 4572 | 7 | 1 | 1 | 0.000000 |
| cobalt-enamel-gilding-brush-desk | 5184 | 40 | 1 | 1 | 0.000000 |
| artisan-wooden-stool-and-water-bucket | 5480 | 30 | 1 | 1 | 0.000000 |

## Known simplifications

- 水晶切面用车削环带概括，没有手工星形斜切的每一刀
- 木材、铸铁、黄铜与紫铜为纯色 PBR 材质，没有木纹或拉丝贴图
- 清水、酸液与水晶为半透明体积，没有焦散贴图
- 吊灯坠饰用短圆柱珠与双锥棱镜表示，没有金属丝的真实缠绕
- 酸洗夹篮用圆环与竖杆表示，没有编织网
- 游标卡尺与分规用方杆概括，没有刻度线
- 退火箱里的草垫用交叉薄板表示
