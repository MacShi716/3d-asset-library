# planetarium-pack · 天文馆低多边形模型包

15 个原创低多边形天文馆模型，用 Blender（bpy 5.3）脚本程序化生成：src/build_planetarium.py。

- 每个模型都有 glb / fbx / obj+mtl 和预览图 png，放在 models/<slug>/ 下
- 每个模型不超过 4000 个三角面（全包合计 8644 个，最多的 space-gift-shelf 1176 个）
- 每个模型都有循环动画，首帧和末帧一致（reports/loop-check.json）
- 已在 Blender 中重新导入 GLB / FBX / OBJ 检查（reports/blender-reimport.json，15/15 通过）
- 总览图：previews/contact_sheet.png；清单：manifest.json；查重记录：reports/dupcheck.md
- 演示小游戏：../demo/planetarium/（开馆前把行星放回轨道）

| slug | 名称 | 动画 |
|---|---|---|
| star-projector | 星空投影仪 | Spin |
| refractor-telescope | 天文望远镜 | Track |
| orrery | 行星轨道仪 | Orbit |
| star-map-wall | 星图墙 | Twinkle |
| lunar-diorama | 月面沙盘 | Roll |
| toy-rocket | 卡通火箭模型 | Bob |
| spacesuit-stand | 宇航服展示架 | Turn |
| recliner-seat | 斜躺观星座椅 | Recline |
| dome-ticket-booth | 圆顶售票亭 | Open |
| planetarium-guide | 讲解员 | Idle, Walk |
| planetarium-visitor | 小观众 | Idle, Walk |
| meteorite-case | 陨石展柜 | Turn |
| space-gift-shelf | 太空纪念品货架 | Spin |
| solar-mobile | 太阳系吊饰 | Spin |
| constellation-lightbox | 星座灯箱 | Blink |

重新生成（在本目录下）：
```
/workspace/action-game-venv/bin/python src/build_planetarium.py .
/workspace/action-game-venv/bin/python tools/render_previews.py .
/workspace/action-game-venv/bin/python tools/verify_pack.py .
/workspace/action-game-venv/bin/python tools/check_loops.py .
/workspace/action-game-venv/bin/python tools/reimport_check.py .
/workspace/action-game-venv/bin/python tools/build_manifest_and_sheet.py .
```
