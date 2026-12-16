# clock-tower-pack · 钟楼机芯室低多边形模型包

15 个原创低多边形欧式钟楼内部（机芯室）模型，用 Blender（bpy 5.3）脚本程序化生成：src/build_clock.py。

- 每个模型都有 glb / fbx / obj+mtl 和预览图 png，放在 models/<slug>/ 下
- 每个模型不超过 4000 个三角面（全包合计 8312 个，最多的 gear-train 868 个）
- 每个模型都有循环动画，首帧和末帧一致（reports/loop-check.json，17 段全部闭合）
- 已在 Blender 中重新导入 GLB / FBX / OBJ 检查（reports/blender-reimport.json，15/15 通过）
- 总览图：previews/contact_sheet.png；清单：manifest.json；查重记录：reports/dupcheck.md
- 演示小游戏：../demo/clock-tower/（整点前把齿轮装回钟机）

| slug | 名称 | 三角面 | 动画 |
|---|---|---|---|
| gear-train | 齿轮组 | 868 | Spin |
| pendulum | 大钟摆 | 364 | Swing |
| escapement | 擒纵机构 | 464 | Tick |
| tower-bell | 报时铜钟 | 380 | Ring |
| clock-face | 大表盘 | 432 | Turn |
| mainspring-drum | 发条鼓 | 720 | Wind |
| weight-chain | 钟锤链 | 716 | Lift |
| clockkeeper | 守钟人 | 688 | Idle, Walk |
| apprentice | 钟楼学徒 | 672 | Idle, Walk |
| workbench | 维修工作台 | 692 | Tinker |
| oil-can-cart | 油壶推车 | 492 | Rattle |
| cuckoo-door | 报时小门 | 396 | Pop |
| spiral-stair | 旋转楼梯段 | 512 | Sway |
| rope-pulley | 绳索滑轮 | 556 | Hoist |
| hourglass-stand | 沙漏架 | 360 | Flip |

重新生成（在本目录下）：
```
/workspace/action-game-venv/bin/python src/build_clock.py .
/workspace/action-game-venv/bin/python tools/render_previews.py .
/workspace/action-game-venv/bin/python tools/verify_pack.py .
/workspace/action-game-venv/bin/python tools/check_loops.py .
/workspace/action-game-venv/bin/python tools/reimport_check.py .
/workspace/action-game-venv/bin/python tools/build_manifest_and_sheet.py .
```
