# 社区 2.0 白版接手与 1.0 功能对照

## 第一次接手

本页汇总白版一期范围、现有 C/B 端入口和合并前业务验收。[12 月 1 日旧照案例研究](product-rethink-20261201.md)记录作品、教程、收藏的验证场景和四周试点设想。

白版是多元拾光社区 2.0 的产品设计原型。它先服务想看 AI 作品、找灵感、学做法的人，也让愿意分享的创作者发布、讨论和收到反馈。普通用户从首页、搜索进入作品或教程，按需收藏、关注或参与圈子。想动手的用户可以在社区生成、调整和发布作品。运营通过后台维护内容和活动、审核稿件、处理用户及通知。

### 一期会交付什么

| 范围 | 哪些功能在这里 |
| --- | --- |
| 一期 | 社区电脑和手机改版、站内轻创作、正式开售[付费会员](#付费会员一期上线)及配套运营后台。原有社区范围包括作品、帖子、教程、专题、圈子、作者关系、互动、发布、活动、积分签到邀请和商城。搜索开放作品、帖子、教程、专题、圈子、作者六类。站内轻创作支持生成、看结果、调整和发布。 |
| 二期与后置 | AI 应用目录、详情、互动和维护，以及 MakeNow 通用账号互通、票据登录、快捷跳转和生成结果继续创作属于二期。统计页面、指标计算和专用埋点另行交付。 |
| 原型里可点的演示 | 原型保留二期设计和统计示例供评审。支付、年卡赠码、积分、模型调用、账号和外部画布交接在本机使用演示数据，正式业务按实际环境验收。 |

### 付费会员一期上线

2026 年 12 月 1 日确认，**白版一期上线时正式开售月卡、季卡和年卡**。首发按常规价销售，月卡 39 元送 390 永久积分，季卡 99 元送 990 永久积分，年卡 199 元送 1990 永久积分。首发不开首购优惠或限时活动，首笔成功支付仍计为首购。

- 用户可以开通、手动续费和升档。下单保价 15 分钟，时间内已付款按原单处理。售后从原单找客服，核实后人工原路退款，并按原单处理应撤回的权益。
- 每笔成功支付的年卡订单送一份 MakeNow 30 天订阅兑换码。具体订阅档位、兑换期限和补发安排在开售前确认。偶发缺码时，会员和积分照常到账，原单显示待补发。
- 活动加成、会员标识、同一账号的存量权益与合并前检查，见[白版一期会员产品定稿](../c-requirements-20261005/decisions.md#白版一期会员产品定稿)。正式验收须核对真实收款、会员生效、积分到账和相关权益。两端原型默认按首发常规价及赠分走查，交易、积分和赠码使用模拟数据。历史样例订单保留原成交信息。

[用户端会员需求](http://127.0.0.1:3000/community-options/prototype-review?section=c&view=membership&device=pc&reading=prototype&notes=requirements) · [运营后台会员需求](http://127.0.0.1:3000/community-options/prototype-review?section=b&view=paid-memberships&device=pc&reading=prototype&notes=requirements)

### 打开原型

从[白版整合 PR](https://github.com/lihongxun123/ai666-community-prototype/pull/4)取本轮评审分支。本机需要 Git 和 Node.js 22.13 或以上版本。第一次克隆可以运行以下命令。

```sh
git clone --branch codex/white-product-integration-20261130 https://github.com/lihongxun123/ai666-community-prototype.git
cd ai666-community-prototype
npm ci
npm run check:assets -- --tracked
npm run dev:node
```

已有仓库可以先从 GitHub 更新评审分支。若安装了 GitHub CLI，可在仓库目录运行 `gh pr checkout 4`。然后按[本地运行步骤](../../README.md#github-双人协作与本地运行)启动。以下入口使用默认端口 3000。如果终端显示其他端口，换成终端上的地址。

| 想看什么 | 从哪里开始 |
| --- | --- |
| 看整体产品方案 | [产品定位、目标用户和核心场景](http://127.0.0.1:3000/community-options/current-product)。 |
| 以普通用户的身份浏览 | 打开[手机首页](http://127.0.0.1:3000/community-options/c-prototype?page=home&device=mobile)或[电脑首页](http://127.0.0.1:3000/community-options/c-prototype?page=home&device=pc)，打开教程或一件作品，再返回原来浏览的位置。想看创作时，从[社区创作页](http://127.0.0.1:3000/community-options/c-prototype?page=create&device=pc)选一种类型试走生成。 |
| 以游客身份验证登录提示 | 打开[手机游客首页](http://127.0.0.1:3000/community-options/c-prototype?page=home&device=mobile&state=guest)，点开作品后尝试收藏。应先看到登录提示，关闭后回到同一作品。上述游客入口会退出当前演示会话。 |
| 以运营身份查审核或用户 | 打开[审核工作台](http://127.0.0.1:3000/community-options/b-prototype?page=reviews)，选「内容提交」，点一个待审核帖子标题查看详情。也可切到「评论审核」，打开一条评论的审核操作。[用户列表](http://127.0.0.1:3000/community-options/b-prototype?page=users)可查看账号、积分和通知入口。 |
| 看付费会员 | 从[用户端会员页](http://127.0.0.1:3000/community-options/c-prototype?page=membership&device=pc)选档并模拟购买，再到[后台付费会员](http://127.0.0.1:3000/community-options/b-prototype?page=paid-memberships)查原单的权益和赠码。 |
| 走一遍后台发奖到用户到账 | 从[运营后台](http://127.0.0.1:3000/community-options/b-prototype)点「活动管理 → 生图挑战 → 详情 → 投稿作品」，选中「旧照修复练习」后手动发奖。回执里的「查看该笔用户积分明细」会带到这位演示用户的积分流水，再点明细可回看同一笔投稿。 |
| 看这页的规则和失败反馈 | 进入[原型阅读台](http://127.0.0.1:3000/community-options/prototype-review?section=c&view=home&device=mobile&reading=prototype)，在「社区页面」中选「用户端」或「运营后台」和对应页面，再点「页面需求」「模块流程」。带弹层的页面可以点「弹层与提示」查看各状态。 |

### 规则到哪里查

1. **这一期做什么**看上表和[一期付费会员范围](#付费会员一期上线)。具体会员规则查[白版一期会员产品定稿](../c-requirements-20261005/decisions.md#白版一期会员产品定稿)。原有社区模块的交付明细查资料仓的[10 月一期清单](https://github.com/lihongxun123/ai666-codex-audit-pack/blob/master/docs/product/AI666_社区2.0第一期开发清单_2026-10-13.md#已确认范围和依据)，查看需要资料仓权限。10 月 7 日的[原分期](../iterations-20261007.md)用于查设计来历和历史编号。
2. **旧版功能在白版里怎样处理**按 [1.0 定稿的 17 项复验](#10-定稿的-17-项复验)和下方新旧入口对照逐项看。1.0 正式站的完成条件见资料仓交接工作区的《多元拾光 v1.0 运营需求研发说明》“2.0 白版合并前的产品定稿”。17 项须在白版合并前按 1.0 的实际结果逐项验收。
3. **单页上有哪些字段、状态、权限和失败反馈**看逐页需求的维护源 [C 端](../page-requirements-c.json)、[B 端](../page-requirements-b.json)及[跨产品](../page-requirements-cross.json)。共用规则和文件维护方式见[逐页需求说明](../page-requirements-maintenance.md)。原型用来按流程演示这些规则。

### 当前进度

本轮整合稿在本机评审，尚未合并或部署。11 月 30 日的记录显示，1.0 定稿的 17 项已在开发预览和 Node 打包版分别逐项复验，也已复查 85 个白版入口。下文的「已上线」指已有 1.0 正式站发布记录的行为。

## 新同事按默认入口走查

从产品方案首屏进入用户端、运营后台和逐页需求。电脑首页可直接看作品、教程与专题。手机游客打开作品后，收藏会先提示登录，关闭后回到原作品。普通运营从活动详情发奖，可回查历史批次，确认未到账后仅补发漏发的记录。同一份回执可以找到用户积分明细和原投稿。

[首屏与操作验证](evidence/review/handoff-entry.json) · [产品方案首屏](evidence/review/handoff-product.jpg) · [电脑用户端首屏](evidence/review/handoff-desktop.jpg)

本机 Chrome 普通入口回归见 `scripts/verify-white-handoff.cjs`。启动原型后，沿用 17 项复验的 `WHITE_QA_ORIGIN`、`WHITE_QA_PLAYWRIGHT` 参数运行。

## 怎样看证据

| 工作层次 | 对象与证据 |
| --- | --- |
| 产品原型 | 每个入口对应下表的操作和落点。用户、运营及跨产品的逐页需求由现有评审页显示。 |
| 本机操作 | [本轮双端浏览器走查](evidence/walkthrough.json)记录操作、观察到的结果与视口。页面打开检查另见[入口检查](evidence/routes.json)。 |
| 正式站 | 1.0 于 2026-11-25 核对用户端 b608848d、后台 faa06ced、后端 0fbb5c44 的路由与发布记录。已有正式发布记录的五条流程是作品或帖子分享、手机作品发布、账号合并、定向通知、手机首页下一步与个人签到。该次核对时，付费会员在产品原型中走查。 |

11 月 30 日补齐审查缺口后，在本机打包版用 Chrome 通过 35 组有逐项结果的操作，以及统计、模型与商城的专门验收。90 个旧原型入口合并为 85 个目标，逐一打开通过。正式入口对照新增曾遗漏的 MakeNow 回社区，共 66 条。手机使用 390 像素视口，电脑使用 1440 像素视口。[本轮验收汇总](evidence/review/summary.json)

[手机首页截图](evidence/home-mobile.png) · [电脑首页截图](evidence/home-desktop.png) · [会员选档截图](evidence/membership-desktop.png) · [模型广场截图](evidence/models-desktop.png) · [后台账号合并截图](evidence/account-merge-admin.png)

## 七项决定与审查缺口的处理（2026-11-30）

七项冲突由用户逐项确认，采用 1A、2A、3A、4A、5A、6B、7B。完整规则维护在[原有决定记录](../c-requirements-20261005/decisions.md#10-功能并入白版的七项决定2026-11-30)。

| 原审查位置 | 补齐后的产品行为 | 本机打包版依据 |
| --- | --- | --- |
| 账号合并结果 | 去重后取高、保留原到期批次，原号停用，保留号继续登录及看同一积分和公开主页。 | [账号与通知](evidence/review/account.json) |
| 积分与会员 | 过期剔除，先限时后永久，活动达标锁档，会员到期不改已锁金额。 | [积分会员](evidence/review/benefits.json) |
| 签到配置与历史 | 后台配置带生效日期，历史保留实际到账。连签基础与额外奖一同乘会员倍率，后台可查同一记录。 | [签到与积分](evidence/review/benefits.json) |
| 邀请样例 | 邀请人与被邀请人分开，绑定和三阶段分别演示，用户端和后台看到同一关系与50/50/100奖励。 | [邀请](evidence/review/benefits.json) |
| 七日成长时序 | 北京时间逐日开放，不同对象去重，第八日结束，历史可查。 | [成长](evidence/review/benefits.json) |
| 活动发布与回查 | 发布规则来源统一，原活动返回，同一作品关联多活动独立期次及奖。人工封禁不自动扣，运营单独确认原奖资格失效后才按未用未过期剩余追回。 | [投稿与治理](evidence/content-continuity-review.json) |
| 手机原入口 | 生图挑战、新手和视频生成分别落到正确活动及类型。 | [入口](evidence/review/integration.json) |
| MakeNow回社区 | 增加回社区入口，包含缺信息、过期、成功、绑定冲突及重试。 | [回站](evidence/review/integration.json) |
| 创作模型配置 | 后台停用立即停止新生成，恢复后按新报价，C/B同单保留发起时参数。 | [模型与商城](evidence/review/generation-shop.json) |
| 模板与模型发现 | 模板话题、分页、原作品及返回；模型运营图、分类数量、指定模型服务入口。顶部模型广场直接新开外部价格总目录。 | [发现](evidence/review/integration.json) |
| 评论与作品管理 | 评论待审到公开只增一次计数，平台封禁与主动下架分开，原行返回与封面跨页均可操作。 | [内容](evidence/content-continuity-review.json) |
| 后台权限 | 发通知、看记录、合并分别授权，卡密查看与写入分别限制。 | [用户权限](evidence/review/account.json) · [商城权限](evidence/review/generation-shop.json) |
| 商城状态 | 兑换处理中和返还处理中分别展示并可筛选。 | [商城](evidence/review/generation-shop.json) |
| 统计与报告 | 成功率和明细同分母，有效时长覆盖率、四类库存归属、缺关联不可计算，报表冻结及PNG/ZIP下载。 | [统计](evidence/analytics-product-recheck.json) |

本节为产品原型的验收。真实身份、收款、模型调用及线上奖励继续使用各正式系统的发布和业务验收记录。

## 1.0 定稿的 17 项复验

按 11 月 30 日确认的 1.0 产品口径更新这 17 项，统一逐页需求、评审说明与 C/B 原型。白版常规后台可分别处理按人发的投稿奖和按件计的精选奖。遇到发奖结果待确认时，可查询原批次并只补发确认未到账的记录。用户侧的积分、通知、活动进度和作品状态按同一规则展示。

本机开发预览和 Node 打包版各通过 17 项 Chrome 验收，另复查 85 个白版入口。逐项记录列出编号、操作及观察结果。21 的封面上传以白版原型为对象。1.0 正式站的业务处理与合并条件沿用 1.0 定稿。 [逐项复验结果](evidence/review/v1-closeout.json)

复验脚本为 `scripts/verify-white-v1-closeout.cjs`。启动本机预览后，通过 `WHITE_QA_ORIGIN` 指定本机地址。Playwright 可通过 `WHITE_QA_PLAYWRIGHT` 指向本机安装。可在脚本后传入编号复跑某项。

## 在白版中合并时采用的规则

| 原先容易混淆的功能 | 在白版中的做法 |
| --- | --- |
| 首页快捷入口和签到 | 手机保留教程、专题、社群三张卡，下一步单独显示。新手、签到、活动、直接发布按当前进度选择。「我的」和首页读取同一次签到。 |
| 成长等级、付费会员、商城积分 | 成长值决定等级，购买月卡、季卡或年卡决定折扣、签到奖励和装扮。积分中心分开显示永久积分和到期批次，商城兑换沿用实际结算价。 |
| 定向通知、积分通知、全平台公告 | 运营选收件人发通知才有逐人已读回执。积分增减跟本人记录，平台公告在独立栏目可查看全文。关闭提醒保留未读。 |
| 作品和帖子旧链接、新版内容 | 已识别的编号进入对应的白版详情。无法公开的内容给出返回入口。生成结果在手机可接着发布，电脑回到记录。 |
| 外部画布和 AI 应用 | 保留既有画布登录交接及失败返回。应用项目复制、继续创作保持原有候选范围。 |
| 账号合并 | 先选保留号、核对资产及到期时间、去除重复新手奖励、处理关联账号，确认后原号停用。 |
| 正式站与统计演示 | 后台采用旧版的正式指标名称和算法。正式站数据来源保留在原记录，白版样例只用于核对产品规则。 |

## 白版原有新增功能

圈子、专题、六类搜索、作者关系、帖子修订和公开版、活动投稿及可复用的创作记录继续使用同一个白版对象。AI 应用、MakeNow 项目复制和继续创作仍可评审，其正式排期沿用白版一期清单。画布登录交接在创作入口内单独展示。

## 用户端 · 22 项

| 1.0 位置 | 白版中要能完成的操作 | 2.0 入口 |
| --- | --- | --- |
| 社区首页（index.html） | 运营展示位、快捷入口、作品分类、查看详情、返回原位置；手机还要看签到前后的下一步。 | `/community-options/c-prototype?page=home&device=pc` |
| AIGC（aigc.html） | 选择图像、文字或视频、模型和参数，提交、等待、查询结果、失败恢复、生成后发布。 | `/community-options/c-prototype?page=create&device=pc` |
| AIGC 模板库（aigc-templates.html） | 查找公开模板、按类型与热门筛选、带入提示词后编辑并生成。 | `/community-options/c-prototype?page=official-templates&device=pc` |
| 模型广场（model-plaza.html） | 选择类型、搜索模型名或供应商、清空过滤，打开指定服务。 | `/community-options/c-prototype?page=model-plaza&device=pc` |
| 模型详情（model-detail.html） | 模型卡展示报价单位，外部服务承接实际购买与定价。 | `/community-options/c-prototype?page=model-plaza&model=midjourney&device=pc` |
| 闪念（flash.html） | 查看交流帖子、作者与回复；从圈子或全局发布，可用独立拼车分类和模板。 | `/community-options/c-prototype?page=community&tab=talk&device=pc` |
| 官方教程（tutorial.html） | 查找已发布教程，从列表进入详情并返回。 | `/community-options/c-prototype?page=tutorials&device=pc` |
| 教程详情（tutorial-detail.html） | 查看完整教程、作者、相关推荐和互动。 | `/community-options/c-prototype?page=tutorial&item=restore&device=pc` |
| 活动中心（activity-center.html） | 浏览活动状态、奖励、开始与结束时间以及可参加的任务。 | `/community-options/c-prototype?page=activities&device=pc` |
| 活动详情（campaign-detail.html） | 生图活动详情查看规则，生成或直接投稿，查看审核、资格和奖励。 | `/community-options/c-prototype?page=activity&item=ai_image_challenge&device=pc` |
| Prompt 共创计划（campaign-prompt.html） | 查看共创活动、投稿条件、提示词及案例要求。 | `/community-options/c-prototype?page=activity&item=prompt_co_creation&device=pc` |
| Prompt 投稿（prompt-submit.html） | 带入活动与成果，保存草稿，校验投稿要求，提交后回查。 | `/community-options/c-prototype?page=post-edit&device=pc` |
| Prompt 详情（prompt-detail.html） | 作品详情复用提示词、查看作者与互动、做同款。 | `/community-options/c-prototype?page=work&item=restore&device=pc` |
| 新手任务（campaign-new-user.html） | 查看新人任务、当前进度、任务去向与积分，跟首次建号奖励分别结算。 | `/community-options/c-prototype?page=activity&item=newbie_task&device=pc` |
| 七日成长任务（campaign-seven-day.html） | 前置任务、逐日解锁、任务进度与奖励状态。 | `/community-options/c-prototype?page=activity&item=growth_7day&device=pc` |
| 消息中心（message-center.html） | 互动、系统通知、个人定向通知与平台公告；预览、全文、关闭、全部已读。 | `/community-options/c-prototype?page=notifications&device=pc` |
| 积分中心（points-center.html） | 可用积分、即将到期、增减原因、任务与签到，会员开通积分永久有效。 | `/community-options/c-prototype?page=points&device=pc` |
| 邀请有礼（invite.html） | 分享邀请、绑定邀请关系、条件和到账记录；拒绝无效或重复绑定。 | `/community-options/c-prototype?page=invite&device=pc` |
| 登录承接（login.html） | 手机或微信登录，保留触发入口，失败可重试；首次注册、旧号关联分开。 | `/community-options/c-prototype?page=login&device=pc` |
| AI商城（member-store.html） | 筛选可兑换商品、会员兑换价、确认扣分、结果、兑换码、记录和退款状态。 | `/community-options/c-prototype?page=shop&device=pc` |
| 社区会员（membership.html） | 选档、首购和促销、续费、升档、试戴、支付确认、异常到账、订单、缺码补发、返回原业务。 | `/community-options/c-prototype?page=membership&device=pc` |
| 用户中心（user-center.html） | 个人资料、作品、帖子、草稿、收藏、生成记录、获奖投稿、积分与会员装扮。 | `/community-options/c-prototype?page=mine&device=pc` |

## 手机及独立场景 · 29 项

| 1.0 位置 | 白版中要能完成的操作 | 2.0 入口 |
| --- | --- | --- |
| 作品与闪念分享（share.html） | 先作品、后帖子；缺编号回首页，错误编号说明失效。 | `/share/shareIndex?work_no=sea` |
| 移动端 H5 · 发布作品（mobile-work-publish.html） | 直接发布空白表单；从成果进入时按生成编号预填。 | `/works/publish?device=mobile` |
| 内容详情弹层调试台（content-detail-modals.html） | 使用正式作品和帖子详情承接图片、视频、文本及评论的原评审场景。 | `/community-options/c-prototype?page=work&item=restore&device=mobile` |
| 一期活动预览入口（campaign-ops.html） | 原运营示例在后台活动管理与活动详情查看；这里展示对应用户端结果。 | `/community-options/c-prototype?page=activities&device=mobile` |
| 漫剧创作转场页（manga-handoff.html） | 社区到画布的账号交接、等待、失败重试与返回。 | `/community-options/c-prototype?page=canvas-handoff&device=mobile` |
| 移动端 H5 · 首页（mobile-home.html） | 快捷卡和下一步随签到、活动及新手状态变化。 | `/community-options/c-prototype?page=home&device=mobile` |
| 移动端 H5 · 社区（mobile-community.html） | 在作品、交流与教程之间切换。 | `/community-options/c-prototype?page=community&device=mobile` |
| 移动端 H5 · 图片详情（mobile-image-detail.html） | 图片、作者、互动、查看原图和做同款。 | `/community-options/c-prototype?page=work&item=restore&device=mobile` |
| 移动端 H5 · 视频详情（mobile-video-detail.html） | 视频播放、作品信息与互动。 | `/community-options/c-prototype?page=work&item=sea&state=video&device=mobile` |
| 移动端 H5 · 创作首页（mobile-create.html） | 选择创作类型与模型。 | `/community-options/c-prototype?page=create&device=mobile` |
| 移动端 H5 · 图片生成（mobile-create-image.html） | 提示词、参考图、画幅、模型和生成。 | `/community-options/c-prototype?page=create&state=create-image&device=mobile` |
| 移动端 H5 · 视频生成（mobile-create-video.html） | 切换视频，设置参数，查看任务和成果。 | `/community-options/c-prototype?page=create&state=create-video&device=mobile` |
| 移动端 H5 · 生成中与恢复（mobile-generation-progress.html） | 任务排队、处理中、失败及已完成状态。 | `/community-options/c-prototype?page=mine&panel=records&device=mobile` |
| 移动端 H5 · 生成结果（mobile-generation-result.html） | 查看本人选中的成果，复用参数或发布。 | `/community-options/c-prototype?page=create-result&device=mobile` |
| 移动端 H5 · 活动（mobile-activity.html） | 查看进行中、即将开始及往期活动。 | `/community-options/c-prototype?page=activities&device=mobile` |
| 移动端 H5 · 通用活动详情（mobile-activity-detail.html） | 查看活动规则和任务，按资格继续。 | `/community-options/c-prototype?page=activity&item=ai_image_challenge&device=mobile` |
| 移动端 H5 · AI 生图创作挑战（mobile-campaign-detail.html） | 查看投稿条件并带入活动。 | `/community-options/c-prototype?page=activity&item=ai_image_challenge&device=mobile` |
| 移动端 H5 · 投稿详情（mobile-submission-detail.html） | 个人投稿中查看具体作品及资格。 | `/community-options/c-prototype?page=mine&panel=submissions&device=mobile` |
| 移动端 H5 · 我的（mobile-my.html） | 个人服务、关系和内容。 | `/community-options/c-prototype?page=mine&device=mobile` |
| 移动端 H5 · 编辑个人资料（mobile-profile-edit.html） | 修改资料，保存后返回个人页。 | `/community-options/c-prototype?page=profile-edit&device=mobile` |
| 移动端 H5 · 我的内容（mobile-my-works.html） | 查看公开、审核中、退回、下架等本人内容状态。 | `/community-options/c-prototype?page=mine&panel=content&device=mobile` |
| 移动端 H5 · 我的投稿（mobile-my-submissions.html） | 按活动查看本人稿件。 | `/community-options/c-prototype?page=mine&panel=submissions&device=mobile` |
| 移动端 H5 · 新手任务（mobile-tasks.html） | 每周任务、进度与创作入口。 | `/community-options/c-prototype?page=activity&item=newbie_task&device=mobile` |
| 移动端 H5 · 积分中心（mobile-points.html） | 查余额并进入签到。 | `/community-options/c-prototype?page=points&device=mobile` |
| 移动端 H5 · 积分记录（mobile-points-records.html） | 查看积分来源、增减及到期。 | `/community-options/c-prototype?page=points&state=records&device=mobile` |
| 移动端 H5 · AI商城（mobile-exchange.html） | 按当前资格、积分和库存办理兑换。 | `/community-options/c-prototype?page=shop&device=mobile` |
| 移动端 H5 · 兑换记录（mobile-exchange-records.html） | 兑换历史和结果。 | `/community-options/c-prototype?page=shop-records&device=mobile` |
| 移动端 H5 · 邀请有礼（mobile-invite.html） | 邀请条件与记录。 | `/community-options/c-prototype?page=invite&device=mobile` |
| 移动端 H5 · 消息中心（mobile-messages.html） | 收件、互动、公告、已读。 | `/community-options/c-prototype?page=notifications&device=mobile` |

## 后台 · 39 项

| 1.0 位置 | 白版中要能完成的操作 | 2.0 入口 |
| --- | --- | --- |
| 内容列表（index.html） | 按分类、作者、状态查找，预览或编辑，保留筛选与列表位置。 | `/community-options/b-prototype?page=works` |
| 内容详情（content-detail.html） | 查看内容与素材，分类、发布状态、引用、操作记录。 | `/community-options/b-prototype?page=work-detail&id=work-1` |
| 审核工作台（review-workbench.html） | 核对审核对象与版本，填写理由，通过、退回、下架与回查。 | `/community-options/b-prototype?page=reviews` |
| 闪念分类（flash-categories.html） | 创建、排序、停用或合并独立帖子分类。 | `/community-options/b-prototype?page=op-taxonomy` |
| 闪念管理（flash-management.html） | 查询、编辑、上下架帖子，核对作者和审核状态。 | `/community-options/b-prototype?page=posts` |
| 闪念详情（flash-detail.html） | 查看正文、话题、评论、公开状态与历史。 | `/community-options/b-prototype?page=post-detail&id=post-1` |
| 模型系列（model-series.html） | 系列新增、编辑、排序、启停；成员模型沿用原配置。 | `/community-options/b-prototype?page=aigc-series` |
| 模型配置（model-mapping.html） | 配置输入输出、能力、可用状态、映射与调用参数。 | `/community-options/b-prototype?page=aigc-models` |
| 生成记录（generation-records.html） | 按任务与结果查询，展开参数、输出、费用与失败原因。 | `/community-options/b-prototype?page=aigc-generations` |
| 模型详情（model-runtime-detail.html） | 查看模型运行情况、生成记录和状态。 | `/community-options/b-prototype?page=aigc-runtime-detail&code=image-standard` |
| 模型协议配置（model-protocol-config.html） | 按模型查看与维护协议信息、参数和运行配置。 | `/community-options/b-prototype?page=aigc-model-detail&code=image-standard` |
| 模板配置（aigc-template-config.html） | 新增或编辑官方模板、选模型、排序、设置热门、上下架，用户端使用同一配置。 | `/community-options/b-prototype?page=content-templates` |
| 教程管理（tutorial-management.html） | 编辑教程、素材与作者，保存并发布，撤回后退出发现列表。 | `/community-options/b-prototype?page=tutorials` |
| 教程预览（tutorial-preview.html） | 预览内容、图片和发布版本。 | `/community-options/b-prototype?page=tutorial-detail&id=tutorial-1` |
| 展示位管理（home-slots.html） | 电脑手机分别配置 Banner 和快捷入口，控制投放、排序与目标。 | `/community-options/b-prototype?page=op-slots` |
| 登录弹窗配置（login-popup-config.html） | 新建、上下架、排序与配置登录后弹窗及去向。 | `/community-options/b-prototype?page=op-login-popup` |
| 运营配置（operation-settings.html） | 设置内容分类、标签与供前台选择的字典。 | `/community-options/b-prototype?page=op-taxonomy` |
| 活动管理（activity-config.html） | 创建活动、上传主图、配置任务、解锁、投稿和奖励、发布与停用。 | `/community-options/b-prototype?page=op-events` |
| 活动详情（activity-detail.html） | 查看参与、投稿、资格与奖励；同一份主图用于列表和详情。 | `/community-options/b-prototype?page=op-event-edit&code=ai_image_challenge` |
| 公告配置（operation-config.html） | 编辑、预览、发布和撤回公告。 | `/community-options/b-prototype?page=announcements` |
| 商城管理（store-config.html） | 管理供应站点、商品、库存及兑换记录，展示缺货和失败处理。 | `/community-options/b-prototype?page=op-shop` |
| 会员管理（membership-management.html） | 档位和顺序、首购与活动价、订单、权益异常修复、客服说明、码库存和原单补发。 | `/community-options/b-prototype?page=paid-memberships` |
| 用户列表（user-list.html） | 查人、按积分排序、白名单、账号状态、调整积分、合并账号、单人和批量通知。 | `/community-options/b-prototype?page=users` |
| 注册来源（register-sources.html） | 查看与维护注册来源与归属记录。 | `/community-options/b-prototype?page=user-register-sources` |
| 邀请记录（invite-records.html） | 查询邀请双方、资格、有效记录和奖励状态。 | `/community-options/b-prototype?page=op-invite` |
| 积分记录（points-records.html） | 按用户、原因和增减筛选，核对流水和变动前后余额。 | `/community-options/b-prototype?page=op-points` |
| 会员等级（member-levels.html） | 等级依赖成长值，档位和升级条件在此维护。 | `/community-options/b-prototype?page=user-member-levels` |
| 数据总览（analytics-overview.html） | 按统计区间与可用维度筛选，查看对应指标的定义、数据来源和明细。 | `/community-options/b-prototype?page=analytics-overview` |
| 增长分析（analytics-growth.html） | 按统计区间与可用维度筛选，查看对应指标的定义、数据来源和明细。 | `/community-options/b-prototype?page=analytics-growth` |
| 用户分析（analytics-users.html） | 按统计区间与可用维度筛选，查看对应指标的定义、数据来源和明细。 | `/community-options/b-prototype?page=analytics-users` |
| 内容生态（analytics-content.html） | 按统计区间与可用维度筛选，查看对应指标的定义、数据来源和明细。 | `/community-options/b-prototype?page=analytics-content` |
| 创作分析（analytics-creation.html） | 按统计区间与可用维度筛选，查看对应指标的定义、数据来源和明细。 | `/community-options/b-prototype?page=analytics-creation` |
| 活动与激励（analytics-activity.html） | 按统计区间与可用维度筛选，查看对应指标的定义、数据来源和明细。 | `/community-options/b-prototype?page=analytics-activity` |
| 运营质量（analytics-quality.html） | 按统计区间与可用维度筛选，查看对应指标的定义、数据来源和明细。 | `/community-options/b-prototype?page=analytics-quality` |
| 指标中心（analytics-metrics.html） | 按统计区间与可用维度筛选，查看对应指标的定义、数据来源和明细。 | `/community-options/b-prototype?page=analytics-metrics` |
| 日志（operation-log.html） | 按操作人、对象、时间和动作回查。 | `/community-options/b-prototype?page=system-logs` |
| 角色管理（role-management.html） | 新建或编辑角色、配置授权范围。 | `/community-options/b-prototype?page=system-roles` |
| 权限管理（permission-management.html） | 查看权限树及角色有效权限。 | `/community-options/b-prototype?page=system-permissions` |
| 后台用户管理（admin-users.html） | 创建管理账号、启停、分配角色并记录变更。 | `/community-options/b-prototype?page=system-admins` |

## 正式站路由对照

29 个用户端入口与 36 个后台入口来自 1.0 发布版本。白版可用页面、弹层或页内标签承接。路由登记只能证明该入口存在。

| 正式站 | 业务 | 白版位置 |
| --- | --- | --- |
| `/home/homeIndex` | 首页 | `/community-options/c-prototype?page=home&device=mobile` |
| `/community/communityIndex` | 社区 | `/community-options/c-prototype?page=community&device=mobile` |
| `/share/shareIndex` | 分享 | `/share/shareIndex?work_no=sea` |
| `/works/detail/:workNo` | 作品详情 | `/community-options/c-prototype?page=work&item=restore&device=mobile` |
| `/modelPlaza/modelList/modelListIndex` | 模型列表 | `/community-options/c-prototype?page=model-plaza&device=mobile` |
| `/idea/post/postIndex` | 发现 | `/community-options/c-prototype?page=community&tab=talk&device=mobile` |
| `/aigc/create/createIndex` | 创作 | `/community-options/c-prototype?page=create&device=mobile` |
| `/works/publish` | 直接发布 | `/works/publish?device=mobile` |
| `/works/publish/:generationNo` | 发布作品 | `/works/publish/sample?device=mobile` |
| `/official/list/listIndex` | 商城 | `/community-options/c-prototype?page=shop&device=mobile` |
| `/official/records/recordsIndex` | 兑换记录 | `/community-options/c-prototype?page=shop-records&device=mobile` |
| `/tutorial/discover/discoverIndex` | 教程 | `/community-options/c-prototype?page=tutorials&device=mobile` |
| `/tutorial/detail/:tutorialId` | 教程详情 | `/community-options/c-prototype?page=tutorial&item=restore&device=mobile` |
| `/activity/list/listIndex` | 活动 | `/community-options/c-prototype?page=activities&device=mobile` |
| `/activity/detail/:activityId` | 活动详情 | `/community-options/c-prototype?page=activity&item=ai_image_challenge&device=mobile` |
| `/activity/tasks/:activityId` | 活动任务 | `/community-options/c-prototype?page=activity&item=newbie_task&device=mobile` |
| `/activity/submissions/mine` | 我的投稿 | `/community-options/c-prototype?page=mine&panel=submissions&device=mobile` |
| `/activity/submissions/:workNo` | 投稿详情 | `/community-options/c-prototype?page=mine&panel=submissions&device=mobile` |
| `/invite/detail/detailIndex` | 邀请有礼 | `/community-options/c-prototype?page=invite&device=mobile` |
| `/points/detail/detailIndex` | 积分中心 | `/community-options/c-prototype?page=points&device=mobile` |
| `/points/records/recordsIndex` | 积分记录 | `/community-options/c-prototype?page=points&state=records&device=mobile` |
| `/message/detail/detailIndex` | 消息中心 | `/community-options/c-prototype?page=notifications&device=mobile` |
| `/mine` | 我的 | `/community-options/c-prototype?page=mine&device=mobile` |
| `/mine/profile/edit` | 编辑个人资料 | `/community-options/c-prototype?page=profile-edit&device=mobile` |
| `/mine/content` | 我的内容 | `/community-options/c-prototype?page=mine&panel=content&device=mobile` |
| `/personalCenter/personalProfile/personalProfileIndex` | 个人资料 | `/community-options/c-prototype?page=mine&device=mobile` |
| `/personalCenter/myPost/myPostIndex` | 我的闪念 | `/community-options/c-prototype?page=mine&panel=content&device=mobile` |
| `/personalCenter/myWork/myWorkIndex` | 我的作品 | `/community-options/c-prototype?page=mine&panel=content&device=mobile` |
| `/personalCenter/myFavorite/myFavoriteIndex` | 我的收藏 | `/community-options/c-prototype?page=mine&panel=favorites&device=mobile` |
| `/b/dataAnalysis/overview` | 数据总览 | `/community-options/b-prototype?page=analytics-overview` |
| `/b/dataAnalysis/growth` | 增长分析 | `/community-options/b-prototype?page=analytics-growth` |
| `/b/dataAnalysis/user` | 用户分析 | `/community-options/b-prototype?page=analytics-users` |
| `/b/dataAnalysis/content` | 内容生态 | `/community-options/b-prototype?page=analytics-content` |
| `/b/dataAnalysis/creation` | 创作分析 | `/community-options/b-prototype?page=analytics-creation` |
| `/b/dataAnalysis/activity` | 活动与激励 | `/community-options/b-prototype?page=analytics-activity` |
| `/b/dataAnalysis/quality` | 运营质量 | `/community-options/b-prototype?page=analytics-quality` |
| `/b/dataAnalysis/metrics` | 指标中心 | `/community-options/b-prototype?page=analytics-metrics` |
| `/b/content/list` | 内容列表 | `/community-options/b-prototype?page=works` |
| `/b/content/detail` | 内容详情 | `/community-options/b-prototype?page=work-detail&id=work-1` |
| `/b/content/review` | 审核工作台 | `/community-options/b-prototype?page=reviews` |
| `/b/content/flash` | 闪念管理 | `/community-options/b-prototype?page=posts` |
| `/b/content/flash-categories` | 闪念分类 | `/community-options/b-prototype?page=op-taxonomy` |
| `/b/content/flash-detail` | 闪念详情 | `/community-options/b-prototype?page=post-detail&id=post-1` |
| `/b/content/model-detail` | 模型详情 | `/community-options/b-prototype?page=aigc-runtime-detail&code=image-standard` |
| `/b/content/templates` | 模板配置 | `/community-options/b-prototype?page=content-templates` |
| `/b/content/tutorials` | 教程管理 | `/community-options/b-prototype?page=tutorials` |
| `/b/content/tutorial-preview` | 教程预览 | `/community-options/b-prototype?page=tutorial-detail&id=tutorial-1` |
| `/b/aigc/modelSeries/modelSeriesIndex` | 模型系列 | `/community-options/b-prototype?page=aigc-series` |
| `/b/aigc/modelMapping/modelMappingIndex` | 模型配置 | `/community-options/b-prototype?page=aigc-models` |
| `/b/aigc/generations/generationsIndex` | 生成记录 | `/community-options/b-prototype?page=aigc-generations` |
| `/b/operation/display-slots` | 展示位管理 | `/community-options/b-prototype?page=op-slots` |
| `/b/operation/login-popup` | 登录弹窗配置 | `/community-options/b-prototype?page=op-login-popup` |
| `/b/operation/config` | 运营配置 | `/community-options/b-prototype?page=op-taxonomy` |
| `/b/operation/activities` | 活动管理 | `/community-options/b-prototype?page=op-events` |
| `/b/operation/announcements` | 公告配置 | `/community-options/b-prototype?page=announcements` |
| `/b/operation/store` | 商城管理 | `/community-options/b-prototype?page=op-shop` |
| `/b/user/list` | 用户列表 | `/community-options/b-prototype?page=users` |
| `/b/user/register-sources` | 注册来源 | `/community-options/b-prototype?page=user-register-sources` |
| `/b/user/invitations` | 邀请记录 | `/community-options/b-prototype?page=op-invite` |
| `/b/user/points` | 积分记录 | `/community-options/b-prototype?page=op-points` |
| `/b/user/member-levels` | 会员等级 | `/community-options/b-prototype?page=user-member-levels` |
| `/b/system/logs` | 日志 | `/community-options/b-prototype?page=system-logs` |
| `/b/system/roles` | 角色管理 | `/community-options/b-prototype?page=system-roles` |
| `/b/system/permissions` | 权限管理 | `/community-options/b-prototype?page=system-permissions` |
| `/b/system/admin-users` | 后台用户管理 | `/community-options/b-prototype?page=system-admins` |

| `/landing/platform-handoff` | MakeNow 返回社区 | `/landing/platform-handoff?state=success&device=mobile` |

## 19 项运营需求

下面 19 项沿用运营原编号。1.0 的记录里，14 项待开发或补齐，2 项待复测，1 项待运营提供样例，2 项已有覆盖。对应页面的需求中有操作规则与验收例子。后台活动编辑页加上 `&rules=1` 可实际调整原奖励、已用积分和批次金额，核对示例结果。

| 原编号 | 事项 | 白版页面 | 1.0 研发记录 |
| --- | --- | --- | --- |
| 01 | 首次创建社区账号送积分 | 用户端 · 登录、用户端 · 积分中心、后台 · 用户管理 | 1.0 待开发或补齐 |
| 05 | 封禁作品后按原奖励追回积分 | 用户端 · 积分中心、后台 · 活动配置、后台 · 积分流水 | 1.0 待开发或补齐 |
| 06 | 每笔积分变动说明原因并留一条普通通知 | 用户端 · 积分中心、用户端 · 消息中心、后台 · 积分流水 | 1.0 待开发或补齐 |
| 03 | 人工加扣积分使用常用模板 | 后台 · 用户管理、后台 · 积分流水 | 1.0 待开发或补齐 |
| 04 | 活动投稿批量发积分 | 后台 · 活动配置、后台 · 积分流水 | 1.0 待开发或补齐 |
| 09 | 活动精选按人限制获奖次数 | 后台 · 活动配置、后台 · 作品管理 | 1.0 待开发或补齐 |
| 08 | 用户列表按当前可用积分排序 | 后台 · 用户管理 | 1.0 待开发或补齐 |
| 17 | 每周任务增加生成、发作品和发闪念三种动作 | 用户端 · 活动详情、后台 · 活动配置 | 1.0 待开发或补齐 |
| 21 | 测试后台活动封面上传 | 后台 · 活动配置 | 1.0 待复测 |
| 19 | 活动卡片和详情显示同一张后台主图 | 用户端 · 活动中心、用户端 · 活动详情、后台 · 活动配置 | 1.0 待开发或补齐 |
| 22 | 从作品详情返回原列表位置 | 后台 · 作品管理、后台 · 作品详情 | 1.0 待复测 |
| 23 | 封面大图按列表顺序跨页切换 | 后台 · 作品管理、后台 · 作品详情 | 1.0 待开发或补齐 |
| 25 | 查看作品参加了哪场活动 | 后台 · 作品详情、后台 · 作品管理 | 1.0 待开发或补齐 |
| 24 | 人工处理重复作品和纯灌水 | 后台 · 审核中心 | 等待运营样例 |
| 26 | 作者在电脑和手机查看作品封禁原因 | 用户端 · 我的、后台 · 作品管理、后台 · 审核中心 | 1.0 待开发或补齐 |
| 13 | 作品页的点赞收藏和评论反馈 | 用户端 · 作品详情、后台 · 评论管理 | 1.0 待开发或补齐 |
| 29 | 手机消息中心查看全平台公告 | 用户端 · 消息中心、后台 · 平台公告 | 1.0 待开发或补齐 |
| 07 | 后台筛选积分增加和扣减 | 后台 · 积分流水 | 1.0 已覆盖 |
| 28 | 给指定用户发站内消息 | 后台 · 用户管理、用户端 · 消息中心、后台 · 定向通知 | 1.0 已覆盖 |
