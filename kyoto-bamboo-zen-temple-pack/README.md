# 京都岚山竹林禅寺与枯山水庭院 3D 资产包（kyoto-bamboo-zen-temple-pack）

16 个原创程序化建模的京都岚山竹林禅寺与枯山水庭院静态模型（合计 102750 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明玻璃/水体材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（木构、朱红、桧木、竹青、竹黄、苔藓、白砂、花岗岩、灰瓦、白灰墙、障子纸、榻榻米、青铜与绿锈、红枫叶等），无贴图；石灯笼火袋与行灯和纸为暖光自发光，水面为半透明
- 结构：根空物体下按部件拆成多个网格（如 Bench、Frame、Case、Dial、Gears），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| zen-temple-wooden-sanmon-gate | 禅寺木构山门 | 7.80×5.73×4.49 | 5484 |
| karesansui-white-sand-garden-module | 枯山水白砂石庭模块 | 6.32×1.10×4.52 | 4176 |
| moss-garden-stone-lantern | 苔藓庭院石灯笼 | 1.80×2.08×1.80 | 3376 |
| shishi-odoshi-bamboo-water-basin | 鹿威竹制惊鹿水钵 | 2.20×1.10×1.78 | 3360 |
| arched-wooden-taiko-bridge | 拱形木质太鼓桥 | 5.30×2.36×1.90 | 4324 |
| arashiyama-bamboo-cluster-module | 岚山成簇翠竹模块 | 2.65×6.04×2.20 | 13740 |
| ema-prayer-wooden-rack | 绘马祈愿木架 | 3.58×3.17×1.41 | 3128 |
| tatami-tearoom-shoji-veranda | 榻榻米茶室障子门廊 | 5.48×4.80×4.51 | 4380 |
| bronze-bonsho-bell-striker-frame | 铜制梵钟与撞木架 | 3.98×4.46×2.91 | 5706 |
| temizuya-purification-pavilion | 手水舍净手亭 | 4.27×3.88×3.87 | 3572 |
| red-maple-garden-ancient-tree | 红枫庭院古树 | 5.06×4.19×3.67 | 3584 |
| stone-stepping-path-module | 青石飞石小径模块 | 2.26×2.66×4.25 | 8752 |
| omamori-sales-wooden-cabinet | 御守授与所木柜 | 2.68×3.14×1.51 | 12272 |
| kenninji-woven-bamboo-fence | 竹编庭院建仁寺垣 | 3.90×2.09×0.40 | 9312 |
| stone-jizo-small-niche | 石雕地藏小龛 | 1.68×2.45×1.16 | 8304 |
| paper-andon-floor-lantern | 纸糊行灯地灯 | 0.54×1.05×0.54 | 9280 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光灯具配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
