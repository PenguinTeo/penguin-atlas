# 企鹅大全 · Penguin Atlas

在 [极地展厅](https://penguin-atlas.w2a.site/#studio) 转动一只企鹅，观察耳斑、喙纹和羽冠。再打开同一物种的野外实拍，看看个体之间的差别。全站收录 6 属 19 种，支持中文和英文。物种资料与插画、实拍和模型的来源分别标注。

![帝企鹅在晨光下的网页预览](docs/preview.jpg)

| 想看什么 | 从这里开始 |
| --- | --- |
| 第一次观察 | [小蓝企鹅](https://penguin-atlas.w2a.site/#studio/little) · 拖动旋转、展鳍、切换晨光和飞雪。左右方向键切换物种 |
| 识别特征 | [头部特写](https://penguin-atlas.w2a.site/#studio/head) · [帝企鹅的耳斑与下喙](https://penguin-atlas.w2a.site/#model/emperor/head) |
| 体型差别 | [同尺图鉴](https://penguin-atlas.w2a.site/#wall/3d) · 按成鸟参考高度排列，可导出 3840 × 2160 PNG |
| 集体合影 | [谁按了快门？](https://penguin-atlas.w2a.site/#home/selfie) · 点企鹅看实拍，点前景的鳍制作明信片 |
| 核对来源 | [资料与图版出处](https://penguin-atlas.w2a.site/#sources) · [完整来源表](docs/sources.csv) · [下载模型](https://penguin-atlas.w2a.site/#materials/emperor) |

## 本地浏览

发布目录只有 [atlas/](atlas/)。文件已构建，保留目录内的相对路径，使用任意静态服务器即可运行。首页只请求当前物种的 GLB。没有 WebGL 2 或加载失败时，浏览器使用同一个模型预渲染的 36 帧转台。

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory atlas
```

访问 [http://127.0.0.1:8080/](http://127.0.0.1:8080/)。需要双击即可打开的离线文件时，在仓库根目录执行以下命令。模型、字体、图片和代码均内嵌，外部文献链接需要联网。

```sh
node tools/offline.mjs .qa/企鹅图鉴.html
```

## 模型与影像

[PenguinTeo 原项目](https://github.com/PenguinTeo/penguin-atlas/tree/0881d7281775089571e569af44b3c2d37588315c) 的 19 张独立 AI 立绘是 [Tripo H3.5](https://developers.tripo3d.ai/en/models/v3-5) 单图重建的输入。每个物种单独校正姿势、羽色与左右鳍的关节。眼、喙、足部与羽区采用不同的反光和纹理处理。外层短羽随骨骼变形，GLB 保留短羽几何、底色、法线、粗糙度和展鳍动画。网页另有随视角变化的羽光效果。详情见 [参数](model/fit.json)、[羽区](model/plumage.json) 和 [着色器](model/undercoat.js)。

![帝企鹅和阿德利企鹅同机位加羽前后](docs/feathers.webp)

- 3D 形态用于科普展示。单张图看不见的部位由重建与人工校正补足。羽束数量是渲染参数。相关参考包括 [澳大利亚南极计划](https://www.antarctica.gov.au/about-antarctica/animals/penguins/) 和 [帝企鹅羽被研究](https://doi.org/10.1098/rspb.2015.2033)。
- 站内的 GLB 按米计，采用 Meshopt 压缩。素材页下载时会解开 Meshopt，保留贴图、骨骼和出处。不同查看器采用的灯光与透明材质设置可能影响外观。
- 合影的横版和方版分别设置了 19 只企鹅的站位和相机。主体来自逐只渲染，空景由 OpenAI 图像工具生成。见 [空景原图](model/dawn.png)、[提示词](model/dawn-prompt.txt) 和 [机位参数](model/group.json)。这是虚构的合影，画面中的大小与地点只服务于构图。其余四张场景图沿用原作 AI 插画。
- 野外实拍来自 Wikimedia Commons，用于物种对照。每张图的文件页、作者及单独的 CC 许可见 [来源表](docs/sources.csv) 和网站的照片署名。模型制作没有使用这些照片作为生成输入。请按各素材原有的授权范围使用。

## 资料口径

分类依照 [AviList v2026](https://www.avilist.org/checklist/v2026/)。保育资料按物种列出 IUCN 评估 DOI、版本年份和补充来源。体型取自各物种引用的资料。身高为区间时，模型参考高取中点并四舍五入到厘米。东、西跳岩企鹅的物种条目提供体长，同尺图另用 [ASOC 跳岩企鹅合并身高区间](https://www.asoc.org/learn/rockhopper-penguins/) 45–55 cm 的中点 50 cm，并以星号标明。`southern-rockhopper` 保留原站的链接标识，对应西跳岩企鹅。

物种资料、实拍与出处映射分别位于 [js-data.js](atlas/js-data.js)、[js-evidence.js](atlas/js-evidence.js) 和 [js-height.js](atlas/js-height.js)。修改资料后还需更新模型 `extras` 内的相关信息，再重新生成 [检查结果](checks.json) 和来源表。

## 开发与验证

使用 Node.js 22.23 或同系列较新版本，安装锁定的依赖。浏览器测试优先选用 Playwright Chromium，也支持本机 Chrome 和环境变量 `CHROME_PATH`。生成工具不调用付费 API。

```sh
npm ci
npx playwright install chromium
npm run build
npm run check:models
npm run check:poses
npm test
npm run test:showcase
npm run test:nav
npm run sources
```

`npm run build` 将 [Three.js 查看器](model/viewer.js) 打包到 `atlas/js-flock.js`。静态网站的其他脚本直接编辑即可。原始字体来自 [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) 和 [Plus Jakarta Sans](https://github.com/google/fonts/tree/main/ofl/plusjakartasans)，子集及两份 SIL OFL 保留在 [type.css](atlas/type.css)。Three.js 与 Meshoptimizer 的许可随查看器分发。

`npm test` 在本地拦截网页请求，覆盖 19 种模型、可交互实拍、逐项来源、导出、窄屏、无 WebGL 及错误恢复。`npm run test:showcase
npm run test:nav` 检查动态场景、暂停、键盘和触摸操作、合影热点与明信片下载。也可指定 `TEST_URL` 与 `TEST_DIR` 测试独立站点或离线文件。`npm run test:nav` 检查中英文各 26 种视口下的常驻页头、键盘、触摸与栏目切换。手机尺寸为浏览器模拟。

[本次模型验证](checks.json) 记录了三套 GLB 的文件摘要、贴图和网格、9 个动作采样点、每种 8 个机位和 36 帧转台。下载再导入的 152 张 PNG 在相同浏览器和相机下逐像素一致。网页模型和高精度母版的轮廓重合度统计简化造成的投影差异，不衡量物种鉴定准确率。

需要重新制作网格、视角图或离线对照页时，参阅 [制作和验收](docs/build.md)。高精度母版与生成服务的原始网格不随网站分发。
