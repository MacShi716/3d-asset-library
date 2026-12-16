# vet-clinic-pack · 宠物医院低多边形模型包

15 个原创低多边形宠物医院模型（可爱风，没有针头、血迹等内容），用 Blender（bpy 5.3）脚本程序化生成：src/build_vet.py。

- 每个模型都有 glb / fbx / obj+mtl 和预览图 png，放在 models/<slug>/ 下
- 每个模型不超过 4000 个三角面（全包合计 9426 个，最多的 pet-food-shelf 1090 个）
- 每个模型都有循环动画，首帧和末帧一致（reports/loop-check.json）
- 已在 Blender 中重新导入 GLB / FBX / OBJ 检查（reports/blender-reimport.json，15/15 通过）
- 总览图：previews/contact_sheet.png；清单：manifest.json；查重记录：reports/dupcheck.md
- 演示小游戏：../demo/vet-clinic/（开诊前把宠物送回笼位）

| slug | 名称 | 动画 |
|---|---|---|
| exam-table | 升降检查台 | Raise |
| pet-scale | 宠物体重秤 | Weigh |
| kennel-bank | 笼位柜 | Open |
| pet-carrier | 宠物提笼 | Wiggle |
| paw-reception-desk | 爪印接待台 | Ding |
| vet | 兽医 | Idle, Walk |
| pet-owner | 宠物主人 | Idle, Walk |
| cone-dog | 戴项圈的小狗 | Idle |
| checkup-cat | 体检小猫 | Idle |
| pet-food-shelf | 宠物粮货架 | Sway |
| grooming-tub | 宠物洗澡盆 | Bubble |
| paw-sign | 爪印挂牌 | Swing |
| treat-dispenser | 零食扭蛋机 | Spin |
| recovery-bed | 术后恢复窝 | Breathe |
| parrot-perch | 鹦鹉站架 | Bob |

重新生成（在本目录下）：
```
/workspace/action-game-venv/bin/python src/build_vet.py .
/workspace/action-game-venv/bin/python tools/render_previews.py .
/workspace/action-game-venv/bin/python tools/verify_pack.py .
/workspace/action-game-venv/bin/python tools/check_loops.py .
/workspace/action-game-venv/bin/python tools/reimport_check.py .
/workspace/action-game-venv/bin/python tools/build_manifest_and_sheet.py .
```
