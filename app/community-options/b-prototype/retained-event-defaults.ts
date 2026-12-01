import type { EventConfig, EventTask } from "./retained-event-config";

// Public C-page snapshot supplies display copy and known rewards. Unknown event codes stay blank
// until an operator checks the real B-end configuration; this is prototype data, not backend truth.
const task = (code: string, name: string, description: string, points: number, target = 1, day?: number, event = "", action = "去参与"): EventTask => ({
  task_code: code, name, description, event_type: event, target_count: target, reward_points: points,
  expire_days: 30, reward_dispatch_mode: "realtime", sort_order: day || 1,
  ...(day ? { day_index: day, unlock_day: day } : {}), cta_text: action, cta_route: "",
  event_filter: {}, quota_rule: { scope: "per_period", limit: 1 }, validation_rule: {},
});
const activity = (code: string, name: string, cover: string, max: number, description: string, tasks: EventTask[], index: number): EventConfig => ({
  code, name, type: "long_term", cover_url: `/retained/activity/${cover}`, description,
  start_time: "", end_time: "", max_points: max, sort_order: 100 - index,
  is_featured: index === 0, status: "进行中", unlock_rule: { requires: [] },
  extra_config: { publish_config: { biz_type: "work", content_types: [2], media_types: ["image"], required_topic: false, required_category: false, required_model: false, required_scene: false, topic_codes: [], category_codes: [], model_codes: [], scene_codes: [], min_image_count: 0, min_video_count: 0, title_min_len: 0, require_join_token: false } },
  tasks,
});

