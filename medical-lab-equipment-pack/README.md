# medical-lab-equipment-pack — 实验室与精密仪器结构件 3D 库
- src/*.forma：建模源码（mm，Z 向上）；build.py 重新生成全部模型、900px iso PNG、manifest.json、preview/data.js（数值全部来自 forma inspect 与文件字节数）
- models/：每件 .glb/.step/.stl；previews/：forma 等轴测 PNG（900px）
- preview/index.html：零外链 Three.js 0.187 浏览器（vendor/ 本地打包，MIT 许可见 vendor/LICENSE-three.txt），框架复用自 electronics-enclosures-pack
- tests/verify.mjs：Playwright 单实例顺序验收 桌面 1280×800 + 手机 390×844（先在本目录 python3 -m http.server 18832 --bind 127.0.0.1）；结果 tests/verify-result.json
- 建模工具 forma 0.4.6 (GPL-3.0) 仅离线调用，未打包进本目录。
