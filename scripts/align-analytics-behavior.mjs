export function alignAnalyticsBehavior(input) {
  if (input.includes('function durationCoverageText(')) return alignAnalyticsReview(input);
  let code=input;
  const replace=(from,to)=>{
    if(!code.includes(from))throw new Error('统计源已变更，需检查：'+from.slice(0,112));
    code=code.replace(from,to);
  };
  const insert=(before,text)=>replace(before,text+'\n'+before);

  // Use the same population in aggregation and its detail drawer.
  code=code.replace("const terminal=n%7===0?'failed':'success';","const terminal=n%13===0?'cancelled':n%7===0?'failed':'success';");
  insert("      if(['processing','backlog'].includes(key))records=", "      if(['successRate','failureRate'].includes(key))records=records.filter(r=>r.end<=cutoff&&['success','failed'].includes(r.terminal));");
  replace("state.kind==='creation'?['命中主单','终态主单']", "['successRate','failureRate'].includes(state.metric)?[state.metric==='successRate'?'成功主单':'失败主单','成功及失败主单']:state.kind==='creation'?['命中主单','终态主单']");

  replace("          const sessions = count(source[5]);", `          const sessions = count(source[5]);
          const crossDay = Math.floor(sessions * 0.08);
          const sameDay = sessions - crossDay;
          const legacyDuration = Math.floor(sameDay * 0.07);
          const openDuration = Math.floor(sameDay * 0.05);
          const invalidDuration = Math.floor(sameDay * (placement ? 0.19 : 0.13));
          const validDuration = sameDay - legacyDuration - openDuration - invalidDuration;`);
  replace("bounces: Math.round(sessions *", "crossDay, sameDay, legacyDuration, openDuration, invalidDuration, validDuration,\n            bounces: Math.round(sameDay *");
  replace("durationTotal: sessions *", "durationTotal: validDuration *");
  replace("bounces: 0, durationTotal: 0", "bounces: 0, durationTotal: 0, crossDay:0, sameDay:0, legacyDuration:0, openDuration:0, invalidDuration:0, validDuration:0");
  replace("result.bounce = result.sessions >= 5 ? result.bounces / result.sessions * 100 : null;", "result.bounce = result.sameDay >= 5 ? result.bounces / result.sameDay * 100 : null;");
  replace("result.duration = result.sessions ? result.durationTotal / result.sessions : null;", "result.duration = result.validDuration ? result.durationTotal / result.validDuration : null;");
  insert("    function growthValue(", `    function durationCoverageText(sample) {
      const coverage=sample.sameDay?growthValue(sample.validDuration/sample.sameDay*100,'activation'):'—';
      return '有效样本覆盖率 '+coverage+'（有效 '+growthValue(sample.validDuration)+' / 同日 '+growthValue(sample.sameDay)+' 会话）；跨日 '+growthValue(sample.crossDay)+'，旧协议 '+growthValue(sample.legacyDuration)+'，未闭合 '+growthValue(sample.openDuration)+'，可见时长无效或缺失 '+growthValue(sample.invalidDuration)+'。';
    }`);
  insert("      note.hidden = !note.textContent;", `      if (['duration','bounce'].includes(state.metric)) {
        const previous=growthAggregate(previousRows);
        note.textContent=(state.metric==='bounce'?'跳出 '+growthValue(total.bounces)+' / 同日会话 '+growthValue(total.sameDay)+'，排除跨日 '+growthValue(total.crossDay)+'。':durationCoverageText(total))+(ranges.compare?' 前期 '+(state.metric==='duration'?durationCoverageText(previous):'同日会话 '+growthValue(previous.sameDay)+'，排除跨日 '+growthValue(previous.crossDay)+'。'):'');
      }`);
  insert("      const metricId=selectedAnalyticsOverviewMetric(view),key=overviewMetricKeys[metricId]", `      let durationNote=view.querySelector('[data-overview-duration-samples]');
      if(!durationNote){durationNote=document.createElement('p');durationNote.className='muted small';durationNote.dataset.overviewDurationSamples='true';view.querySelector('[data-analytics-overview-quality]').after(durationNote);}
      durationNote.textContent=durationCoverageText(traffic);`);

  // Identify objects before picking the latest version, then remove deleted work.
  replace("author:n%11===0?'official':'user',type:", "author:n%23===0?'unknown':n%17===0?'platform':n%11===0?'official':'user',type:");
  insert("      if(row.published&&row.at+172800000<=cutoff)return", "      if(row.type==='work'&&row.n%23===3&&row.at+10*86400000<=cutoff)return 'deleted';\n      if(row.type==='work'&&row.n%19===0&&row.at+4*86400000<=cutoff)return 'banned';");
  replace("map(r=>[r.work,r])).values()]:domainFacts;", "map(r=>[r.type+'/'+r.work,r])).values()].filter(r=>domainContentState(r,cutoff)!=='deleted'):domainFacts;");
  replace("if(state.kind==='content')selected=[...new Map(selected.map(row=>[row.work,row])).values()];", "if(state.kind==='content')selected=[...new Map(selected.map(row=>[row.type+'/'+row.work,row])).values()];");
  replace("num=unique(selected, key.endsWith", "num=key==='stock'||key==='structure'?new Set(selected.map(row=>row.type+'/'+row.work)).size:unique(selected, key.endsWith");
  replace("r.at+172800000<=cutoff&&!isOffline(r)", "r.at+172800000<=cutoff&&domainContentState(r,cutoff)==='published'");
  replace("r.at+172800000<=cutoff&&!(r.n%9===0&&r.at+30*86400000<=cutoff)", "r.at+172800000<=cutoff&&domainContentState(r,cutoff)==='published'");
  replace("['offline','已下架']];grid.querySelector", "['offline','已下架'],['banned','已封禁']];grid.querySelector");
  replace("grid.querySelector('[data-analytics-filter-control=\"author\"]').value='user';",
    `grid.querySelector('[data-analytics-filter-control="author"]').innerHTML=[['all','全部归属'],['user','用户'],['platform','平台'],['official','官方'],['unknown','归属待确认']].map(([v,l])=>\`<option value="\${v}">\${l}</option>\`).join('');`);
  insert("      const legend=view.querySelector('[data-domain-legend]').parentElement;", `      let stock=view.querySelector('[data-stock-breakdown]');
      if(state.kind==='content'&&!stock){stock=document.createElement('section');stock.dataset.stockBreakdown='true';stock.className='analytics-extra';table.closest('.table-wrap').before(stock);}
      if(stock){
        stock.hidden=state.metric!=='stock';
        if(!stock.hidden){
          const items=domainSelectedRows(state,state.start,state.end);
          const authors=[['user','用户'],['platform','平台'],['official','官方'],['unknown','归属待确认']];
          const statuses=[['published','已发布'],['offline','已下架'],['banned','已封禁'],['other','其他未删除']];
          const count=(key,value)=>items.filter(row=>value==='other'?!['published','offline','banned'].includes(row[key]):row[key]===value).length;
          const counts=(key,labels)=>labels.map(([value,label])=>\`<dt>\${label}</dt><dd>\${growthValue(count(key,value))} 件</dd>\`).join('');
          const unknown=count('author','unknown');
          stock.innerHTML=\`<h3>期末库存 · \${growthValue(items.length)} 件</h3><p>按作品与帖子分别识别内容对象。作品先取期末最新版本，再排除已删除作品。</p><div class="analytics-stock-grid"><section><h4>内容归属</h4><dl>\${counts("author",authors)}</dl></section><section><h4>内容状态</h4><dl>\${counts("state",statuses)}</dl></section></div>\${unknown?'<p>合计含归属待确认内容，完整普通用户存量暂不可计算。</p>':''}\`;
        }
      }`);

  replace("terminal,n,points:", "terminal,n,submissionAt:n%5<3&&n%9!==0?at+86400000:null,points:");
  replace("let selected=rows,num=0,den=null,immature=0;", "let selected=rows,num=0,den=null,immature=0,reason='';");
  replace("r.type==='work'&&r.submitted&&r.at+86400000>r.end&&r.at+86400000<=r.end+days*86400000", "withinSubmissionWindow(r)");
  insert("      }\n      else if(key==='missingRate')", `        if(key==='generationSubmit'&&state.submissionCoverage==='partial'&&mature.length)reason='部分主单的作品关联或提交记录未覆盖，暂不可计算。';`);
  replace("return {value:den!==null?", "return {value:reason?null:den!==null?");
  replace("num,den,immature,count:rows.length};", "num:reason?null:num,den,immature,count:rows.length,reason};");
  replace("view.querySelector('[data-domain-boundary]').textContent=current.den!==null?", "view.querySelector('[data-domain-boundary]').textContent=current.reason||(current.den!==null?");
  replace(":metric[4]==='snapshot'?'区间总值取末日快照，不累计每日存量。':'';", ":metric[4]==='snapshot'?'区间总值取末日快照，不累计每日存量。':'');");
  insert("    function domainFormat(", `    function withinSubmissionWindow(row) {
      return row.submissionAt!==null&&row.submissionAt>=row.end&&row.submissionAt<=row.end+168*3600000;
    }`);
  replace("r.type==='work'&&r.submitted&&r.at+86400000>r.end&&r.at+86400000<=r.end+7*86400000", "withinSubmissionWindow(r)");
  insert("        const chart=workspace.querySelector('[data-domain-chart]');", `        if(kind==='creation'){
          const field=document.createElement('label');
          field.className='field';field.dataset.submissionCoverage='true';field.hidden=true;
          field.innerHTML='<span>演示数据覆盖</span><select class="select"><option value="complete">关联与提交记录完整</option><option value="partial">部分关联或提交记录缺失</option></select>';
          workspace.querySelector('.domain-toolbar').appendChild(field);
          field.querySelector('select').addEventListener('change',event=>{state.submissionCoverage=event.target.value;domainRender(state);});
        }`);
  insert("      const ratio=current.den!==null||Boolean(current.reason);", `      const coverage=view.querySelector('[data-submission-coverage]');
      if(coverage)coverage.hidden=state.metric!=='generationSubmit';`);

  insert("      const metricId=selectedAnalyticsOverviewMetric(view),key=overviewMetricKeys[metricId]", `      const reportFacts=domainFacts.filter(row=>row.author==='user'&&row.end>=+start&&row.end<+end+86400000&&(!filters.get('channel')||filters.get('channel')==='all'||row.channel===filters.get('channel')));
      const pointSources={activity:'活动',task:'任务','sign-in':'签到',invite:'邀请',manual:'人工调整',model:'模型生成',store:'商城兑换'};
      const points=new Map();
      for(const row of reportFacts){
        const labels=[row['reward-state']==='issued'?['增加',pointSources[row['points-source']]]:null,row.terminal==='failed'?['增加','失败返还']:null,row['reward-state']==='reversed'?['扣减','奖励冲正']:null,row.completed&&['model','store'].includes(row['points-source'])?['扣减',pointSources[row['points-source']]]:null];
        for(const label of labels.filter(Boolean)){
          const id=label.join('/');
          const entry=points.get(id)||{direction:label[0],name:label[1],points:0,records:0};
          entry.points+=row.points;entry.records++;points.set(id,entry);
        }
      }
      window.whiteAnalyticsReport={
        start:formatAnalyticsDate(start),end:formatAnalyticsDate(end),
        comparison:compare?formatAnalyticsDate(previousStart)+' 至 '+formatAnalyticsDate(previousEnd):'不比较',
        conditions:[...filters].filter(([key,value])=>!['range','range-label','start','end','compare'].includes(key)&&value!=='all').map(([key,value])=>(growthDimensionLabels[key]||key)+' '+growthLabel(key,value)),
        cutoff:formatAnalyticsDate(shiftAnalyticsDate(parseAnalyticsDate(formatAnalyticsDate(new Date())),-1))+' 23:59',
        computed:new Date().toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}),definition:'metrics-v0.2',
        quality:[['PV',growthValue(traffic.pv)],['UV',growthValue(traffic.uv)],['独立 IP',growthValue(traffic.ip)],['会话数',growthValue(traffic.sessions)],['跳出率',growthValue(traffic.bounce,'bounce')],['平均访问时长',growthValue(traffic.duration,'duration')]],
        outcomes:[['新增注册',growthValue(cohort.registered)],['首次生成',growthValue(cohort.generated)],['首次提交',growthValue(cohort.submitted)],['完整观察 168 小时',growthValue(cohort.mature)+' 人']],
        duration:durationCoverageText(traffic),points:[...points.values()]
      };
      view.querySelector('[data-export-analytics-report]')?.removeAttribute('disabled');`);
  return alignAnalyticsReview(code);
}

