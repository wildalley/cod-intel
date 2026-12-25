# 战术情报站 · COD Intel

[![同步与构建](https://github.com/wildalley/cod-intel/actions/workflows/sync-data.yml/badge.svg?branch=main)](https://github.com/wildalley/cod-intel/actions/workflows/sync-data.yml)
[![最新版本](https://img.shields.io/github/v/release/wildalley/cod-intel?sort=date&label=Release)](https://github.com/wildalley/cod-intel/releases/latest)

《使命召唤》非官方玩家工具。首页可切换僵尸、DMZ 和多人模式。僵尸攻略覆盖 MW3 开放世界、BO6 与 BO7 各六张回合制地图。回合制地图可从攻略页进入，路径为 `/zombies/:slug/map`。

交互地图数据维护在 `src/data/zombies/atlas.json`，底图保存在 `public/img/zombies/atlas/`。坐标为从左上角起的宽高百分比，`area` 表示仅定位到区域，`anchor` 指向攻略中的步骤。地图与设施参考 [COD Zombies Guides](https://www.codzombiesguides.com/maps)，彩蛋参考 [Margwa](https://margwa.net/)。

DMZ 支持在河津地图上找钥匙门、规划撤离路线、记录任务进度和核对打印材料。多人模式提供《现代战争 4》武器配装与迷彩追踪。

**[下载最新版 dist.zip](https://github.com/wildalley/cod-intel/releases/latest/download/dist.zip)** · [查看全部版本](https://github.com/wildalley/cod-intel/releases) · [报告数据错误](https://github.com/wildalley/cod-intel/issues)

## 可以用它做什么

| 板块 | 功能 |
| --- | --- |
| 河津战术地图 | 搜索地名、钥匙和网格，筛选设施、保险箱、强敌与撤离点；真实图标展示（无数字聚合遮挡），支持居中宽屏详情弹窗、钥匙门实拍、分步解谜路线连线与 B 站分集视频直达。 |
| X01 分层地图 | 切换楼层，定位房间、楼梯、钥匙门、打印机和撤离电梯，标点详情同样支持居中弹窗查看。 |
| DMZ 出战准备 | 对比中立与争夺部署，查看 PvE / PvP 加点、巅峰特性和配装。根据基地库存或本局背包计算配方缺料。 |
| DMZ 进度 | 记录等级、兵牌、巅峰、钥匙、剧情任务和 X01 指令，查看下一项解锁奖励与赛季活动。 |
| 武器与迷彩 | 查询武器参数、推荐配件、配装代码和解锁条件，跟踪多人、DMZ、战区迷彩进度，导出 PNG 或 Excel。 |
| 僵尸模式 | 查阅主线、奇迹武器和遗物攻略，使用石柱谜语、抓娃娃机和九宫格求解器。 |

支持浅色与深色主题、简体中文、繁体中文和英文。部分僵尸攻略与求解器仅提供中文。

**进度保存在当前浏览器中**，无需登录或绑定游戏账号。更换设备、域名、端口或清理浏览器数据前，请分别在「我的进度」和「迷彩追踪」导出 JSON 备份。地图中的撤离点是候选位置，实际开放情况以当局为准。

## 直接使用构建包

从 [最新 Release](https://github.com/wildalley/cod-intel/releases/latest) 下载 `dist.zip` 和 [校验文件](https://github.com/wildalley/cod-intel/releases/latest/download/dist.zip.sha256)。压缩包根目录即站点根目录，包含 `index.html`、页面、图片和地图瓦片。

在 Linux 上可用以下命令校验并预览，预览需要 Python 3。

```bash
sha256sum -c dist.zip.sha256
unzip dist.zip -d cod-intel-site
python3 -m http.server 8080 --bind 127.0.0.1 --directory cod-intel-site
```

打开 [本地首页](http://127.0.0.1:8080/) 或 [河津地图](http://127.0.0.1:8080/dmz/map/)。请通过 HTTP 访问，直接双击 HTML 文件会导致资源加载失败。

### 部署到静态服务器

1. 将压缩包内容解压到独立域名或子域名的站点根目录。默认资源路径从 `/` 开始。
2. 使用 Nginx 或 1Panel 时，可参考 [伪静态与缓存配置](deploy/rewrite.conf)。构建过程也会为各路由生成独立的 `index.html` 和全站 `404.html`。
3. 升级时先上传新资源，再替换页面文件。GitHub Release 只提供构建包，不会自动更新自托管的网站。

## 本地开发

项目使用 React、TypeScript、Vite、Radix UI 和 Leaflet。开发与构建使用 Node.js 22 和 npm，仓库已包含可直接使用的数据快照。

```bash
git clone https://github.com/wildalley/cod-intel.git
cd cod-intel
npm ci
npm run dev
```

开发地址默认为 [http://localhost:5173](http://localhost:5173)。修改后可运行以下检查。

```bash
npm test              # 运行站点测试（含数据一致性与 i18n 覆盖）
npm run typecheck     # 检查 TypeScript 类型
npm run keys:sync     # 核对河津钥匙坐标、缺失项与 COD Central 快照差异
npm run build         # 生成 dist/（配置 VITE_MEDIA_BASE 时自动将重型媒体指向 R2）
npm run preview       # 预览生产构建
```

## 数据同步与发布

[GitHub Actions](https://github.com/wildalley/cod-intel/actions/workflows/sync-data.yml) 每天北京时间 11:17 定时运行，也支持推送到 `main` 或手动触发。访问网站时直接读取构建包中的快照。

| 数据 | 主要来源 |
| --- | --- |
| 河津标点、地点介绍、武器和迷彩 | [Call of Duty 官方地图](https://www.callofduty.com/guides/modernwarfare4/dmz-maps/hajin)与官方博客 |
| 撤离点与区域 | [DMZ Codex](https://dmzcodex.com/map/) |
| 赛季活动日期 | [COD Central](https://codcentral.net/blog/mw4-dmz-events/) |
| 多人和 DMZ 配装 | [CODMunity](https://codmunity.gg/mw4) |
| 基地与 X01 打印配方 | [DMZ Map](https://dmzmap.com/3d-printer)、[DMZTracker](https://www.dmztracker.gg/guides/3d-printer-crafting-guide/) |

单个来源异常时沿用上次通过校验的快照。采集器测试、全站测试和生产构建通过后，有变化的数据会通过 PR 自动合并。每个通过验证的主分支提交只发布一次 `dist.zip` 和 SHA-256 校验文件。

游戏内打开「资料来源」可查看各类数据最近的更新时间。活动译名、路线建议与实测门位仍需人工核对。同步脚本、地图导出、坐标校准和多语言说明见 [维护指南](docs/maintenance.md)。

## 反馈与署名

提交地图纠错时，请附上地图名称、楼层或网格、游戏模式和版本。如有实机截图或视频时间点，也请一并提供，便于区分钥匙获取地点和实际开门位置。

本项目由玩家维护，与 Activision 无隶属关系。游戏名称、商标、地图、图片及其他第三方资料的权利归各自权利人所有。资料出处见 [来源清单](src/data/sources.ts)。
