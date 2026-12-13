# 航空航天与载具机械部件 3D 库 (aerospace-vehicle-pack)

10 个毫米级工程比例机械部件，全部通过 forma inspect 水密检查（0 开放边、0 非流形边、法线一致）。

| # | id | 模型 | 尺寸 mm | 三角面 | 水密 |
|---|---|---|---|---|---|
| 1 | 01-turbofan-compressor-blisk | 涡扇发动机整体压气机叶盘 | 238.8 × 238.9 × 81.0 | 16844 | ✓ |
| 2 | 02-rocket-laval-nozzle | 火箭推力室拉瓦尔喷管 | 186.0 × 186.0 × 282.0 | 58708 | ✓ |
| 3 | 03-satellite-solar-wing-panel | 卫星太阳能翼板结构单元 | 381.0 × 220.0 × 21.9 | 3398 | ✓ |
| 4 | 04-spacecraft-docking-ring | 航天器对接环法兰 | 260.0 × 260.0 × 103.3 | 9182 | ✓ |
| 5 | 05-ventilated-brake-rotor | 打孔通风刹车盘 | 330.0 × 330.0 × 64.0 | 16132 | ✓ |
| 6 | 06-forged-multisport-wheel-rim | 多辐锻造汽车轮毂 | 450.0 × 450.0 × 210.0 | 10192 | ✓ |
| 7 | 07-aero-rear-wing-assembly | 赛车空气动力学尾翼与端板组件 | 261.0 × 412.0 × 252.0 | 1648 | ✓ |
| 8 | 08-landing-gear-oleo-strut | 航空起落架减震支柱组件 | 240.0 × 170.0 × 394.0 | 9056 | ✓ |
| 9 | 09-rotorcraft-swashplate-hub | 直升机旋翼桨毂核心座 | 220.0 × 220.0 × 83.0 | 6558 | ✓ |
| 10 | 10-rover-rocker-bogie-arm | 火星车摇臂悬架镂空减重主梁 | 508.0 × 50.0 × 114.0 | 11968 | ✓ |

- models/ .glb / .stl / .step
- previews/ forma 四视图 PNG 768px
- forma-src/ 本包参数化建模脚本（不是 forma 引擎源码）
- preview/ 零外链 Three.js 浏览器：在本目录 python3 -m http.server 后打开 /preview/
- build.py / make_manifest.py / qa-verify.py

forma (GPL-3.0) 仅作为本机 CLI 调用导出文件，本目录不含 forma 源码或 WASM。
