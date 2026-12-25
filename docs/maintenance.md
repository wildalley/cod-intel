# 数据与地图维护

[返回项目首页](../README.md)

## 下载地图图片

```bash
npm run map:download                    # maps/hajin.jpg（4096×4096 原图）+ maps/hajin-labeled-hans.jpg（带网格与地名）
npm run map:download -- --lang all      # 标注版输出简体、繁体、英文三张
npm run map:download -- --png           # 另存无损 PNG（每张约 35 MB）
npm run map:download -- --tiles         # 同时把 z0–4 瓦片存到 public/tiles/，用于自托管
npm run map:download -- --out ~/Pictures
```

瓦片缓存在 `maps/.cache/`，重复运行只需几秒。标注版会画上网格、主要 / 次要地名、要塞、据点、军官猎杀塔、无人机塔和撤离点网格。

## 数据维护

以下命令在仓库根目录运行。工作流配置见 [sync-data.yml](../.github/workflows/sync-data.yml)。

- **官方地图标点**：`npm run map:sync` 从官方 Hajin 地图攻略接口拉取标点与地点介绍，写入 `src/data/dmz/official-map.json`（含官方地图页的分类图标），再把新引用的图片下载到本地。补丁新增标点后重跑一次。网站运行时不请求官方接口。
- **同步环境**需要 Node 22、Python 3.11 以上、curl 和 lxml。运行 `npm ci`，Python 环境中运行 `python3 -m pip install -r scripts/sync/requirements.txt`。仅开发和定时任务需要 Python。
- **一次同步全部**用 `npm run data:sync`，只预览差异用 `npm run data:check`。运行 `npm run data:test` 测试解析器。每个来源独立校验，失败时保留原数据、继续检查其余来源并以非零状态退出。有变更时在临时目录运行全站测试和构建，通过后才替换源文件。全站验证失败则本次不写入。数据日期仅在内容变化时更新。网站使用构建时快照，已部署的站点需自行更新静态文件。
- **本机定时**在可信工作目录执行 `bash scripts/sync/install-timer.sh`，启用用户级 systemd 定时器。使用系统 Python 和安装时的 Node 路径，每天北京时间 11:17 运行，错过后在用户服务恢复时补跑。查看 `systemctl --user list-timers cod-intel-sync.timer` 和 `journalctl --user -u cod-intel-sync.service`。用 `systemctl --user disable --now cod-intel-sync.timer` 停用。只更新工作区，不提交代码。
- **GitHub Actions** 在上游仓库默认运行。每天北京时间 11:17、推送到 main 和手动触发时运行。打开 [Sync game data](https://github.com/wildalley/cod-intel/actions/workflows/sync-data.yml) 的成功运行，下载 Artifacts 中的 `dist` 压缩包，保留 7 天。主分支验证通过并完成必要的数据合并后，自动把同一构建包发布到[Releases](https://github.com/wildalley/cod-intel/releases/latest)。下载 `dist.zip` 和 `dist.zip.sha256` 可用 `sha256sum -c dist.zip.sha256` 校验。每个提交只发布一次，不受 Actions 的 7 天保留期限制。当前没有公网部署步骤。无需同时开启本机定时器。
- **合并条件** 只在 main 执行。只读任务检查采集器、全站测试、生产构建和允许更新的 JSON / WebP 文件。存在差异时独立任务核对 main 和已测试提交，创建数据 PR 并自动合并。数据无变化时跳过合并，仍为尚未发布的主分支提交生成 Release。部分来源不可用时使用旧快照并显示警告。全部不可用、验证失败或主分支已变化时停止自动合并。仓库必须允许 Actions 创建 PR 及合并，临时分支手动运行只验证和打包。
- **赛季活动**用 `npm run events:sync` 读取 COD Central 的 DMZ 活动日期。仅有预告的活动不参与首页进行中推荐。翻译和奖励说明维护在 `season.ts`，赛季标题与平衡补丁仍需人工核对。
- **打印配方**用 `npm run recipes:sync` 合并 DMZ Map 基地与 X01 目录、补给箱指南、DMZTracker 场内材料表。保留配方编号和译名，材料缺失、配方消失或打印位置改变时需要复核。
- **配装**用 `npm run builds:sync` 读取 CODMunity 的多人排名、公开使用率和每把武器的多人及 DMZ 配件与代码。手写特长组合和作战建议独立维护。
- **撤离点**用 `npm run exfils:sync` 更新 DMZ Codex 的已收录落点与区域，保留已实测修正。距离旧点不足 75 像素的新点和新增模糊区域留待人工排重。旧点移动超过 80 像素时拒绝覆盖。
- **河津钥匙核对与同步**：`npm run keys:sync` 对比 COD Central 线上地图接口与本地 `src/data/dmz/hajin-keys-update.json`，检查缺失钥匙、坐标漂移（>10px）与未映射项；加 `--write`（即 `npm run keys:sync:write`）可同步坐标、稀有度（`rarity`）与实测状态（`verified`）。`src/data/data.test.ts` 同时强制校验：5 座分行金库门齐全、每把钥匙都有非空获取来源、所有前置步骤/关联目标与实拍图文件均存在、且不同可见钥匙之间不允许复用同一张门位图。
- **重型媒体托管（Cloudflare R2）**：`public/img/zombies/`、`public/img/official/` 与 `public/tiles/` 体积较大，已移出 Git 并通过 Cloudflare R2 托管（构建时配置 `VITE_MEDIA_BASE` 自动重写路径并裁剪 `dist/` 副本，同步上传使用 `npm run media:upload`）。钥匙门与解谜步骤实拍（`public/img/keys/`，约 3.5 MB）直接随仓库维护。
- **网格**：官方地图攻略不画网格，`src/data/dmz/map.ts` 的 `GRID` 量自官方 Hajin 深度解析里的游戏内战术地图截图（MW4-DMZ-TOUR-OF-HAJIN-015：列标 C/D/E、行标 6/7 间距一致，同图 4 个官方标点定比例），格子 267.4px、10 列（A–J，J 列只有松岛最东的栈桥）× 9 行。官方“D7 = Imjin Farmland”示例、AllThingsHow 的 4 个钥匙门网格和 codcentral 的 5 座军官塔网格全部吻合（测试里有对照用例）。
- **钥匙、Boss、任务**：`src/data/dmz/*.ts`，每条带 `confidence` 和 `sources`。
- **保险箱、巡逻区域和推荐路线**：河津保险箱据 [DMZ Map 的实测记录](https://dmzmap.com/guides/safe-locations)做网格级标注，坦克标点是其标注区域的地名锚点，不代表刷新坐标。路线是建议顺序，不计算实际可通行路径；备选撤离点不代表当局开放。X01 保险箱保持来源图层与楼层；11 个钥匙房的门口图和视频来自 COD Central，按两层底图的墙线与通道对齐。深层金库不同楼层在俯视图上重叠，仍需核对房号。
- **撤离点 / 钥匙门坐标**：官方只说明撤离点每局从固定池中随机开放。`src/data/dmz/exfils.ts` 是 DMZ Codex 的 28 个落点与 10 个大致区域（去重后），并使用 DMZ Map 核对地点和机制。`keys.ts` 末尾的 `KEY_POSITIONS` 保留 DMZ Codex 旧门位顺序，便于沿用本地修正。更新数据优先使用 [COD Central](https://codcentral.net/blog/mw4-dmz-map/) 有开门记录的点位。通过匹配道路和建筑确认其 2880×2700 图对应本站 4096×4096 瓦片的左上角 (600, 740)，百分比坐标换算为 x = 600 + 28.8 × x%，y = 740 + 27 × y%。各入口独立计算网格并关联路线。
- **官方武器与迷彩数据**：`npm run arsenal:sync` 抓取官方发售说明（英 / 简 / 繁）的武器参数、介绍、Apex 配件、武器图和迷彩展示图，写入 `src/data/mp/official-arsenal.json`，并裁出列表用的缩略图到 `public/img/arsenal/`。
- **官方图片本地化**：`npm run images:sync`（官方数据变更时会自动更新相关图片）把快照里引用的官方图片下载到 `public/img/official/`，生成 ≤1600px 大图和 640px 卡片图，映射写入 `src/data/local-images.json`。同步会记录官方配图缺失的 URL，并继续同步其余图片。
- **配装与特长**：`src/data/mp/builds.json` 是 CODMunity 各武器免费配装的快照，`src/data/mp/loadouts.ts` 包含整套配装（`KITS`），主流梯队来自同一 CODMunity 快照；`src/data/mp/gear.json` 是官方特长、装备、战场升级、连杀奖励的三语数据。新增整套配装后跑 `npm test`，会检查特长是否各占一个槽位、装备类别是否正确。
- **DMZ 加点流派**：`src/data/dmz/traits.ts` 的 `TRAIT_BUILDS`，按中立与争夺部署分别提供推荐。18 个主要特性按树和层校验，48 个随机次要特性见 `minor-traits.json`，由玩家按局内选项填写。图标及社区效果参考 [PortalSpin](https://portalspin.com/mw4-dmz/traits/) 和 [COD Central](https://codcentral.net/blog/mw4-dmz-traits/)。各方案以 `cod-intel:traits-v1:` 为前缀独立保存在本机。
- **僵尸攻略与求解器**：`node scripts/import-legacy.mjs ../blog` 从博客仓库的生成页面一次性导入（已完成）。之后直接编辑 `src/data/zombies/guides/*.html` 和 `src/pages/zombies/solvers/`。

## 多语言

右上角 简 / 繁 / EN 切换整个网站，选择保存在浏览器里。

- **官方名称**（地名、威胁等级、武器、迷彩、特长、装备等）直接用官方博客的简体、繁体和英文版。简繁是独立翻译（例如 Deadtown 为「鬼村」/「死寂鎮」），官方地图攻略本身只有英文。见 `src/data/dmz/terms.ts`、`official-arsenal.json`、`gear.json`。
- **英文**：界面和资料以简体原文为键查 `src/i18n/en-ui.ts`（界面）和 `src/i18n/en-data.ts`（资料）；带数字的挑战条件查 `src/i18n/en-patterns.ts`（数字替换成 `#`）。组件里用 `const tr = useT(); tr('全部隐藏')`，需要变量时写 `tr('你修正了 {n} 个位置', { n })`。`npm test` 会检查资料和页面里的每条中文都有英文。
- **繁体**：不维护词表，`src/lib/hant.ts` 在选择繁体时按需加载 OpenCC（简→繁，台湾用语），把页面上的文字整体转换，再用 `HANT_FIXES` 纠正它误转的游戏术语（如“刷新点”不能变成“重新整理點”）。不想被转换的元素加 `translate="no"`。
- 僵尸长篇攻略正文和两个旧版求解器只有中文，英文模式下会提示。

## 地图底图

默认使用本站的瓦片 `public/tiles/{z}/{x}/{y}.webp`（`npm run map:download -- --tiles` 生成，约 4.5MB）；某块瓦片缺失时自动回退到官方 CDN。如需改用其他地址，构建时设置 `VITE_MAP_TILES`。

## 地图核对记录

- 2026-12-18 对比动视 Hajin 接口，166 条记录的 ID、名称、类别和坐标全部吻合。俄罗斯边境区本批 7055–7082 共 28 个标记。访问 `/dmz/map?region=ru` 可聚焦并打开相关图层。
- 车站储藏室的两种名称共用一个地图标记。老链接与本地校正仍按原 ID 读取。多门钥匙每个入口单独关联照片、路线和视频。实拍参考 [Steam 图文](https://steamcommunity.com/sharedfiles/filedetails/?id=3827253463)、[PortalSpin](https://portalspin.com/mw4-dmz/keys/)、[QM Games](https://quoramarketing.com/the-complete-citadel-guide-in-modern-warfare-4-dmz/) 与 COD Central。B 站合集来自 [DMZTracker 来源页](https://dmztracker.com/about/)，城塞章节来自 [TroubleChute](https://hub.tcno.co/videos/the-citadel-all-keys-puzzles-guide-mw4-dmz-guide/)。
- 2026-12-25 河津地图与钥匙全量核对及交互升级：
  - 网格与坐标修正：俄区北部 `Ugolny Mine` -> `D1`、`Police Station` -> `E1`；`The Chemist` 网格修正为 `I4`；`shopping-drc` 坐标对齐 `(2607, 2421)`，更新 `NuriGO Underground Mall` 中点与 4 栋建筑关联。
  - 钥匙目录扩充至 67 把（补齐 5 座韩士银行分行、医院化学储物柜、江边公寓 A、卢塞拉酒店大堂、设计中心主管办公室与河津艺术中心），统一游戏内官方中文译名，补全稀有度/实测核实徽章，消除所有未知获取项。
  - 接入 B 站 41 集分集直达（`BV1Etn46hEvE` `?p=1..41`）与网格总行双金库实拍截图（`BV1jixt6kEnX`），并新增 `scripts/sync-dmz-keys.mjs` 自动审计脚本。
  - 交互与视觉升级：修复浅色模式下地图浮窗/灯箱对比度与中文输入法组合输入重复问题；移除地图设施数字聚合徽章（`data-stack`），河津与 X01 标点详情改为居中宽屏弹窗，支持「门位信息 / 解谜步骤」双标签、单步大图实拍及地图实时编号路线连线。
