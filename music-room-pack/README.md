# music-room-pack — 音乐教室低多边形模型包

15 个低多边形音乐教室模型：立式钢琴、架子鼓、吉他架、小提琴、木琴、谱架、节拍器、五线谱黑板、音乐老师、学生、吉他音箱、乐谱柜、琴凳、小打击乐器架、竖琴。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前对照全库所有模型，详见交付目录 dupcheck.txt：

- 五线谱黑板：school 已有带支架的移动黑板、bakery 有黑板菜单，本包做成挂墙宽幅绿板，画着两行五线谱、谱号和音符。
- 学生：school 已有学生，本包做成橙色毛衣、头戴耳机、手拿竖笛的学生，和 school 的学生区分。
- 架子鼓：temple-fair 有锣鼓、ancient-china 有鼓楼，本包做成西式架子鼓（底鼓、军鼓、嗵鼓、镲）。
- 吉他音箱：audio-acoustics 有书架音箱箱体零件，本包做成带格栅布和控制面板的吉他音箱。
- 椅子：furniture、cinema、bowling 等已有各种椅凳，本包不做普通椅子，改做双人可调琴凳。
- 课桌椅、上课铃、演讲台：school 已有，本包不做。
- 钢琴、吉他架、小提琴、木琴、谱架、节拍器、音乐老师、乐谱柜、小打击乐器架、竖琴：未发现重复。

## 规格

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 5424。
- **骨骼动画**：每个模型都带骨骼；音乐老师和学生有待机与行走，节拍器摆杆左右摆动，其余为静止待机。所有循环动画首尾闭合。
- **演示**：上课前摆好乐器小游戏 demo/music-room/index.html。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **立式钢琴**<br><sub>Upright Piano · upright-piano</sub> | 键盘 | 1.55 × 1.34 × 0.77 | 216 | Idle |
| 2 | **架子鼓**<br><sub>Drum Kit · drum-kit</sub> | 打击乐 | 1.27 × 1.26 × 1.17 | 656 | Idle |
| 3 | **吉他架**<br><sub>Guitar Stand · guitar-stand</sub> | 弦乐 | 0.42 × 1.46 × 0.52 | 372 | Idle |
| 4 | **小提琴**<br><sub>Violin in Case · violin-case</sub> | 弦乐 | 0.50 × 0.44 × 0.82 | 324 | Idle |
| 5 | **木琴**<br><sub>Xylophone · xylophone</sub> | 打击乐 | 1.10 × 0.68 × 0.62 | 344 | Idle |
| 6 | **谱架**<br><sub>Music Stand · music-stand</sub> | 教具 | 0.56 × 1.37 × 0.50 | 124 | Idle |
| 7 | **节拍器**<br><sub>Metronome · metronome</sub> | 教具 | 0.22 × 0.32 × 0.17 | 60 | Swing |
| 8 | **五线谱黑板**<br><sub>Music Staff Board · staff-board</sub> | 教具 | 2.40 × 1.22 × 0.14 | 720 | Idle |
| 9 | **音乐老师**<br><sub>Music Teacher · music-teacher</sub> | 角色 | 0.66 × 1.78 × 0.56 | 502 | Idle, Walk |
| 10 | **学生**<br><sub>Music Student · music-student</sub> | 角色 | 0.66 × 1.83 × 0.50 | 538 | Idle, Walk |
| 11 | **吉他音箱**<br><sub>Guitar Amp · guitar-amp</sub> | 电声 | 0.60 × 0.64 × 0.33 | 264 | Idle |
| 12 | **乐谱柜**<br><sub>Sheet Music Cabinet · sheet-cabinet</sub> | 收纳 | 1.00 × 1.06 × 0.62 | 276 | Idle |
| 13 | **琴凳**<br><sub>Piano Bench · piano-bench</sub> | 键盘 | 0.94 × 0.54 × 0.36 | 204 | Idle |
| 14 | **小打击乐器架**<br><sub>Percussion Shelf · percussion-shelf</sub> | 打击乐 | 1.04 × 1.00 × 0.35 | 596 | Idle |
| 15 | **竖琴**<br><sub>Floor Harp · floor-harp</sub> | 弦乐 | 0.67 × 1.46 × 0.30 | 228 | Idle |
