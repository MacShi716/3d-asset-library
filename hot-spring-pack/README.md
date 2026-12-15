# hot-spring-pack — 温泉旅馆低多边形模型包

15 个低多边形温泉旅馆模型：旅馆女将、泡汤客人、露天温泉池、木桶浴、竹筒引水、石灯笼、暖帘门口、木屐架、浴衣架、雪猴、冰牛奶柜、乒乓球桌、榻榻米房间、指示牌、毛巾推车。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前检索了全部包的 manifest，重点看 hanok-palace-pack、winter-pack、jiangnan-water-town-pack、shaoxing-water-town-pack、kitchen-pack、supermarket-pack：

- 石灯笼：hanok-palace-pack 和 miniature-architecture-pack 已有带高灯柱的石灯笼。本包改成雪见灯笼：三条外弯矮腿、宽大六角笠顶、顶上积雪。
- 牛奶柜：kitchen-pack 有双门家用冰箱，supermarket-pack 有开放式立式冷藏柜。本包改成玻璃滑门卧式冰牛奶柜，里面放玻璃牛奶瓶。
- 推车：supermarket-pack、hospital-pack、train-station-pack 已有平板车、推车和行李车。本包做木质三层格架毛巾推车。
- 指示牌：aquarium-pack、hanok-palace-pack、hospital-pack、camping-pack 已有指示牌。本包做木桩上的两块木质箭头牌。
- 竹筒引水与 kitchen-pack 的竹蒸笼不同；暖帘门口与 hospital-pack 的医用隔帘不同；其余模型没有发现重复。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7528。
- **骨骼动画**：每个模型都带骨骼；旅馆女将和泡汤客人待机与行走、露天温泉池和木桶浴冒热气、竹筒引水流水、暖帘摇摆、雪猴呼吸。所有循环动画首尾闭合。
- **演示**：demo/hot-spring/ 温泉旅馆打烊前送毛巾和牛奶小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **旅馆女将**<br><sub>Okami Hostess · okami</sub> | 角色 | 0.66 × 1.82 × 0.52 | 572 | Idle、Walk |
| 2 | **泡汤客人**<br><sub>Bath Guest · bather</sub> | 角色 | 0.66 × 1.80 × 0.52 | 554 | Idle、Walk |
| 3 | **露天温泉池**<br><sub>Open-air Hot Spring · open-air-bath</sub> | 温泉设施 | 4.53 × 1.47 × 4.25 | 1114 | Steam |
| 4 | **木桶浴**<br><sub>Barrel Bath · barrel-bath</sub> | 温泉设施 | 1.92 × 1.65 × 1.38 | 420 | Steam |
| 5 | **竹筒引水**<br><sub>Bamboo Water Spout · bamboo-spout</sub> | 温泉设施 | 1.36 × 1.48 × 2.33 | 400 | Flow |
| 6 | **石灯笼**<br><sub>Yukimi Stone Lantern · stone-lantern</sub> | 庭院装饰 | 1.07 × 1.31 × 1.24 | 256 | Idle |
| 7 | **暖帘门口**<br><sub>Noren Entrance · noren-entrance</sub> | 入口设施 | 2.60 × 2.68 × 0.70 | 148 | Sway |
| 8 | **木屐架**<br><sub>Geta Rack · geta-rack</sub> | 更衣设施 | 1.29 × 1.50 × 0.63 | 744 | Idle |
| 9 | **浴衣架**<br><sub>Yukata Rack · yukata-rack</sub> | 更衣设施 | 1.70 × 1.80 × 0.50 | 332 | Idle |
| 10 | **雪猴**<br><sub>Snow Monkey · snow-monkey</sub> | 动物 | 1.25 × 1.08 × 0.90 | 664 | Idle |
| 11 | **冰牛奶柜**<br><sub>Milk Cooler · milk-cooler</sub> | 餐饮设施 | 1.64 × 0.91 × 0.79 | 864 | Idle |
| 12 | **乒乓球桌**<br><sub>Ping-pong Table · ping-pong-table</sub> | 娱乐设施 | 1.80 × 0.95 × 2.74 | 336 | Idle |
| 13 | **榻榻米房间**<br><sub>Tatami Room · tatami-room</sub> | 客房 | 3.80 × 1.82 × 2.90 | 516 | Idle |
| 14 | **指示牌**<br><sub>Guide Sign · guide-sign</sub> | 导览设施 | 1.64 × 2.06 × 0.44 | 164 | Idle |
| 15 | **毛巾推车**<br><sub>Towel Cart · towel-cart</sub> | 客房服务 | 1.08 × 1.27 × 0.72 | 444 | Idle |

## 检查

- Blender 重新导入 glb/fbx/obj：15/15 通过（reports/blender-reimport.json）
- 动画首尾帧差：全部为 0（reports/loop-check.json）
- manifest all_pass：true