function alignAnalyticsReview(input) {
  if(input.includes('function renderWhiteAnalyticsSummary('))return input;
  let code=input;
  const replace=(from,to)=>{
    if(!code.includes(from))throw new Error('统计视觉源已变更：'+from.slice(0,112));
    code=code.replace(from,to);
  };
  replace("    function creationAnalysisPresentation(state,current,previous,compare,diff) {", `    function renderWhiteAnalyticsSummary(state) {
      const target=state.view.querySelector('[data-white-analytics-summary]');
      if(!target)return;
      const measure=key=>{
        const metric=state.spec.metrics.find(row=>row[1]===key);
        return metric?domainFormat(domainMeasure(state,state.start,state.end,metric),metric):'—';
      };
      const item=(label,value)=>'<span><b>'+escapeHtml(label)+'</b> '+escapeHtml(value)+'</span>';
      if(state.kind==='creation'){
        target.innerHTML=item('成功主单',measure('success'))+item('失败主单',measure('failure'))+item('成功率',measure('successRate'))+'<a class="btn link" href="generation-records.html">查看生成记录</a>';
      }else if(state.kind==='content'){
        target.innerHTML=item('作品提交',measure('submitted'))+item('正式发布',measure('published'))+'<small>提交与首次正式发布分别计数</small>';
      }else if(state.kind==='activity'){
        target.innerHTML=item('活动参与用户',measure('participants'))+item('任务完成用户',measure('taskUsers'))+item('积分到账用户',measure('pointsUsers'))+'<small>同一日期范围内分别去重</small>';
      }else{
        const samples=state.metric==='reviewBacklog'?state.buckets.filter(row=>row.current.value!==null):[];
        const peak=samples.reduce((best,row)=>!best||row.current.value>best.current.value?row:best,null);
        target.innerHTML=(peak?item('最高积压',peak.current.value+' 轮 · '+formatAnalyticsDate(peak.end)):'')+'<a class="btn link" href="review-workbench.html">打开审核工作台</a>';
      }
    }
    function creationAnalysisPresentation(state,current,previous,compare,diff) {`);
  replace("      state.buckets=buckets;","      state.buckets=buckets;\n      renderWhiteAnalyticsSummary(state);");
  replace("        chart.insertAdjacentHTML('beforebegin','<div class=\"muted small\"><span style=\"color:#1677ff\">本期</span> / <span data-domain-legend>前一等长周期</span></div>');",
    "        chart.insertAdjacentHTML('beforebegin','<div class=\"white-analytics-summary\" data-white-analytics-summary></div><div class=\"white-chart-legend\"><span class=\"growth-legend-current\">本期</span><span class=\"growth-legend-previous\" data-domain-legend>前一等长周期</span></div>');");
  replace("if(compare)draw('previous','#bfbfbf');draw('current','#1677ff');",
    `if(compare)draw('previous','#596b83');draw('current','#0b59bd');
      if(state.kind==='quality'&&state.metric==='reviewBacklog'){
        const peak=buckets.reduce((best,row,index)=>row.current.value!==null&&(best===-1||row.current.value>buckets[best].current.value)?index:best,-1);
        if(peak>=0){
          const x=42+peak*(width-60)/Math.max(1,buckets.length-1),y=170-buckets[peak].current.value/max*150;
          ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.strokeStyle='#9d4c0c';ctx.lineWidth=2;ctx.stroke();
        }
      }`);
  replace("ctx.font='11px Arial';ctx.fillStyle='#8c8c8c';ctx.strokeStyle='#f0f0f0';","ctx.font='12px Arial';ctx.fillStyle='#526176';ctx.strokeStyle='#e8edf2';");
  replace("ctx.fillStyle='#8c8c8c';buckets.forEach","ctx.fillStyle='#526176';buckets.forEach");
  replace("if (ranges.compare) draw('previous', '#9aa9bc', true);\n      draw('current', '#1677ff', false);",
    "if (ranges.compare) draw('previous', '#596b83', true);\n      draw('current', '#0b59bd', false);");
  replace("[0, .5, 1].forEach((fraction) => { const yy = y(max * fraction);","[0, .25, .5, .75, 1].forEach((fraction) => { const yy = y(max * fraction);");
  replace('满 7 天 ${growthValue(current.mature)} 人 · 未满','满 7 天 ${growthValue(current.mature)} / 本期注册 ${growthValue(current.registered)} 人 · 未满');
  replace('<span class="growth-legend-current">${formatAnalyticsDate(start)} 至 ${formatAnalyticsDate(end)}</span>${compare ? `<span class="growth-legend-previous">${formatAnalyticsDate(previousStart)}',
    '<span class="growth-legend-current">本期 ${formatAnalyticsDate(start)} 至 ${formatAnalyticsDate(end)}</span>${compare ? `<span class="growth-legend-previous">前期 ${formatAnalyticsDate(previousStart)}');
  replace("      view.querySelector('.analytics-overview-journey-panel .panel-title').textContent = '注册与首次创作';",
    `      const journeyPanel=view.querySelector('.analytics-overview-journey-panel');
      const trendPanel=view.querySelector('.analytics-overview-trend-panel');
      if(trendPanel&&journeyPanel.previousElementSibling!==trendPanel)journeyPanel.before(trendPanel);
      journeyPanel.querySelector('.panel-title').textContent = '注册与首次创作';`);
  return code;
}
