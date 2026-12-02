# 多元拾光研究室 · 社区 2.0 白色版

多元拾光面向对 AI 创作感兴趣的人，帮助他们发现作品、学习方法、参与交流，也可以在社区里轻量创作并发布。

**[12 月 1 日产品重审稿](design-notes/white-integration-20261130/product-rethink-20261201.md)**。本轮优先验证一个具体场景。用户先从旧照修复作品判断效果，再看适用条件和步骤，最后决定收藏、回看或自己试。需求稿包含逐页验收和四周试点方案。启动本机预览后，[产品评审页](http://127.0.0.1:3000/community-options/current-product)可以直接打开两端原型。

**[第一次接手白版](design-notes/white-integration-20261130/README.md#第一次接手)**。从这里看一期会交付什么、如何走查电脑和手机的用户端及运营后台、逐页需求在哪，以及 1.0 的 17 项定稿如何在白版中复验。

## GitHub 双人协作与本地运行

首次运行依次执行 `npm ci`、`npm run check:assets -- --tracked`、`npm run dev:node`。启动后，从[白版接手指南](design-notes/white-integration-20261130/README.md#打开原型)打开各端页面。邀请、首次克隆、PR 和冲突处理见[双人协作说明](COLLABORATION.md)。公司 Node 构建使用 `npm run build:node`，不需要 Sites 登录。现有工作区的 GitHub 远端名是 `github`，新克隆默认是 `origin`。

2026-10-23 已从 GitHub 全新克隆验证安装、开发启动、完整 Node 构建及 C/B 原型和需求展示，见 [验证记录](design-notes/collaboration-readiness-20261023.md)。本次未部署公网。

## 历史阶段记录（按原日期使用）

这里保留 9 月到 10 月的设计过程。当时的页数、进度及范围按记录日期阅读。现行产品范围和走查从[白版接手指南](design-notes/white-integration-20261130/README.md#第一次接手)进入。

2026-10-05：[双端对齐记录](design-notes/c-requirements-20261005/alignment-review.md)和[设计研发需求](design-notes/c-requirements-20261005/README.md)。当时 C 端登记 37 个页面标识，PC 30 个、移动端 32 个独立评审入口，B 端 31 个、跨产品 19 个注册项。

2026-09-27：[原型补全与核验范围](design-notes/prototype-completion-audit.md)。当时完成全站页面与主要链路初稿，共用框架和各模块进入校准。该轮评审未纳入会员。活动、商城及活动配置当时已对照线上只读，真实接口与写入尚未接通。

2026-09-26：C 端、B 端与跨产品本地原型统一进入整体评审。[全站评审入口](http://127.0.0.1:3000/community-options/prototype-review)｜[B 端](http://127.0.0.1:3000/community-options/b-prototype)｜[MakeNow 与跨产品](http://127.0.0.1:3000/community-options/cross-prototype?page=project)。

[全站交付与集中确认](design-notes/full-prototype-delivery.md)汇总该轮的 42 个 C 端、32 个 B 端和 18 个跨产品页面标识。状态平铺与正常页面分离，PC 首页 1800px 与移动首页设计保留，五类内容的草稿、审核、公开与能力状态分开。该轮业务动作使用本地演示数据。

[原型前需求集中评审](design-notes/product-requirements-review.md)保留当时的消费、生产维护、应用与 MakeNow 互通、旧内容承接及验收讨论。当时确认 43 项主决定，取消 D-B13，剩余细节和核验另列。

[移动端架构与需求底稿 V0.1](design-notes/mobile-architecture.md) 汇总 2026-09-23 本轮确认的产品架构、页面职责、交互及设备边界，待定项单独列示。后续原型按该稿深化；下方历史方案记录不覆盖本轮决定。此稿不是生产已实现清单，实际同步范围以全站交付为准。

PC 首页入口为 `/community-options/home-prototype`，已采用最大 1800px 居中布局；移动端入口为 `/community-options/mobile-home`。研究站白底设计按本轮确认保留，与其他原型目录及真实 C/B 端各自独立。

[B 端架构与需求底稿](design-notes/b-end-architecture.md)记录本轮已确认的内容组织、生产、发布和维护规则，并链接现有后台能力对照与样本走查。样本当前完成材料检查和纸面推演，尚未完成真实内容生产与运行验证。

2026-09-21 行文审校：报告正文移除确认状态、轮次记录与重复概念说明；研究成果入口下架，原页保留归档。数据日期、样本边界和来源保留；概念稿说明集中在研究依据页。

2026-09-21 融合方案：新增 `/community-options/fusion`，展示五个一级入口、七步电商营销路径、内容关联及首页概念稿。融合方向已确认，首页采用用户选定的第二张概念稿（home-v2.png）；原五套保留。

2026-09-21 更新：五套社区方案统一到 `/community-options`，完整展开为 `/community-options/proposals/a` 至 `e`。每套包含产品概念、用户路径、内容组织、运营分工和取舍依据；A沿用16张已认可概念稿，B—E各5张评审概念稿，共36张。B—E待用户评审，商业逻辑暂缓。

`/community-options/presentation` 为40屏汇报；`/community-options/library` 集中研究依据与早期参考；研究成果统计页保留归档，已从报告入口撤下。社区方案侧栏包含融合方案、五套方案、汇报演示和研究依据。

本轮核对55个页面入口，修订正文、导航与统计口径。615条为抖音存量链接，非三平台总样本；Token为主会话截至9月21日03:30的累计记录，含缓存输入，不代表全部任务或计费总额。

[在线研究总览](https://ai666-community-research-20260908.hongxun-li.chatgpt.site/#overview)

当前目标是支持社区方向与产品、内容、运营选择。资料按各自观察日期使用，候选方向与试点计划不代表已经执行。

持续活跃研究接在现有方案页与主报告中：`lib/retention-research.json` 保存方向比较及当前研究范围；`lib/retention-evidence.json` 保存20条回访与维护记录，其中9条新收录、11条复核，不作为20个独立用户。`lib/desk-comparison.json` 保存三组同任务比较：一组已登录浏览器操作，两组公开材料审阅。输入、读取范围及产品条件差异单独保留，未测试生成效果或真人学习结果。

供给演练、招募、供稿和四周观察由团队人工控制，不列入代理待办。试供与观察的安排仅在折叠参考区保留。当前公开研究记录见上一级 `desk-comparison-2026-09-14/`，此前材料保留在 `retention-comparison-2026-09-14/`。

## 阅读结构

| 入口 | 内容 |
| --- | --- |
| 研究总览、竞品调研报告 | 研究范围、五类平台、内容路径、供给与商业机制 |
| 竞品档案 | 五类15个平台，按类别查阅 |
| 行业与用户 | 行业结构、用户任务；全国规模、使用与付费数据作为详细依据 |
| 内容需求与社媒生态 | 六类消费任务、连载路径、平台承载、评论与供给判断 |
| 竞品研究专题 | 用户、内容、运营、商业、访问与渠道、样本及经营证据 |
| 社区方案 | 五套完整方案、汇报演示与研究依据 |
| 证据与资料 | 内容和互动样本、经营与使用证据、来源方法 |

专题入口与15个平台hash保持兼容。平台目录只按类别分组；专题按用户、内容、运营、商业、访问、样本、工具和证据组织。

## 文件职责

- `lib/`：当前研究正文、指标、来源和平台档案。
- `components/`：阅读结构与页面呈现；导航名称集中在 `lib/research-navigation.ts`。
- `public/research-kit/`：研究数据、材料与图片，页面不再提供下载或资料包入口。
- `public/research-images/`：已整理的证据截图。
- `public/research-deliveries/`：有明确日期的冻结汇报版，保留当时内容。
- `.openai/hosting.json`：现有Sites项目，不新建替代站点。

## 编辑与同步

一个问题确定一个主要页面，其他页面用短链接引用。长页先给比较和判断，再按主题查档案；原始样本、方法与历史检查放到明确的附录。数字、日期、来源、未验证状态与原始引语不随文风修改。

当前与历史材料不互相覆盖。上一级 `editorial-architecture-2026-09-13/` 保存审校清单、编辑说明、下载同步及验证脚本；`export-map.md` 标明旧生成器会覆盖哪些当前数据。不要为更新下载而直接运行历史组装脚本。

发布在本独立仓库中完成。只提交明确文件，保持当前公开访问范围；不涉及真实社区、管理后台、MakeNow和API业务系统。

本地启动：`npm run dev -- --host 127.0.0.1 --port 3000`。构建：`npm run build`。

历史段落中的“仅本地”“未发布”描述对应日期状态；当前内容以本页顶部更新为准。

## 2026-09-16 行业与社媒深化

`components/industry-research.tsx` 和 `components/social-research.tsx` 提供两个模块的阅读版；`lib/market-research.json` 保存新增与复用的原始来源，`lib/social-inventory-summary.json` 保存跨库去重后的目录覆盖。`#china-users` / `#content-demand` 默认打开阅读版；带 `section` 的历史链接继续打开原详细组件。详细材料内的15家供给摘要已改为现行档案入口。

研究底表、复算脚本和范围见 `../market-social-expansion-2026-09-16/expansion-plan.md`。615个链接为既有抖音材料去重，不是新增或全量深读作品；新路径观察独立保存在 `story-path-evidence.json`。六主题作者配额与跨媒体同任务样本仍在补充范围内。本阶段仅本地更新。

竞品和市场页面只呈现研究事实、分析及证据缺口；多元拾光的采用建议集中在“方案与验证”，通过研究依据链接回到原页面。当前调整与核验记录见上一级 `reader-focus-2026-09-13/`。

## 2026-09-16 竞品专题

平台对照模块已移除，旧 matrix 书签兼容到竞品报告。竞品研究下八个专题由 components/competitor-topics.tsx 提供摘要与分组资料入口，内容依据15家档案及横向归纳。带 section 的历史专题链接继续打开详细资料；浏览同名侧栏入口会返回专题摘要。14家基础摘要复用 platform-digests.json，Liblib 摘要取自代表性档案。当前主报告由 components/research-brief.tsx 驱动，历史JSON及交付包不作为当前页面版本。仅本地更新，公网按明确发布指令执行。

本地新增 `/community-options/concept-overview`：方案一概念展示，目录“社区方案 → 方案一概念”；按五组浏览16张既有概念稿，用户路径定位到对应图。仅展示方案，不实现所示产品功能。本轮未发布公网。

## 历史记录说明

下方及早期段落中的“仅本地”“未发布”均描述对应日期状态，不代表当前发布状态。当前方案入口以上方2026-09-21说明为准。旧briefs与design保留为研究依据。

## 本地构建与发布

- `npm run build`：完整编译 → 发布包图片清理 → 无损压缩 → 图片引用及像素校验。原始 `public` 图片与冻结报告不修改；仅在 `dist` 合并重复报告图片、改写引用并移除确认无引用的旧概念图。动态图片目录保留。
- PNG 使用无调色板量化的压缩并校验解码像素；49 张大 PNG 的发布副本使用无损 WebP，原访问地址兼容跳转，尺寸及解码像素一致。JPEG、动画与高位深图片保留原文件。缓存按内容、参数与 Sharp 版本存储于 `.cache/site-images/`，不提交。
- 清理与验证清单：`dist/.openai/image-cleanup.json`、`dist/.openai/image-validation.json`。`lib/lossless-assets.json` 记录无损 WebP 和重复附件映射，构建检查内容一致性；原图变化时需重新生成对应 WebP 并更新映射，验证失败不得发布。报告正文直接引用合并后的图片；旧图片直链由 `proxy.ts` 与 `lib/report-image-aliases.json` 返回兼容跳转，不依赖托管平台的 `_redirects` 文件。冻结原始资料保留在 `public`。Sites 解包上限为 256 MiB；静态资源设 240 MiB 门槛，为 Worker 留出空间。历史报告另合并 367 份字节相同的附件，访问地址仍保留。
- `npm run site:check`：检查发布子进程所需的 Git Bash 和 Node。
- `node scripts/site-workflow.mjs --project-id <project_id>`：调用已安装的官方 Sites 工作流。凭证仍由调用方通过隐藏 stdin 输入，不写入文件或命令参数。
- Windows 启动入口自动补齐 Git Bash，优先使用 Codex 自带 Node，并为 GNU tar 设置本地盘符处理。仅影响子进程，不修改系统 PATH 或插件文件。需要指定环境时可设置 GIT_BASH_PATH 和 SITES_NODE_PATH（可执行文件绝对路径）。
- 发布仍需完整包上传；不以旧构建替代变更后的完整编译。相同已保存版本可直接重试部署，失败时先核对保存/部署状态。

历史有损方案实测（不代表当前无损方案）：首次图片处理 87.54 秒（220 个缓存未命中）；再次构建图片处理 0.82 秒（481 次缓存命中、0 未命中），包含代码编译的整个构建约 10 秒。上传耗时取决于网络，本优化不承诺减少全量上传时间。

当前无损版实测（2026-09-29）：发布包移除 792 份重复图片、10 张未引用概念图，合并 367 份重复附件，49 张大 PNG 以无损 WebP 副本交付；静态资源约 234.10 MiB。保留图片及转换副本均通过像素校验；本地发布运行时的 1208 个兼容地址及 203 个目标资源检查通过。
