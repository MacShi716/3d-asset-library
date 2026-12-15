# 农场 3D 模型包（farm-pack）

15 个低多边形原创模型：5 种农场动物 + 10 个农场场景件 / 载具 / 建筑。每个模型提供 GLB、FBX、OBJ（+MTL），预览图 PNG 在各模型目录。

| 模型 | 名称 | 三角面 | 动画 |
|---|---|---|---|
| cow | 奶牛 | 1090 | Idle / Walk |
| pig | 猪 | 768 | Idle / Walk |
| sheep | 绵羊 | 1534 | Idle / Walk |
| goat | 山羊 | 780 | Idle / Walk |
| chicken | 鸡 | 542 | Idle / Walk |
| tractor | 拖拉机 | 812 | 静态 |
| barn | 谷仓 | 316 | 静态 |
| haystack | 干草垛 | 300 | 静态 |
| hay-bale | 圆形干草捆 | 300 | 静态 |
| vegetable-patch | 菜地 | 1006 | 静态 |
| pumpkin | 南瓜 | 616 | 静态 |
| apple-tree | 苹果树 | 932 | 静态 |
| scarecrow | 稻草人 | 372 | 静态 |
| feed-trough | 喂食槽 | 240 | 静态 |
| milk-can | 牛奶桶 | 312 | 静态 |

合计 9920 三角面，单个模型均不超过 4000。

## 查重
- 动物包 animal-pack 已有「马」，本包不做马，改做山羊。
- 中世纪建筑包 medieval-building-pack 已有风车、水井、木栅栏，本包不做这三样，改做干草捆、喂食槽、牛奶桶。

## 约定
- 单位米；glTF / OBJ 为 Y 向上，FBX 为 Y 向上、-Z 向前。
- 动物面朝 glTF +Z，原点在脚底；场景件原点在底部中心。
- 5 种动物有骨骼蒙皮和 Idle / Walk 两段循环动画，首尾帧姿态一致（见 `reports/loop-check.json`）。
- 骨骼动画通过 NLA 轨道导出；OBJ 只含静止姿势网格。

## 演示
`../demo/farm/index.html`：农场南瓜丰收小游戏。
