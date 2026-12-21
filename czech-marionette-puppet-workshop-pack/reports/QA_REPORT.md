# czech-marionette-puppet-workshop-pack QA Report

- Generated: 2026-12-22 00:44 CST
- Models: 16
- Triangles total: 70872
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| puppet-carving-workbench | 5452 | True | True | True | True | True |
| linden-blank-rack | 4272 | True | True | True | True | True |
| carving-chisel-tool-set | 3936 | True | True | True | True | True |
| paint-and-brush-rack | 3384 | True | True | True | True | True |
| marionette-control-cross | 4908 | True | True | True | True | True |
| puppet-joint-hardware-box | 3664 | True | True | True | True | True |
| king-marionette | 5076 | True | True | True | True | True |
| jester-marionette | 5420 | True | True | True | True | True |
| puppet-hanging-display-rack | 4976 | True | True | True | True | True |
| mini-puppet-stage | 7164 | True | True | True | True | True |
| costume-sewing-table | 3340 | True | True | True | True | True |
| string-spool-rack | 4356 | True | True | True | True | True |
| sanding-finishing-stool | 3516 | True | True | True | True | True |
| workshop-tool-cabinet | 4028 | True | True | True | True | True |
| puppet-shop-counter | 3468 | True | True | True | True | True |
| finished-packing-crate | 3912 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 木偶五官用色点与简单鼻口表示，没有布拉格传统木偶的完整彩绘面部贴图
- 提线用细圆柱表示，没有真实绳股与打结细节
- 戏服与幕布为体块或简化曲面，没有布料褶皱与刺绣纹样
- 椴木、胡桃木与金属件为纯色 PBR 材质，没有木纹、磨损或贴图
- 店铺招牌用色块与金色圆饰表示，没有捷克文字形