export const defaultEventConfigs = (): EventConfig[] => {
  const weekly = activity("meizhourenwu", "每周任务", "activity-live-weekly.png", 350,
    "每期七天依次解锁任务，每轮每项任务最多自动发放 1 次奖励。具体开放时间以活动期限及任务状态为准。", [
      task("weekly_generation", "第 1 天 · 生成并保存 1 份结果", "生成成功且结果能打开后记录进度。", 0, 1, 1, "aigc.generation_success", "去生成"),
      task("weekly_browse", "第 1 天 · 浏览 5 条社区内容", "浏览 5 条社区内容，熟悉本周的灵感与作品。", 20, 5, 1, "", "去浏览"),
      task("weekly_favorite", "第 2 天 · 收藏 3 个 AI 作品", "收藏 3 个想参考的 AI 作品。", 30, 3, 2, "", "去收藏"),
      { ...task("weekly_text_post", "第 3 天 · 发布 1 条纯文字闪念", "记录一个灵感、想法或创作计划。", 40, 1, 3, "post.publish", "去发布"), event_filter: {biz_type:"post",content_types:[1]} },
      { ...task("weekly_image_post", "第 4 天 · 发布 1 条图片闪念", "用至少 1 张图片表达一个想法。", 50, 1, 4, "post.publish", "去发布"), event_filter: {biz_type:"post",content_types:[2],min_image_count:1} },
      task("weekly_image_work_1", "第 5 天 · 发布 1 个图片作品", "完成图片作品发布。", 60, 1, 5, "work.publish", "去发布"),
      task("weekly_image_work_2", "第 6 天 · 发布 2 个不同图片作品", "发布 2 个不同的图片作品。", 70, 2, 6, "work.publish", "去发布"),
      task("weekly_image_work_3", "第 7 天 · 发布 3 个不同图片作品", "发布 3 个不同图片作品。", 80, 3, 7, "work.publish", "去发布"),
    ], 0);
  weekly.unlock_rule.period_code = "";
  const image = activity("ai_image_challenge", "生图挑战", "activity-live-image-challenge.png", 5100,
    "发布原创图片作品并带上 #生图挑战。标题不少于 4 个字，正文不少于 30 个汉字；填写创作场景与使用模型，至少上传 1 张图片。前 2 条合格作品每条奖励 50 积分；首页推荐每篇额外奖励 500 积分，每人每期最多 10 次。", [
      task("image_publish", "发布图片作品", "发布原创 AI 图片并带上 #生图挑战；本期前 2 条计入发布奖励。", 50, 1, undefined, "work.publish", "去发布图片"),
      { ...task("image_home_featured", "首页推荐奖励", "作品被推荐至首页后额外奖励；每人每期最多 10 次。", 500), reward_dispatch_mode: "manual", quota_rule: { scope: "per_period", limit: 10 } },
    ], 1);
  image.extra_config.publish_config = { ...image.extra_config.publish_config, required_topic: true, required_model: true, required_scene: true, topic_codes: ['生图挑战'], model_codes: [], scene_codes: [], title_min_len: 4, min_image_count: 1, require_join_token: true };
  image.tasks[0].quota_rule.limit = 2;
  image.tasks[0].validation_rule = { title_min_len: 4, content_min_cn_chars: 30, required_fields: ["title", "content", "scene", "model"] };
  const prompt = activity("prompt_co_creation", "Prompt 共创计划", "activity-live-prompt.png", 3000,
    "分享经过验证的 Prompt。发布带图片、视频或漫剧素材的作品；标题不少于 4 个字，中文正文不少于 30 个汉字，填写场景、模型和案例。每天前 2 条合格作品每条奖励 50 积分；首页精选另行人工加奖。", [
      task("prompt_publish", "发布带素材 Prompt", "每天前 2 条满足要求的作品，每条奖励 50 积分。", 50, 1, undefined, "work.publish", "去发布"),
      { ...task("prompt_featured", "首页精选加奖", "审核精选后另行发放，同一篇仅奖励 1 次。", 500), reward_dispatch_mode: "manual" },
    ], 2);
  prompt.extra_config.publish_config = { ...prompt.extra_config.publish_config, biz_type: "prompt", content_types: [2, 3], media_types: ["image", "video"], required_model: true, required_scene: true, model_codes: [], scene_codes: [], title_min_len: 4, require_join_token: true };
  prompt.tasks[0].quota_rule = { scope: "per_day", limit: 2 };
  prompt.tasks[0].validation_rule = { title_min_len: 4, content_min_cn_chars: 30, required_fields: ["title", "content", "scene", "model", "case", "prompt"] };
  const invite = activity("invite_reward", "邀请有礼", "activity-live-invite.png", 10000,
    "邀请好友加入，一起创作。", [], 3);
  invite.type = "referral";
  invite.extra_config.quota_config = { scope: "per_period", limit: 1 };
  invite.tasks = [
    task("invite_register", "邀请注册", "好友成功建立邀请关系；每阶段每月最多 50 位好友。", 50, 1, undefined, "invite.register"),
    task("invite_interact", "邀请互动", "首次有效点赞、评论或收藏；每阶段每月最多 50 位好友。", 50, 1, undefined, "invite.interact"),
    task("invite_publish", "邀请发布", "首次作品通过审核；每阶段每月最多 50 位好友。", 100, 1, undefined, "invite.publish"),
  ].map(item=>({...item,quota_rule:{scope:"per_month",limit:50}}));
  const newbie = activity("newbie_task", "新手任务", "activity-live-newbie.png", 150,
    "完成注册、浏览、完善资料、首次互动和转发作品五项任务，最高获得 150 积分；完成后解锁七日成长计划。", [
      task("newbie_register", "注册成功，获得新人积分", "完成注册后自动到账。", 20),
      task("newbie_browse", "浏览 1 个 AIGC 作品", "浏览任意作品详情。", 30, 1, undefined, "", "去浏览"),
      task("newbie_profile", "完善个人资料", "完善头像、名称、性别和个性签名。", 30, 1, undefined, "", "去完善"),
      task("newbie_interact", "完成首次互动", "首次点赞、评论或收藏任一内容。", 30, 1, undefined, "", "去互动"),
      task("newbie_share", "转发 1 个 AI 作品", "打开作品详情并完成转发。", 40, 1, undefined, "", "去转发作品"),
    ], 4);
  newbie.unlock_rule.next_activity_code = "growth_7day";
  const growth = activity("growth_7day", "七日成长计划", "activity-live-growth.png", 300,
    "完成新手任务后可开始。按北京时间自然日计算，开始当天 24:00 结束第 1 天；错过当天不能补做，第 8 天自动结束。", [
      task("day1_browse_content", "浏览 3 条 AIGC 内容", "浏览 3 条不同的 AIGC 内容。", 20, 3, 1, "content.view", "去浏览"),
      task("day2_copy_prompt", "复制 1 条 Prompt", "在作品中成功复制一条提示词。", 30, 1, 2, "prompt.copy", "去复制"),
      task("day3_favorite_work", "收藏 1 条 AI 作品", "首次收藏一条 AI 作品。", 30, 1, 3, "interaction.favorite", "去收藏"),
      task("day4_like_or_comment", "点赞或评论 1 条内容", "对一条内容做一次有效点赞或评论。", 40, 1, 4, "interaction.like_or_comment", "去互动"),
      task("day5_share_work", "转发 1 个 AI 作品", "在作品详情复制作品分享链接。", 50, 1, 5, "work.share", "去转发"),
      task("day6_share_post", "转发 1 条闪念", "在闪念详情复制闪念分享链接。", 60, 1, 6, "post.share", "去转发闪念"),
      task("day7_publish_work", "发布 1 个 AI 作品", "首次发布并通过审核一件 AI 作品。", 70, 1, 7, "work.publish", "去发布"),
    ].map((item, index) => ({ ...item, expire_days: 365, reward_dispatch_mode: "realtime", sort_order: index + 1, cta_route: "" })), 5);
  growth.unlock_rule = { requires: ["newbie_task"], requires_condition: "all_completed", duration_days: 7 };
  const national = activity("guoqing_qitianle_20261001", "国庆七天乐", "activity-live-image-challenge.png", 1750,
    "每天解锁一项任务，创作图片赢积分。七日任务最高350积分，每日图片发布最高1400积分；邀请奖励独立结算。", [], -1);
  national.cover_url = "https://aismedia.oss-cn-shanghai.aliyuncs.com/ai666/1790677795689915880.png";
  national.description = [
    '# 🏆 邀请排行榜（独立结算）', '',
    '邀请奖励与排行榜奖励单独结算，不计入本活动页面展示的“任务积分上限”。', '',
    '## 排名奖励', '',
    '- 🥇 第 1 名：10,000 积分',
    '- 🥈 第 2 名：3,000 积分',
    '- 🥉 第 3 名：2,000 积分',
    '- 🎁 第 4—5 名：各 1,000 积分', '',
    '活动结束后统一人工复核，按最终有效邀请人数排名并发放奖励。', '',
    '# 🎉 国庆七天乐｜每日任务赚积分', '',
    '## 📅 活动时间', '',
    '10月1日至10月7日。', '',
    '活动期间每天解锁 1 项七日任务；完成当天任务后自动发放对应积分。当天未完成的任务，过期后不可补做。', '',
    '## 🎁 七日任务奖励', '',
    '- 完成 7 天任务，最高可获得 **350 积分**。', '',
    '## 🖼️ 每日图片作品奖励', '',
    '- 活动期间每天发布前 2 条图片作品。',
    '- 每条作品奖励 **100 积分**。',
    '- 每日最高 200 积分，7 天最高 **1,400 积分**。', '',
    '## 🤝 邀请好友基础奖励', '',
    '- 好友注册：100 积分。',
    '- 好友首次有效互动：100 积分。',
    '- 好友首次发布有效图片作品：100 积分。',
    '- 每位好友基础奖励最高 **300 积分**。', '',
    '⚠️ 邀请基础奖励和邀请排行榜奖励均为独立结算，不计入本活动页面展示的 **1,750 积分**任务上限。所有奖励以系统最终判定为准。',
  ].join('\n');
  national.type = "campaign";
  national.start_time = "2026-10-01T00:00:00+08:00";
  national.end_time = "2026-10-07T23:59:59+08:00";
  national.extra_config.publish_config.require_join_token = true;
  national.extra_config.publish_config.content_types = [1,2];
  national.tasks = [
    task('national_day1','浏览 5 条内容','当天浏览5条内容',20,5,1,'content.view','去浏览'),
    task('national_day2','收藏 3 个作品','当天收藏3个作品',30,3,2,'interaction.favorite','去收藏'),
    {...task('national_day3','发布 1 条纯文字帖子','当天发布纯文字帖子',40,1,3,'post.publish','去发布'),event_filter:{biz_type:'post',content_types:[1]}},
    {...task('national_day4','发布 1 条图片帖子','当天发布带图帖子',50,1,4,'post.publish','去发布'),event_filter:{biz_type:'post',content_types:[2],min_image_count:1}},
    task('national_day5','点赞或评论 5 个作品','当天点赞或评论5个作品',60,5,5,'interaction.like_or_comment','去互动'),
    task('national_day6','收藏 5 个作品','当天收藏5个作品',70,5,6,'interaction.favorite','去收藏'),
    task('national_day7','分享 1 个作品','当天分享1个作品',80,1,7,'work.share','去分享'),
    {...task('national_daily_images','每天发布 2 条图片作品','每天前2条图片每条100积分',100,2,undefined,'work.publish','去发布作品'),event_filter:{biz_type:'work',content_types:[2],min_image_count:1},quota_rule:{scope:'per_day',limit:2}},
  ];
  return [national, weekly, image, prompt, invite, newbie, growth];
};
