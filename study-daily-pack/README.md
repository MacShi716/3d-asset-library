# study-daily-pack - 书桌学习与日常随身收纳 3D 打印包

12 个可直接切片打印的模型, 主题是书桌学习和日常随身收纳. 单位 mm, Z 向上; 每件都已按推荐打印朝向摆好, 底面在 Z=0. 每件提供 STL (打印), GLB (预览), STEP (CAD) 和 PNG (等轴测预览).

只保存在本地, 没有部署, 也没有建公开仓库.

![总览拼图](previews/contact_sheet_12.png)

## 模型清单

| # | 模型 | 尺寸 X×Y×Z (mm) | 最薄壁 (实测, mm) | 实体数 | 打印材料 | 估重 PLA 100%填充 (g) |
|---|---|---|---|---|---|---|
| 1 | **L 形书立**<br><sub>L-shaped Bookend · bookend-l</sub> | 100 × 64 × 125 | 5.00 | 1 | PLA/PETG | 167.6 |
| 2 | **便签纸座 (76x76 便签)**<br><sub>Sticky Note Holder · sticky-note-holder</sub> | 84 × 84 × 22 | 3.00 | 1 | PLA/PETG | 49.4 |
| 3 | **平板/书本阅读架**<br><sub>Tablet & Book Reading Stand · reading-stand-tablet-book</sub> | 153.31 × 170 × 114.94 | 6.00 | 1 | PLA/PETG | 540.1 |
| 4 | **书签夹**<br><sub>Bookmark Clip · bookmark-clip</sub> | 130 × 18 × 22 | 3.60 | 1 | PETG/PLA | 46.7 |
| 5 | **公交卡/交通卡立式卡座**<br><sub>Transit Card Holder · transit-card-holder</sub> | 94 × 36 × 14 | 3.50 | 1 | PLA/PETG | 55.8 |
| 6 | **U 盘收纳盒 (盒体 + 盖)**<br><sub>USB Drive Caddy with Lid · usb-drive-caddy</sub> | 117 × 143 × 22 | 1.77 | 2 | PLA/PETG | 232.2 |
| 7 | **眼镜托盘**<br><sub>Glasses Rest Tray · glasses-rest-tray</sub> | 150 × 70 × 38 | 5.00 | 1 | PLA/PETG | 297.1 |
| 8 | **单词卡收纳盒 (双格)**<br><sub>Flashcard Box (2 compartments) · flashcard-box</sub> | 100 × 72 × 52 | 2.39 | 1 | PLA/PETG | 83.9 |
| 9 | **单笔笔搁**<br><sub>Single Pen Rest · pen-rest-groove</sub> | 120 × 30 × 14 | 5.00 | 1 | PLA/PETG | 54 |
| 10 | **橡皮屑托盘 (带刷槽)**<br><sub>Eraser Shavings Tray · eraser-shavings-tray</sub> | 130 × 80 × 20 | 2.60 | 1 | PLA/PETG | 113.8 |
| 11 | **尺子/三角板插槽座**<br><sub>Ruler & Set Square Stand · ruler-stand</sub> | 170 × 44 × 20 | 4.00 | 1 | PLA/PETG | 150.7 |
| 12 | **小卷胶带座 (带锯齿切台)**<br><sub>Tape Stand with Serrated Cutter · tape-stand</sub> | 76 × 100 × 29 | 5.00 | 1 | PLA/PETG | 62.7 |

> 估重是实心上限, 实际按 15%~20% 填充约为表中的 1/3 左右. U 盘收纳盒的尺寸是盒体与盖并排摆放的总占地.

## 质量检查

