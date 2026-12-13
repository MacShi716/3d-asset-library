# electronics-enclosures-pack — 电子开发板与创客外壳 3D 零件库
- src/*.forma：建模源码（mm，Z 向上）；build.py 重新生成全部模型、iso PNG、manifest.json、preview/data.js
- models/：每件 .glb/.step/.stl；previews/：forma 等轴测 PNG
- preview/index.html：零外链 Three.js 0.187 浏览器（vendor/ 本地打包，MIT 许可见 vendor/LICENSE-three.txt）
- tests/verify.mjs：Playwright 双端验收（需先 python3 -m http.server 18831 --bind 127.0.0.1 在本目录启动）
- 建模工具 forma 0.4.6 (GPL-3.0) 仅离线调用，未打包进本目录。
