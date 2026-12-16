# cinema-pack — 电影院低多边形模型包

15 个低多边形电影院模型：售票台、爆米花机、影厅座椅排、放映机、银幕、海报灯箱、检票员、观众、汽水机、3D 眼镜架、胶片盘堆、出口指示灯、检票台、电影立牌、影厅走道地毯。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前对照全库所有模型，详见交付目录 dupcheck.txt：

- 售票台：amusement-park、aquarium、zoo 已有户外售票亭，本包做成室内售票长台，玻璃隔窗带传声孔，顶上是场次灯牌。
- 爆米花机：amusement-park 已有带轮子和顶棚的爆米花车，本包做成无轮的玻璃柜式爆米花机。
- 影厅座椅排：airport、post-office 有等候座椅，本包做成红色绒面高靠背影厅座椅，扶手带杯托。
- 汽水机：seoul-street 已有饮料自动售货机，本包做成小卖部台面式汽水分配机。
- 排队隔离带：museum、post-office 已有，本包不做，换成检票台。
- 影厅走道地毯：furniture 已有家用地毯，本包做成带金边、星星和地脚灯的长条走道地毯。
- 出口指示灯：其他包的指示牌都是立式，本包做成吊装绿色出口灯箱。
- 海报灯箱：与 barber-shop 壁挂价目牌、museum 导览屏区分，做成落地双面发光灯箱。
- 检票员、观众：与其他包的店员和顾客区分，分别是红色制服配圆帽和扫码器、绿色连帽衫抱爆米花桶。
- 放映机、银幕、3D 眼镜架、胶片盘堆、电影立牌：未发现重复。

## 规格

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 5916。
- **骨骼动画**：每个模型都带骨骼；检票员和观众有待机与行走，放映机两个胶片盘绕轴转动，其余为静止待机。所有循环动画首尾闭合。
- **演示**：开场前布置影厅小游戏 demo/cinema/index.html。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **售票台**<br><sub>Box Office Counter · box-office</sub> | 前厅 | 2.50 × 2.80 × 0.80 | 312 | Idle |
| 2 | **爆米花机**<br><sub>Popcorn Machine · popcorn-machine</sub> | 小卖部 | 0.78 × 1.73 × 0.58 | 552 | Idle |
| 3 | **影厅座椅排**<br><sub>Theater Seat Row · seat-row</sub> | 影厅 | 2.00 × 1.36 × 0.61 | 364 | Idle |
| 4 | **放映机**<br><sub>Film Projector · projector</sub> | 放映 | 0.60 × 1.86 × 1.02 | 584 | Spin |
| 5 | **银幕**<br><sub>Movie Screen · movie-screen</sub> | 影厅 | 4.84 × 3.30 × 0.81 | 296 | Idle |
| 6 | **海报灯箱**<br><sub>Poster Lightbox · poster-lightbox</sub> | 前厅 | 0.84 × 1.75 × 0.40 | 344 | Idle |
| 7 | **检票员**<br><sub>Usher · usher</sub> | 角色 | 0.66 × 1.86 × 0.38 | 578 | Idle, Walk |
| 8 | **观众**<br><sub>Moviegoer · moviegoer</sub> | 角色 | 0.72 × 1.78 × 0.42 | 582 | Idle, Walk |
| 9 | **汽水机**<br><sub>Soda Fountain · soda-fountain</sub> | 小卖部 | 0.95 × 1.60 × 0.60 | 312 | Idle |
| 10 | **3D 眼镜架**<br><sub>3D Glasses Rack · glasses-rack</sub> | 前厅 | 0.88 × 1.60 × 0.43 | 588 | Idle |
| 11 | **胶片盘堆**<br><sub>Film Can Stack · film-cans</sub> | 放映 | 0.90 × 0.81 × 0.50 | 444 | Idle |
| 12 | **出口指示灯**<br><sub>Exit Sign · exit-sign</sub> | 标识 | 0.72 × 0.62 × 0.11 | 168 | Idle |
| 13 | **检票台**<br><sub>Ticket Check Podium · ticket-podium</sub> | 前厅 | 0.69 × 1.43 × 0.50 | 160 | Idle |
| 14 | **电影立牌**<br><sub>Movie Standee · movie-standee</sub> | 前厅 | 1.20 × 1.75 × 0.80 | 296 | Idle |
| 15 | **影厅走道地毯**<br><sub>Aisle Carpet Runner · carpet-runner</sub> | 影厅 | 1.18 × 0.08 × 3.00 | 336 | Idle |