- 水密: 每件的 STL 和 GLB 都用 trimesh 检查, watertight 全部为 true, 开放边 (boundary edges) 全部为 0, 非流形边全部为 0, 法向一致.
- 壁厚: 表面随机采样 40000 点 × 3 次, 沿内法线射线量对面平行壁的距离, 取最小值. 全部 ≥ 1.6 mm, 实测最小为 1.77 mm (U 盘收纳盒).
- 支撑: 按导出朝向统计, 所有件朝下且倾斜超过 45° 的悬垂面积都是 0, 不需要支撑.
- STEP 文件头为 ISO-10303-21, 含 MANIFOLD_SOLID_BREP; GLB 尺寸换算成 mm 后与 STL 一致.
- 详细数据见 manifest.json 和 reports/qa-results.json.

## 打印建议 (逐件)

### bookend-l - L 形书立
- 特点: 底板 + 立板各 5 mm, 45° 三角加强筋; 建议成对打印, 一正一反 (镜像)
- 打印: 按导出朝向直立打印 (底板朝下); 加强筋斜面 45°, 无需支撑; 0.2 mm 层高; 3 圈壁, 20% 填充
- 尺寸 100 × 64 × 125 mm; 实测最薄壁 5.00 mm (下限 1.6); 悬垂 >45° 面积 0 mm².

### sticky-note-holder - 便签纸座 (76x76 便签)
- 特点: 内腔 77.2x77.2, 壁 3.4, 底 3; 前壁 40 宽指取缺口
- 打印: 平放, 开口朝上; 0.2 mm 层高; 2~3 圈壁, 15% 填充
- 尺寸 84 × 84 × 22 mm; 实测最薄壁 3.00 mm (下限 1.6); 悬垂 >45° 面积 0 mm².

### reading-stand-tablet-book - 平板/书本阅读架
- 特点: 65° 靠背 (厚 6) + 前挡唇 16 高 + 底座 8 厚, 宽 170; 靠背根部与底座连接处厚实
- 打印: 按导出朝向直立打印 (底座朝下); 靠背与竖直方向成 25°, 无需支撑; 0.2 mm 层高; 3 圈壁, 20% 填充
- 尺寸 153.31 × 170 × 114.94 mm; 实测最薄壁 6.00 mm (下限 1.6); 悬垂 >45° 面积 0 mm².

### bookmark-clip - 书签夹
- 特点: 6 mm 主板 + 2.4 mm 回折弹片, 夹缝 2.0; 夹在书页或封面边缘
- 打印: 侧躺打印 (夹缝竖直, 沿 22 mm 高度堆叠), 无需支撑; 建议 PETG (弹片需韧性); 3 圈壁
- 尺寸 130 × 18 × 22 mm; 实测最薄壁 3.60 mm (下限 1.6); 悬垂 >45° 面积 0 mm².

### transit-card-holder - 公交卡/交通卡立式卡座
- 特点: 插槽 87x2.6, 深 9 (标准卡 85.6x54 插入后露出约 45, 方便抽取); 前后壁 2.2, 两端壁 3.5, 底 5
- 打印: 平放, 插槽朝上; 0.2 mm 层高; 3 圈壁, 15% 填充
- 尺寸 94 × 36 × 14 mm; 实测最薄壁 3.50 mm (下限 1.6); 悬垂 >45° 面积 0 mm².

### usb-drive-caddy - U 盘收纳盒 (盒体 + 盖)
- 特点: 两件并排导出: 盒体 110x62x22, 8 个 U 盘插槽 20x8x12, 壁 2.6, 底 3; 盖 117x69x8, 内侧 1.5 深定位凹槽 111x63 (比盒体单边大 0.5)
- 打印: 盒体与盖同时平放打印; 盖子凹槽朝上打印, 使用时翻过来扣在盒体上; 0.2 mm 层高; 3 圈壁, 15% 填充
- 尺寸 117 × 143 × 22 mm; 实测最薄壁 1.77 mm (下限 1.6); 悬垂 >45° 面积 0 mm².

### glasses-rest-tray - 眼镜托盘
- 特点: 前端小物槽 + 中部鼻梁弧形凹座 + 后部镜腿搁台; 最低处厚 5
- 打印: 按导出朝向平放打印; 0.2 mm 层高; 3 圈壁, 15% 填充
- 尺寸 150 × 70 × 38 mm; 实测最薄壁 5.00 mm (下限 1.6); 悬垂 >45° 面积 0 mm².

