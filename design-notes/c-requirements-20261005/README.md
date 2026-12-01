# 白版 C 端需求入口

打开[完整 C 端需求](AI666_C端产品需求_设计研发版.md)，按页面名定位字段、动作、异常和验收。涉及跨页的通用口径看[公共规则](common-rules.md)，涉及运营配置和用户端结果看 [B/C 联动](b-c-linkage.md)，涉及一期范围和研发交接看[白版合并入口](../white-integration-20261130/README.md)及[产品决定](decisions.md)。

## 评审时先认清范围

在白版阅读台可打开每页对应需求。一期交付范围以一期清单及最新产品决定为准。付费会员是白版一期首发项，8 项最终规则见[白版一期会员产品定稿](decisions.md#白版一期会员产品定稿)。搜索一期验收作品、帖子、教程、专题、圈子、作者六类，白版评审还可体验 AI 应用。真实账号、支付、账务和模型调用使用对应环境的验收记录。

## 维护

阅读台的 C 端逐页维护源为上级 `page-requirements-c.json`，共享源为 `common-rules.md`、`b-c-linkage.md` 和 `decisions.md`。改动后在原型仓根目录运行以下两条命令。

```text
node design-notes/c-requirements-20261005/sync-delivery.mjs
node scripts/validate-page-requirements.mjs
```

同步脚本从当前阅读台 JSON 和共享源生成完整交付文档及公共展示 JSON。`content-pages.json`、`action-pages.json`、`--merge` 和 `sync-plans.mjs` 用于 10 月首次分工整合。

## 2026-10-05 历史检查

10 月初次检查的浏览器样本见 [verification.json](verification.json)，当时的设备覆盖和模块边界见 [device-coverage.md](device-coverage.md) 与 [alignment-review.md](alignment-review.md)。当时的依据与复核分别保存在 [content-evidence.md](content-evidence.md)、[action-evidence.md](action-evidence.md) 和 [independent-review.md](independent-review.md)。
