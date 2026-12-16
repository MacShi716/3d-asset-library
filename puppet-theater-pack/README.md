# puppet-theater-pack · 木偶剧场低多边形模型包

15 个原创低多边形木偶剧场模型（可爱风，没有血腥内容），用 Blender（bpy 5.3）脚本程序化生成：src/build_puppet.py。

- 每个模型都有 glb / fbx / obj+mtl 和预览图 png，放在 models/<slug>/ 下
- 每个模型不超过 4000 个三角面（全包合计 9240 个，最多的 puppet-stage 1216 个）
- 每个模型都有循环动画，首帧和末帧一致（reports/loop-check.json，17/17 闭合）
- 已在 Blender 中重新导入 GLB / FBX / OBJ 检查（reports/blender-reimport.json，15/15 通过）
- 总览图：previews/contact_sheet.png；清单：manifest.json；查重记录：reports/dupcheck.md
- 演示小游戏：../demo/puppet-theater/（开演前把木偶送回挂位）

| slug | 名称 | 动画 |
|---|---|---|
| puppet-stage | 木偶小戏台 | Curtain |
| marionette-knight | 提线骑士木偶 | Dance |
| marionette-dragon | 提线小龙 | Fly |
| hand-puppet-frog | 布袋青蛙手偶 | Chat |
| shadow-screen | 皮影幕 | Shadow |
| puppeteer | 木偶师 | Idle, Walk |
| audience-kid | 小观众 | Idle, Walk |
| puppet-rack | 木偶挂架 | Sway |
| prop-trunk | 道具箱 | Open |
| spotlight-stand | 追光灯 | Pan |
| curtain-winch | 幕布绞盘 | Spin |
| paint-table | 木偶彩绘台 | Paint |
| playbill-easel | 节目单画架 | Twinkle |
| sound-cart | 音效推车 | Tap |
| spool-rack | 提线线轴架 | Wind |

重新生成（在本目录下）：
```
/workspace/action-game-venv/bin/python src/build_puppet.py .
/workspace/action-game-venv/bin/python tools/render_previews.py .
/workspace/action-game-venv/bin/python tools/verify_pack.py .
/workspace/action-game-venv/bin/python tools/check_loops.py .
/workspace/action-game-venv/bin/python tools/reimport_check.py .
/workspace/action-game-venv/bin/python tools/build_manifest_and_sheet.py .
```