### flashcard-box - 单词卡收纳盒 (双格)
- 特点: 内腔 95x67 (适配 90x54 单词卡), 壁 2.5, 底 3; 中间 2.4 隔板分"待复习/已掌握"; 前后壁与隔板顶部 Ø20 指取缺口
- 打印: 平放, 开口朝上; 0.2 mm 层高; 2~3 圈壁, 15% 填充
- 尺寸 100 × 72 × 52 mm; 实测最薄壁 2.39 mm (下限 1.6); 悬垂 >45° 面积 0 mm².

### pen-rest-groove - 单笔笔搁
- 特点: 顶部 R7 圆弧槽横放一支笔, 槽底最低处离底约 6; 与已有的笔筒不同, 用于写字间隙临时放笔
- 打印: 平放; 圆弧槽朝上, 无需支撑; 0.2 mm 层高; 3 圈壁
- 尺寸 120 × 30 × 14 mm; 实测最薄壁 5.00 mm (下限 1.6); 悬垂 >45° 面积 0 mm².

### eraser-shavings-tray - 橡皮屑托盘 (带刷槽)
- 特点: 前格放橡皮并收集橡皮屑 (内深约 15), 后槽 122x14 放橡皮屑刷; 壁 2.6, 底 3
- 打印: 平放, 开口朝上; 0.2 mm 层高; 2~3 圈壁, 15% 填充
- 尺寸 130 × 80 × 20 mm; 实测最薄壁 2.60 mm (下限 1.6); 悬垂 >45° 面积 0 mm².

### ruler-stand - 尺子/三角板插槽座
- 特点: 3 条插槽 150x3 / 150x3.5 / 150x5, 立放直尺, 三角板, 量角器; 底 4, 槽间壁 >= 4
- 打印: 平放, 插槽朝上; 0.2 mm 层高; 3 圈壁, 15% 填充
- 尺寸 170 × 44 × 20 mm; 实测最薄壁 4.00 mm (下限 1.6); 悬垂 >45° 面积 0 mm².

### tape-stand - 小卷胶带座 (带锯齿切台)
- 特点: 76x100 底盘 (厚 5) + Ø22 中心立轴 (适配内芯 Ø26 小胶带卷) + 前侧锯齿切台
- 打印: 平放, 立轴朝上; 锯齿朝上无悬垂; 0.2 mm 层高; 3 圈壁, 15% 填充
- 尺寸 76 × 100 × 29 mm; 实测最薄壁 5.00 mm (下限 1.6); 悬垂 >45° 面积 0 mm².

## 与已有包的区别

做之前对照了库里已有的包, 尤其是 home-organization-pack, printable-desk-kit, outdoor-edc-gear-pack 和正在做的 bathroom-laundry-pack:
- 没做笔筒: printable-desk-kit 已有"模块化笔筒与桌面分隔托盘", 这里换成单笔笔搁.
- 没做充电线收纳夹: home-organization-pack 已有三孔线缆夹和绕线轴, printable-desk-kit 已有五孔线缆梳夹.
- 没做书包挂钩: home-organization-pack 已有桌边挂包钩和承重墙面挂钩.
- 没做手机支架: 已有多个手机支架, 这里的阅读架是宽 170 mm, 带前挡唇的平板/书本架.
- 其余各件在已有包里都没有同类.

## 许可与工具

导出的 STL/GLB/STEP/PNG 为原创设计; forma 为 GPL-3.0, 仅作为离线建模工具使用, 其源码, WASM 与 .forma 源文件均未随本包分发. 建模脚本和 .forma 源文件放在包外的 /workspace/study-daily-build/, 没有放进本包.

## 目录

- models/<id>/: 每件的 .stl / .glb / .step / .png
- previews/contact_sheet_12.png: 总览拼图
- reports/: forma 导出日志和 qa-results.json
- manifest.json: 每件的尺寸, 检查结果和打印建议
