import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {alignAnalyticsBehavior} from './align-analytics-behavior.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const baseline=path.join(root,'public/analytics-baseline');
const catalog=JSON.parse(fs.readFileSync(path.join(root,'app/community-options/b-prototype/metrics-catalog.json'),'utf8'));
const formula={
  'G-04':'跳出率只统计同日会话。平均访问时长只统计同日已闭合、可见时长可信的协议 2 会话，另列覆盖率。',
  'C-01':'截止时先取每件作品的最新版本，再排除删除记录。用户、平台、官方、归属待确认分别计数，帖子按帖子口径统计。',
  'A-02':'成功率或失败率 = 对应结果数 ÷（成功数 + 失败数）× 100%。取消不计，退款不改变生成结果。6 单成功、3 单失败、另有 1 单取消，成功率为 66.7%。',
  'A-08':'成功已满 168 小时的生成主单中，成功后 168 小时内关联了作品提交的主单占比。关联或提交记录缺失时不可计算。'
};
const file=path.join(baseline,'assets/runtime/community-b-end.js');
let runtime=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const rows=catalog.map(m=>[m.code,m.name,m.formula,m.dedupe,m.time,m.limit]);
if(rows.length!==104||new Set(rows.map(r=>r[0])).size!==46)throw Error('正式目录应有 104 项展示值、46 个编号');
runtime=runtime.replace(/const analyticsAtomicCatalog = \[\[.*?\]\];/,()=> 'const analyticsAtomicCatalog = '+JSON.stringify(rows)+';');
for(const [id,rule] of Object.entries(formula))runtime=runtime.replace(new RegExp('("'+id+'": )"[^"\\n]+"'),(_,prefix)=>prefix+JSON.stringify(rule));
runtime=runtime.replaceAll("['A-02','cancelled','生成取消','单','event'],",'').replaceAll('den=unique(terminal);','den=unique([...success,...failed]);').replaceAll('成功 + 失败 + 取消','成功 + 失败').replaceAll('成功＋失败＋取消','成功＋失败').replaceAll('105 个展示值','104 个展示值').replaceAll('105 项展示值','104 项展示值');
fs.writeFileSync(file,alignAnalyticsBehavior(runtime));
for(const name of fs.readdirSync(baseline).filter(n=>/^analytics-.*\.html$/.test(n))){
  const filename=path.join(baseline,name);let html=fs.readFileSync(filename,'utf8');
  html=html.replace(/<button\b[^>]*data-analytics-metric-open[^>]*>/g,button=>{
    const id=button.match(/\bdata-id="([^"]+)"/)?.[1];
    if(!formula[id])return button;
    return button.replace(/data-formula="[^"]*"/,'data-formula="'+formula[id]+'"').replace(/data-definition="[^"]*"/,'data-definition="'+formula[id]+'"');
  }).replaceAll('成功 + 失败 + 取消','成功 + 失败').replaceAll('成功＋失败＋取消','成功＋失败').replaceAll('105 个展示值','104 个展示值');
  if (!html.includes('href="assets/runtime/analytics-review.css"')) {
    html=html.replace('</head>','<link rel="stylesheet" href="assets/runtime/analytics-review.css"></head>');
  }
  if (name==='analytics-overview.html'&&!html.includes('data-export-analytics-report')) {
    html=html.replace('data-analytics-filter-action="apply">应用筛选</button>', 'data-analytics-filter-action="apply">应用筛选</button><button class="btn" type="button" data-export-analytics-report disabled>导出报告</button>');
    html=html.replace('</head>','<script src="assets/runtime/analytics-report.js" defer></script></head>');
  }
  fs.writeFileSync(filename,html);
}
