# Application Blueprint Library · 应用图纸库

**Browse 77 reproducible game blueprints, view source and acceptance docs, or import them into a blank DSH project so the AI reads rules and acceptance criteria per task.**

**挑一款游戏，拿到可复验的开发图纸，再让 AI 按任务把你的版本做出来。**

做游戏时，最难的往往不是让 AI 写第一段代码，而是让它把玩法、地图、界面和存档拆清楚，并且改一处不牵连整局。应用开发图纸库把经过验证的游戏案例变成开发起点：先看真实实玩画面和原作架构，再把选中的图纸导入 DSH 看板。AI 领到一张任务卡，就能读到这张卡涉及的规则、文件范围和验收标准。

[浏览在线图纸库](https://binbin888-ai-app-blueprint-library.static.hf.space/) · [下载 DSH 安装包](https://github.com/chendb888/dsh-application-blueprint-library/releases) · [反馈问题](https://github.com/chendb888/dsh-application-blueprint-library/issues)

## AI 卡片（AI Usage Card） · Application Blueprint Library · 应用图纸库

> 给 AI 阅读的功能与用法说明（类似项目 /help）。当用户问「Application Blueprint Library · 应用图纸库 怎么用 / 不会用 / 有哪些功能」时，AI 先读本卡片，再按下面步骤教用户。

- 项目：Application Blueprint Library · 应用图纸库
- 源码：https://github.com/chendb888/dsh-application-blueprint-library
- 适用版本：v0.3.10

### 功能清单（全部功能）

- **游戏图纸库**：按类型和评分浏览 77 套可复验的游戏图纸，含真实实玩画面与原作架构。
- **查看源码与验收**：查看图纸对应的源码定位、规则与验收标准文档。
- **导入 DSH 项目**：把选中的图纸导入空白 DSH 项目，生成看板与任务卡。
- **AI 按任务读图纸**：AI 领到任务卡后按任务读取该卡涉及的规则、文件范围和验收标准。
- **离线目录快照**：内置 77 款游戏离线目录快照，联网时跟随正式目录更新。
- **不覆盖已有看板**：导入是增量操作，不替换已有看板或已导入内容。
- **游戏开发技能（新）**：随插件内置 82 个游戏开发 Skill + 路由器（awesome-gamedev-agent-skills，Apache-2.0）。安装后在会话技能目录中可见，做游戏时 AI 用原生 `skill` 工具按名加载（如 `router`、`godot-gdscript`、`game-loop`、`platformer`），资源目录随插件附带。
- **技能面板（新）**：插件「图纸库」页签的默认页顶部直接显示「游戏开发技能库 · 82 个 Skill + 路由器」入口；切到「游戏开发技能」可浏览全部 82 个技能（9 类分组、可搜索、每项附 SKILL.md 链接），router 单独展示。无需单独安装。

### 如何使用

1. > 给 AI 阅读的功能说明（类似项目 /help）。用户问「图纸库怎么用 / 不会用 / 有哪些功能」时，AI 先读本卡片。
- 项目：Application Blueprint Library · 应用图纸库
- 包名：dsh-application-blueprint-library
- 适用版本：v0.3.9
- 源码：https://github.com/chendb888/dsh-application-blueprint-library
6. ### 功能清单（全部功能）
- **游戏图纸库**：按类型和评分浏览 77 套可复验的游戏图纸，含真实实玩画面与原作架构。
- **查看源码与验收**：查看图纸对应的源码定位、规则与验收标准文档。
- **导入 DSH 项目**：把选中的图纸导入空白 DSH 项目，生成看板与任务卡。
- **AI 按任务读图纸**：AI 领到任务卡后按任务读取该卡涉及的规则、文件范围和验收标准。
- **离线目录快照**：内置 77 款游戏离线目录快照，联网时跟随正式目录更新。
- **不覆盖已有看板**：导入是增量操作，不替换已有看板或已导入内容。

### 不会用怎么办（给 AI 的指引）

- 用户说「不会用 / 怎么开始 / 有什么功能」：按上面「功能清单」逐条说明，再按「如何使用」给出步骤与一个最小示例。
- 用户问细节/报错：先读仓库 README / 说明文件确认后再回答；先确认版本是否为 v0.3.10。

## 0.3.9 更新说明

- 新增：随插件内置 82 个游戏开发 Agent Skills（awesome-gamedev-agent-skills @ 07bce98d，Apache-2.0）。插件在加载时通过 DSH 的 `skills` 服务注册一个技能提供方：82 个技能 + `router` 出现在会话技能目录中，AI 做游戏时可用 `skill` 工具直接加载（如 `godot-gdscript`、`game-loop`、`platformer`）。
- 技能资源（references / scripts / assets）随插件 `gamedev-skills/` 一起打包；`gamedev-skills.js` 以 `dsh-application-blueprint-library:gamedev` 作为提供者名注册并按名加载技能。
- 在线目录为 79 款标准图纸；插件内置离线快照仍为旧版 77 款（联网时跟随正式目录）。
- 插件面板新增「游戏开发技能」视图：默认页顶部有醒目入口（82 个 Skill + 路由器），技能按引擎 / 学科 / 类型 / 工作流分组、可搜索，每项可打开上游 SKILL.md；面板明确说明这些技能随插件自动注册、无需单独安装。
- client/插件显示版本号同步为 0.3.9。

## 0.3.8 更新说明

- 正式、显示、六维评分、引擎目录及内置离线快照统一为 77 款，沿用正式图纸 SHA-256 与版本。
- 离线可查询同版本六维评分；保留已有看板与任务上下文；旧的较少条目缓存不覆盖较新的打包目录。
- 新增发布一致性测试，拒绝部分目录、错误版本及评分。

## 0.3.7 更新说明

- 项目介绍 README 新增「AI 卡片（AI Usage Card）」章节：全部功能 + 如何使用 + v0.3.7，供 AI 读取并教用户使用（发布前门禁要求）。

## 0.3.6 更新说明

- 统一双语命名格式：英文在前、中文在后（Application Blueprint Library · 应用图纸库）；README 标题、包描述、meta 与关键词改为中英双语。

## 本次更新：游戏图纸库 v1.1

77 款游戏统一为一款一套标准图纸，包含整体设计、状态图、数据字典、原作源码定位、复建代码及验收记录。任务卡可从新版工程图纸中的对应表查到实际文件、函数或验收证据。

在 DSH 点「查看 v1.1 标准图纸」进入对应游戏详情；从网站下载带 v1.1 标记的标准包。导入 DSH 所用图纸沿用既有验收版本，不会替换已导入看板。个别实现的存档不互通，以详情说明为准。

[原站标准下载](https://architecture-pattern-library.chendb8888.chatgpt.site/standard-portal#downloads) · [镜像标准下载](https://binbin888-ai-app-blueprint-library.static.hf.space/standard-portal.html#downloads)

## 你会拿到什么

| 你要做的事 | 图纸库给你的资料 |
| --- | --- |
| 选出适合自己的参考案例 | 真实实玩截图、玩法介绍、分类、引擎以及画面、玩法、引擎独特性、剧情、竞技性、品类稀缺性六项评分。评分针对参考原作，不是对本站示例的评价。 |
| 从零搭建同类游戏 | 一款游戏一张总图纸，包含软件设计、流程、状态、数据、任务拆解，以及固定版本的原作源码目录和关键文件入口。 |
| 确认示例真的能跑 | 下载独立复建的试玩和源码，查验收记录。上线示例按图纸范围复验完整玩法以及适用的存档、失败恢复等路径，不把半成品算作完整图纸。 |
| 精确修改已有功能 | 在 DSH 看板选中任务后，让模型读取该任务的规则、依赖、可修改的文件范围和验收条件，不必每次把整份设计重新贴进对话。 |

## 先看一个例子

[《三阶踏灯赛》](https://architecture-pattern-library.chendb8888.chatgpt.site/projects/super-tilt-bro/index.html)是一张本机双人平台竞速图纸。两套独立实现的试玩包和源码包共完成 16 次三站路线，并通过 36 次跨实现续档。你可以先看实玩和验收，再用它开发自己的竞速项目。只想把单人路线改成双人结算？先找赛程和判分的任务，而不是让 AI 重写整套游戏。

## 在 DSH 里第一次使用

1. 有 DSH 的读者可以下载 [GitHub 发行页上的 DSH 安装包](https://github.com/chendb888/dsh-application-blueprint-library/releases)，**保留 `.tgz`，不要解压**，用 DSH 的本地插件安装入口安装或更新同名「图纸库」，然后完全退出并重开 DSH。不要卸载原来的「看板」或「图片库」。
2. 在 DSH 普通对话里打开「图纸库」，按玩法、引擎和评分挑一款，点「准备导入任务和上下文」。复制生成的导入指令，自己发送到这个空白项目的 DSH 对话。插件读取在线目录；新图纸上架不需要为此重新安装插件。
3. 在**空白项目**里查看导入草案并人工确认。插件不会覆盖已有看板，也不会自动把任务标为完成。开始工作后，按当前任务读取对应资料。

暂时只想看图纸？直接开[网页版](https://binbin888-ai-app-blueprint-library.static.hf.space/)，不用安装插件。0.3.5 包含公网图纸下载跳转的修复，并将各游戏详情指向统一的 v1.1 图纸。已做源码和打包测试，未在 Windows DSH 真机上实测。[npm 包](https://www.npmjs.com/package/dsh-application-blueprint-library)的版本与 GitHub 预发行分开管理。

## 克隆、构建、参与改进

仓库公开可查看、克隆。用 Python 3 和 Node.js 在本地构建客户端并运行测试：

```bash
git clone https://github.com/chendb888/dsh-application-blueprint-library.git
cd dsh-application-blueprint-library
npm run build
npm test
```

- `client-template.js`：图纸选择、目录刷新与用户界面。
- `context.js`：获取图纸、核对包、导入看板与按任务读取资料。
- `board-contract.js`：任务看板的数据校验。
- `build.py`：用仓库中的目录快照重建客户端。在线目录会继续更新，仓库快照不等于实时目录。

欢迎[报告使用问题或建议收录](https://github.com/chendb888/dsh-application-blueprint-library/issues)。提交案例时最好附上原作者的正式发布页、同版源码和分项许可。提交故障时请写明插件版本、DSH 版本和具体操作，勿附密钥或私有项目资料。

## 版权和复现范围

原作源码、截图、字体、音画和品牌许可分别看，不因某项开源就推定其他内容可商用。原作工程作参考，本站的原创示例不是原作的完整移植。不把本仓库的「公开、可克隆」当作额外的商业再分发授权，也不承诺任意 AI 一次就能复刻任意游戏。

## 版本更新说明

### 0.3.10（2026-12-30）

- 补充开源协议声明：`package.json` 的 `UNLICENSED` 改为 `MIT`，新增 LICENSE（MIT）文件，与 Project Steward 保持一致。
