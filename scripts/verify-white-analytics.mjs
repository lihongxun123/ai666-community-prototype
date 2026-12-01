await (async function verify() {
  const assert=(await import('node:assert/strict')).default;
  const {readFile}=await import('node:fs/promises');
  const {createRequire}=await import('node:module');
  const require=createRequire(import.meta.url);
  const {chromium}=require(process.env.WHITE_QA_PLAYWRIGHT||'playwright');
  const base=process.env.WHITE_QA_ORIGIN||'http://127.0.0.1:3180';
  const browser=await chromium.launch({headless:true,...process.env.WHITE_QA_BROWSER&&{channel:process.env.WHITE_QA_BROWSER}});
  const errors=[];
  try{
    const context=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:950}});
    const tab=await context.newPage();
    tab.on('pageerror',err=>errors.push(err.message));
    async function go(page,params=''){
      await tab.goto(base+'/community-options/b-prototype?page='+page+params);
      const frame=tab.frameLocator('iframe[title="数据分析"]');
      await frame.locator('.view.is-active[data-analytics-page]').waitFor();
      return frame;
    }
    const text=async locator=>(await locator.innerText()).replace(/\s+/g,' ').trim();
    const result={};
    let frame=await go('analytics-creation');
    for(const metric of ['successRate','failureRate']){
      await frame.locator('[data-domain-metric]').selectOption(metric);
      const table=frame.locator('[data-domain-table]');
      assert.match(await text(table.locator('thead')),/成功及失败主单/);
      const row=table.locator('tbody tr').first();
      const denominator=Number(await text(row.locator('td').nth(3)));
      await row.locator('[data-domain-detail]').click();
      const drawer=frame.locator('[data-domain-detail-panel]');
      assert.match(await text(drawer),new RegExp('分母 '+denominator));
      assert.match(await text(drawer.locator('[data-creation-record-count]')),new RegExp('^'+denominator+' 条'));
      while(true){
        assert.doesNotMatch(await text(drawer.locator('[data-creation-records]')),/取消|处理中/);
        const next=drawer.locator('[data-creation-next]');
        if(await next.isDisabled())break;
        await next.click();
      }
      result[metric]={denominator,records:denominator};
      await drawer.locator('[data-domain-close]').click();
    }

    const before=new Date();before.setDate(before.getDate()-30);
    const after=new Date();after.setDate(after.getDate()-14);
    const range='&f_range=custom&f_start='+before.toISOString().slice(0,10)+'&f_end='+after.toISOString().slice(0,10);
    frame=await go('analytics-creation',range);
    await frame.locator('[data-domain-metric]').selectOption('generationSubmit');
    assert.match(await text(frame.locator('[data-domain-boundary]')),/窗内提交主单.*成熟成功主单/);
    await frame.locator('[data-submission-coverage] select').selectOption('partial');
    assert.match(await text(frame.locator('[data-domain-boundary]')),/关联或提交记录未覆盖，暂不可计算/);
    assert.match(await text(frame.locator('[data-domain-table] tbody')),/暂不可计算/);
    await frame.locator('[data-submission-coverage] select').selectOption('complete');
    assert.match(await text(frame.locator('[data-domain-boundary]')),/窗内提交主单.*成熟成功主单/);
    result.submissionCoverage='完整与缺失场景均可切换';

    frame=await go('analytics-content');
    await frame.locator('[data-domain-metric]').selectOption('stock');
    const stock=frame.locator('[data-stock-breakdown]');
    assert.match(await text(stock),/平台.+官方.+归属待确认.+已封禁.+其他未删除/);
    const totals=await stock.evaluate(element=>{
      const total=Number(element.querySelector('h3').textContent.match(/[\d,]+/)[0].replaceAll(',',''));
      const sections=[...element.querySelectorAll('dl')].map(list=>[...list.querySelectorAll('dd')].reduce((sum,item)=>sum+Number(item.textContent.match(/[\d,]+/)[0].replaceAll(',','')),0));
      return {total,sections};
    });
    assert.deepEqual(totals.sections,[totals.total,totals.total]);
    result.stock=totals;

    frame=await go('analytics-growth');
    await frame.locator('[data-testid="growth-tab-session"]').click();
    await frame.locator('select[data-growth-metric]').selectOption('duration');
    const note=frame.locator('[data-growth-cohort-note]');
    const coverage=await text(note);
    assert.match(coverage,/有效样本覆盖率.+跨日.+旧协议.+未闭合.+可见时长无效或缺失/);
    const numbers=coverage.match(/([\d.]+)%（有效 ([\d,]+) \/ 同日 ([\d,]+) 会话）/);
    assert.ok(numbers);
    assert.equal(numbers[1],(100*Number(numbers[2].replaceAll(',',''))/Number(numbers[3].replaceAll(',',''))).toFixed(1));
    await frame.locator('select[data-growth-metric]').selectOption('bounce');
    assert.match(await text(note),/跳出.+同日会话.+排除跨日/);
    result.coverage=coverage;

    frame=await go('analytics-overview');
    const exportButton=frame.locator('[data-export-analytics-report]');
    await exportButton.click();
    const dialog=frame.locator('dialog.analytics-report-dialog');
    assert.equal(await text(dialog.locator('[data-report-main-label]')),'区间运营报告');
    const applied=await text(dialog.locator('[data-report-exact] p').first());
    const readPreview=()=>dialog.locator('canvas').evaluate(element=>element.toDataURL().split(',')[1]);
    await dialog.locator('textarea').fill('测试备注');
    const pngPreview=Buffer.from(await readPreview(),'base64');
    // Emulate an applied refresh arriving while the preview is already open.
    await frame.locator('[data-analytics-overview-range="yesterday"]').evaluate(button=>button.click());
    await frame.locator('[data-analytics-filter-action="apply"]').evaluate(button=>button.click());
    assert.equal(await text(dialog.locator('[data-report-exact] p').first()),applied);
    assert.deepEqual(Buffer.from(await readPreview(),'base64'),pngPreview);
    async function fileData(button){
      const receipt=tab.waitForEvent('download');
      await dialog.locator('[data-report-download="'+button+'"]').click();
      const download=await receipt;
      return {name:download.suggestedFilename(),bytes:await readFile(await download.path())};
    }
    const main=await fileData('main');
    assert.equal(main.bytes.readUInt32BE(),0x89504e47);
    assert.deepEqual(main.bytes,pngPreview);
    const bundle=await fileData('bundle');
    const names=[];
    for(let offset=0;bundle.bytes.readUInt32LE(offset)===0x04034b50;){
      const size=bundle.bytes.readUInt32LE(offset+18),nameLen=bundle.bytes.readUInt16LE(offset+26);
      names.push(bundle.bytes.toString('utf8',offset+30,offset+30+nameLen));
      assert.equal(bundle.bytes.readUInt32BE(offset+30+nameLen),0x89504e47);
      offset+=30+nameLen+size;
    }
    assert.equal(names.length,2);
    assert.match(names[0],/^period-.+\.png$/);
    assert.match(names[1],/^points-.+\.png$/);
    await dialog.getByRole('radio',{name:'积分明细附表'}).check();
    const appendix=await fileData('points');
    assert.deepEqual(appendix.bytes,Buffer.from(await readPreview(),'base64'));
    await dialog.getByRole('button',{name:'关闭',exact:true}).click();
    await exportButton.click();
    assert.equal(await text(dialog.locator('[data-report-main-label]')),'运营日报');
    const daily=await fileData('main');
    assert.match(daily.name,/^daily-/);
    result.downloads={main:main.name,archive:bundle.name,entries:names,appendix:appendix.name,daily:daily.name,frozen:true};
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({base,result},null,2));
  }finally{
    await browser.close();
  }
})();
