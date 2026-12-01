import Link from '@/components/research-link';
import '@/components/market-social.css';
import '../briefs/briefs.css';

const firstReleaseScope = 'https://github.com/lihongxun123/ai666-codex-audit-pack/blob/master/docs/product/AI666_社区2.0第一期开发清单_2026-10-13.md#已确认范围和依据';

export default function Page() {
  return <main className="ms-report proposal-brief">
    <p className="current-product-links"><Link href="/">← 研究总览</Link><Link className="research-prototype-entry" href="/community-options/prototype-review?section=c&amp;view=home&amp;device=pc&amp;reading=prototype">打开原型阅读台 →</Link></p>
    <header><p>多元拾光社区 2.0 白色版</p><h1>发现 AI 创作，学习方法，交流与分享</h1>
      <p>社区把作品、教程、专题和圈子组织起来，帮助对 AI 创作感兴趣的人找灵感、学做法。用户也可以动手创作、发布作品，或和其他人交流。</p>
      <p className="brief-meta">一期交付社区改版、站内轻创作和正式付费会员。AI 应用与 MakeNow 通用互通在二期。</p>
    </header>
    <nav className="brief-nav" aria-label="原型入口">
      <Link href="/community-options/c-prototype?page=home&amp;device=mobile">手机首页 →</Link>
      <Link href="/community-options/c-prototype?page=home&amp;device=pc">电脑首页 →</Link>
      <Link href="/community-options/b-prototype?page=reviews">运营后台 →</Link>
      <Link href="/community-options/prototype-review?section=c&amp;view=home&amp;device=mobile&amp;reading=prototype&amp;notes=requirements">逐页需求 →</Link>
    </nav>
    <nav className="brief-nav" aria-label="产品方案目录"><a href="#position">产品定位</a><a href="#audience">目标用户</a><a href="#journeys">核心场景</a><a href="#scope">一期与二期</a><a href="#membership">一期付费会员</a><a href="#validation">待验证事项</a></nav>
    <section id="position"><h2>产品定位与价值</h2><p>已确认方向：以内容展示与交流为主，保留社区轻创作入口。浏览、学习、交流、创作和发布可以独立发生，用户不必完成一整套流程才获得价值。</p><p>希望提供的价值是：通过作品判断兴趣，通过教程和专题理解方法，通过圈子获得具体交流，再选择适合自己的工具。内容的组织、持续更新和回应能否构成用户选择这里的理由，需要实际验证。</p><p>本阶段重点是建立目标用户规模与持续活跃，同时验证付费会员的权益能否兑现和带来使用价值。</p></section>
    <section id="audience"><h2>目标用户与优先级</h2><p>优先围绕“看内容、学方法、交流创作”的人群验证，先保证内容值得持续看，再观察其中的制作需求。以下是需求角色，同一个人可以兼具多种角色；具体招募比例尚未确定。</p>
      <article><h3>核心消费用户：对 AI 创作感兴趣的人</h3><p><strong>场景：</strong>空闲时找灵感，看到喜欢的作品后想了解方法，或围绕一个主题持续阅读。</p><p><strong>困难：</strong>内容分散，效果与做法难以对应，不知道哪些值得保存和继续看。</p><p><strong>社区价值：</strong>作品发现、专题编排、教程、收藏和作者关注。回访假设是专题与作者更新、收藏回看和讨论回应。</p></article>
      <article><h3>内容供给者：愿意分享的创作者与实践作者</h3><p><strong>场景：</strong>展示作品、分享过程、记录经验，或者带着具体问题寻找反馈。</p><p><strong>困难：</strong>作品难被合适的人看到，讨论缺乏上下文，持续整理内容需要投入。</p><p><strong>社区价值：</strong>作品与帖子发布、作者主页、圈子讨论和专题收录。持续供给的动机、合作条件及维护成本需要单独验证。</p></article>
      <article><h3>任务型用户：带着具体材料寻找做法的人</h3><p><strong>场景：</strong>修复照片、改写文案或制作商品视觉，希望先看效果和准备要求，再进入工具。电商是其中一个使用场景。</p><p><strong>困难：</strong>不知道方法是否适合自己的素材，也难判断结果是否可用。</p><p><strong>社区价值：</strong>从教程、作品和讨论了解适合的做法。二期的应用介绍和 MakeNow 入口继续验证这个场景。</p></article>
      <p className="brief-meta">暂不以年龄、城市、收入或职业比例定义画像：当前没有足够的直接用户证据支持这些细分。</p>
    </section>
    <section id="journeys"><h2>核心场景与回访理由</h2><div className="brief-options">
      <article><h3>发现与学习</h3><p>首页或搜索 → 作品、专题、教程 → 收藏或关注作者。用户可以只阅读和欣赏；后续更新与收藏回看是需要观察的回访原因。</p></article>
      <article><h3>交流与分享</h3><p>社区或圈子 → 阅读帖子、评论交流 → 主动发布作品或经验。观察回应是否具体、是否产生后续交流，而不只统计发布量。</p></article>
      <article><h3>社区轻创作</h3><p>创作入口 → 图片、文字或视频轻创作 → 查看结果，按需继续调整或发布。</p></article>
    </div></section>
    <section id="scope"><h2>一期、二期与原型演示</h2>
      <article><h3>一期</h3><p>交付电脑和手机的社区改版。包含作品、帖子、教程、专题、圈子、搜索、互动与发布，以及社区自己的轻创作。用户可生成、查看结果、调整和发布。同期正式开售付费会员，包括年卡的 MakeNow 赠码。运营后台负责对应的维护、审核和配置。</p></article>
      <article><h3>二期与后置</h3><p>AI 应用目录、详情、互动和维护，以及 MakeNow 通用账号互通、票据登录、快捷跳转和继续创作属于二期。社区介绍应用用途、示例和准备材料，MakeNow 承接应用输入、费用、进度和结果。统计页面、指标计算和专用埋点另行交付。</p></article>
      <article><h3>原型演示</h3><p>阅读台保留二期设计和统计示例，便于评审。支付、积分、模型调用、账号与外部画布交接在本机使用演示数据。正式业务在实际环境单独验收。</p></article>
      <p><Link href={firstReleaseScope}>查看 10 月一期开发清单（需资料仓权限）→</Link></p>
    </section>
    <section id="membership"><h2>付费会员随一期上线</h2>
      <p>2026 年 12 月 1 日确认，白版一期正式开售月卡、季卡、年卡，支持开通、手动续费和升档。</p>
      <ul>
        <li><strong>月卡 39 元</strong>，送 390 永久积分。</li>
        <li><strong>季卡 99 元</strong>，送 990 永久积分。</li>
        <li><strong>年卡 199 元</strong>，送 1990 永久积分，另送一份 MakeNow 30 天订阅兑换码。</li>
      </ul>
      <p>首发统一按常规价。首笔成功支付计入首购，之后仍可参加符合条件的活动。订单保价 15 分钟，时间内已付款按原单处理。售后从原单联系客服，核实符合退款条件后人工原路退款，只处理对应订单的权益。</p>
      <p>年卡缺码时会员和积分照常到账，原单显示待补发。开售前须备好可用的码，明确订阅档位、兑换期限和补发安排。</p>
      <p>会员的活动加成只用于活动页明确标注的任务奖。签到按自然周口径，首发沿用现有三档头像框和挂件。公开场景显示一个主标识，有效付费会员优先。个人中心可查付费卡和成长等级，白版沿用同一账号的权益和购买记录。</p>
      <p>正式验收须核对实际收款、会员生效、积分到账和权益兑现。原型使用模拟支付、积分和赠码，可能显示旧的价格或优惠样例。首发以本方案的产品定稿为准。</p>
      <p><Link href="/community-options/prototype-review?section=c&amp;view=membership&amp;device=pc&amp;reading=prototype&amp;notes=requirements">用户端会员原型与需求 →</Link> · <Link href="/community-options/prototype-review?section=b&amp;view=paid-memberships&amp;device=pc&amp;reading=prototype&amp;notes=requirements">后台会员原型与需求 →</Link></p>
    </section>
    <section id="validation"><h2>待验证事项</h2><p>一期优先观察哪类用户愿意持续回来、哪些主题值得优先经营、作者能否持续供给，以及讨论是否有帮助。先围绕少数主题招募真实用户，观察浏览、收藏回看、回应和跨周回访，并记录用户是主动回来还是收到提醒后回来。</p><p>对有制作需求的用户，再观察素材适配、工具使用和结果采用。二期另验用户是否看得懂应用说明、能否顺利进入 MakeNow。</p></section>
    <section><h2>历史参考</h2><p><Link href="/community-options/fusion/gallery">社区概念图集</Link> · <Link href="/community-options">五套探索方案</Link> · <Link href="/community-options/library">研究依据</Link></p></section>
  </main>;
}
