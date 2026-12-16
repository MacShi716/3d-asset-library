# pharmacy-pack · 药房低多边形模型包

15 个原创低多边形药房模型，用 Blender（bpy 5.3）脚本程序化生成：src/build_pharmacy.py。

- 每个模型都有 glb / fbx / obj+mtl 和预览图 png，放在 models/<slug>/ 下
- 每个模型不超过 4000 个三角面（全包合计 7305 个）
- 每个模型都有循环动画，首帧和末帧一致（reports/loop-check.json）
- 已在 Blender 中重新导入 GLB / FBX / OBJ 检查（reports/blender-reimport.json，15/15 通过）
- 总览图：previews/contact_sheet.png；清单：manifest.json
- 查重记录：reports/dupcheck.md
- 演示小游戏：../demo/pharmacy/（开门前把药配齐）

| slug | 名称 | 动画 |
|---|---|---|
| dispensing-counter | 配药台 | Slide |
| medicine-shelf | 药品货架 | Glow |
| pill-bottle-set | 药瓶套装 | Spin |
| herb-drawer-cabinet | 中药百子柜 | Open |
| cash-register | 收银机 | Open |
| medicine-scale | 黄铜天平药秤 | Swing |
| bp-kiosk | 自助血压亭 | Pulse |
| pharmacist | 药剂师 | Idle, Walk |
| pharmacy-customer | 买药顾客 | Idle, Walk |
| glass-display-cabinet | 玻璃展示柜 | Turn |
| cross-light-sign | 旋转十字灯箱 | Spin |
| delivery-bag | 送药保温箱 | Open |
| sanitizer-stand | 洗手液立架 | Press |
| mortar-pestle | 研钵研杵 | Grind |
| queue-number-machine | 叫号取号柱 | Flip |

重新生成：
```
/workspace/action-game-venv/bin/python src/build_pharmacy.py .
/workspace/action-game-venv/bin/python tools/render_previews.py .
/workspace/action-game-venv/bin/python tools/verify_pack.py .
/workspace/action-game-venv/bin/python tools/check_loops.py .
/workspace/action-game-venv/bin/python tools/reimport_check.py .
/workspace/action-game-venv/bin/python tools/build_manifest_and_sheet.py .
```
