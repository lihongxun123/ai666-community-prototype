(function analyticsReport(){
  'use strict';
  const trigger=document.querySelector('[data-export-analytics-report]');
  if(!trigger)return;

  const dialog=document.createElement('dialog');
  dialog.className='analytics-report-dialog';
  dialog.setAttribute('aria-labelledby','analytics-report-title');
  dialog.innerHTML=`
    <header><h2 id="analytics-report-title">运营报告预览</h2><button type="button" class="btn" data-report-close>关闭</button></header>
    <section class="analytics-report-toolbar">
      <fieldset><legend>报告类型</legend>
        <label><input name="report-preview" type="radio" value="main" checked> <span data-report-main-label>运营报告</span></label>
        <label><input name="report-preview" type="radio" value="points"> 积分明细附表</label>
      </fieldset>
      <div class="analytics-report-actions"><button class="btn primary" type="button" data-report-download="main">下载主报告 PNG</button>
      <button class="btn" type="button" data-report-download="bundle">下载完整报告 ZIP（含积分附表）</button>
      <button class="btn primary" type="button" data-report-download="points" hidden>下载积分附表 PNG</button></div>
    </section>
    <p class="analytics-report-note">预览与下载使用同一份已应用结果。更改查询条件后，请重新打开预览。</p>
    <label class="analytics-report-operator-note">运营备注（选填，最多 100 字）<textarea maxlength="100" rows="2"></textarea></label>
    <p aria-live="polite" data-report-status></p>
    <figure class="analytics-report-preview"></figure>
    <details><summary>精确数值和统计口径</summary><div data-report-exact></div></details>`;
  document.body.append(dialog);

  let snapshot=null;
  let generation=0;
  const field=dialog.querySelector('textarea');
  const status=dialog.querySelector('[data-report-status]');
  const graphic=dialog.querySelector('figure');
  const exact=dialog.querySelector('[data-report-exact]');
  const mode=()=>dialog.querySelector('[name="report-preview"]:checked').value;
  const reportName=()=>snapshot.start===snapshot.end?'运营日报':'区间运营报告';
  const reportRange=()=>snapshot.start===snapshot.end?snapshot.start:snapshot.start+' 至 '+snapshot.end;
  const format=n=>new Intl.NumberFormat('zh-CN').format(n);
  const dateText=()=>[
    '统计区间 '+reportRange()+'（北京时间）',
    '前期 '+snapshot.comparison,
    '条件 '+(snapshot.conditions.join('、')||'全部'),
    '共同数据截止 '+snapshot.cutoff+'  ·  计算时间 '+snapshot.computed,
    '口径版本 '+snapshot.definition+'  ·  演示数据'
  ];
  function section(title,rows){
    const titleElement=document.createElement('h3'); titleElement.textContent=title;
    const table=document.createElement('table');table.className='analytics-report-exact';
    const body=table.createTBody();
    for(const values of rows){const row=body.insertRow();for(const value of values){row.insertCell().textContent=value;}}
    exact.append(titleElement,table);
  }
  function renderExact(){
    exact.replaceChildren();
    for(const text of dateText()){const p=document.createElement('p');p.textContent=text;exact.append(p);}
    section('访问质量和用户行为',[...snapshot.quality,...snapshot.outcomes]);
    const p=document.createElement('p');p.textContent=snapshot.duration;exact.append(p);
    if(snapshot.points.length){
      section('积分变化｜类型｜积分｜笔数',snapshot.points.map(item=>[item.direction,item.name,format(item.points),format(item.records)]));
    }else{
      const note=document.createElement('p');note.textContent='此区间没有积分变动记录。';exact.append(note);
    }
  }
  function wrap(ctx,value,max){
    const lines=[];
    let line='';
    for(const char of String(value)){
      if(char==='\n'||(line&&ctx.measureText(line+char).width>max)){
        lines.push(line);line=char==='\n'?'':char;
      }else line+=char;
    }
    if(line)lines.push(line);
    return lines;
  }
  function reportCanvas(pointsOnly){
    const canvas=document.createElement('canvas');
    canvas.width=1200;canvas.height=920;
    const ctx=canvas.getContext('2d');
    const title=pointsOnly?'积分明细附表':reportName();
    const font=(size,bold=false)=>ctx.font=(bold?'700 ':'400 ')+size+'px "Microsoft YaHei","PingFang SC",sans-serif';
    const write=(value,x,y,color='#263a52')=>{ctx.fillStyle=color;ctx.fillText(value,x,y);};
    ctx.fillStyle='#f3f6fb';ctx.fillRect(0,0,1200,920);
    ctx.fillStyle='#11253d';ctx.fillRect(0,0,1200,242);
    ctx.fillStyle='#43b5cf';ctx.fillRect(56,49,48,5);
    font(19,true);write('多元拾光  /  数据总览',56,87,'#c4e8f3');
    font(50,true);write(title,56,155,'#fff');
    font(23);write(reportRange()+'   ·   北京时间',56,202,'#c4e8f3');
    font(17,true);write('演示数据',1050,85,'#c4e8f3');
    font(17);
    dateText().slice(1).forEach((text,i)=>write(text,56,278+i*25,'#415871'));
    if(pointsOnly){
      font(20,true);
      for(const [label,x] of [['方向',72],['业务类型',230],['积分（分）',780],['笔数',1016]])write(label,x,409);
      const entries=snapshot.points.slice().sort((a,b)=>(a.direction==='增加'?0:1)-(b.direction==='增加'?0:1)||b.points-a.points);
      if(!entries.length){font(24);write('此区间没有积分变动记录。',72,464);}
      entries.forEach((item,i)=>{
        const top=426+i*34;
        ctx.fillStyle=i%2?'#f8faff':'#fff';ctx.fillRect(56,top,1088,34);
        font(17);write(item.direction,72,top+24);write(item.name,230,top+24);
        write((item.direction==='增加'?'+':'−')+format(item.points),780,top+24);write(format(item.records),1016,top+24);
      });
    }else{
      font(23,true);write('访问质量',56,413);
      const rows=[...snapshot.quality,...snapshot.outcomes];
      rows.forEach(([key,value],i)=>{
        const col=i%3,row=Math.floor(i/3),x=56+col*370,y=436+row*76;
        ctx.fillStyle='#fff';ctx.fillRect(x,y,348,66);
        font(14);write(key,x+16,y+23,'#53708a');
        font(24,true);write(value,x+16,y+52,'#153e59');
      });
      font(15);wrap(ctx,snapshot.duration,1088).slice(0,2).forEach((text,i)=>write(text,56,757+i*23,'#415871'));
    }
    const note=field.value.trim();
    if(note){
      font(16);
      wrap(ctx,'运营备注  '+note,1088).slice(0,3).forEach((line,i)=>write(line,56,818+i*21));
    }
    return canvas;
  }
  function showPreview(){
    generation++;
    const pointsOnly=mode()==='points';
    for(const action of dialog.querySelectorAll('[data-report-download]'))action.hidden=pointsOnly!==(action.dataset.reportDownload==='points');
    const canvas=reportCanvas(pointsOnly);
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',pointsOnly?'积分明细附表预览':reportName()+'预览');
    graphic.replaceChildren(canvas);
  }
  function toPng(canvas){
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('图片生成失败')),'image/png'));
  }
  function crc32(bytes){
    let crc=0xffffffff;
    for(const byte of bytes){
      crc^=byte;
      for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
    }
    return (crc^0xffffffff)>>>0;
  }
  async function zip(files){
    const encoder=new TextEncoder(),local=[],central=[];
    let offset=0,directorySize=0;
    const set16=(v,p,n)=>v.setUint16(p,n,true);
    const set32=(v,p,n)=>v.setUint32(p,n,true);
    for(const [filename,blob] of files){
      const name=encoder.encode(filename),data=new Uint8Array(await blob.arrayBuffer()),crc=crc32(data);
      const entry=new Uint8Array(30+name.length),v=new DataView(entry.buffer);
      set32(v,0,0x04034b50);set16(v,4,20);set16(v,6,0x800);set16(v,12,0x21);
      set32(v,14,crc);set32(v,18,data.length);set32(v,22,data.length);set16(v,26,name.length);entry.set(name,30);
      const index=new Uint8Array(46+name.length),i=new DataView(index.buffer);
      set32(i,0,0x02014b50);set16(i,4,20);set16(i,6,20);set16(i,8,0x800);set16(i,14,0x21);
      set32(i,16,crc);set32(i,20,data.length);set32(i,24,data.length);set16(i,28,name.length);set32(i,42,offset);index.set(name,46);
      local.push(entry,data);central.push(index);offset+=entry.length+data.length;directorySize+=index.length;
    }
    const tail=new Uint8Array(22),end=new DataView(tail.buffer);
    set32(end,0,0x06054b50);set16(end,8,files.length);set16(end,10,files.length);
    set32(end,12,directorySize);set32(end,16,offset);
    return new Blob([...local,...central,tail],{type:'application/zip'});
  }
  function download(blob,name){
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=name;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),30_000);
  }
  async function downloadReport(button){
    const type=button.dataset.reportDownload,version=generation;
    const mainName=(snapshot.start===snapshot.end?'daily':'period')+'-'+snapshot.start+'_'+snapshot.end;
    snapshot && (button.disabled=true);
    status.textContent='正在生成文件…';
    try{
      const canvas=graphic.querySelector('canvas');
      if(type==='bundle'){
        const [main,points]=await Promise.all([toPng(canvas),toPng(reportCanvas(true))]);
        const archive=await zip([[mainName+'.png',main],['points-'+snapshot.start+'_'+snapshot.end+'.png',points]]);
        if(dialog.open&&generation===version)download(archive,mainName+'.zip');
      }else{
        const blob=await toPng(canvas);
        if(dialog.open&&generation===version)download(blob,type==='points'?'points-'+snapshot.start+'_'+snapshot.end+'.png':mainName+'.png');
      }
      if(dialog.open&&generation===version)status.textContent='文件已生成。';
    }catch{
      if(dialog.open)status.textContent='下载失败，请重试。';
    }finally{
      button.disabled=false;
    }
  }
  trigger.addEventListener('click',()=>{
    if(!window.whiteAnalyticsReport)return;
    snapshot=structuredClone(window.whiteAnalyticsReport);
    dialog.querySelector('[data-report-main-label]').textContent=reportName();
    dialog.querySelector('[name="report-preview"][value="main"]').checked=true;
    field.value='';status.textContent='';
    renderExact();showPreview();dialog.showModal();
  });
  dialog.addEventListener('click',event=>{
    const action=event.target.closest('button');
    if(action?.hasAttribute('data-report-close'))dialog.close();
    if(action?.hasAttribute('data-report-download'))void downloadReport(action);
  });
  dialog.addEventListener('change',event=>{if(event.target.name==='report-preview')showPreview();});
  field.addEventListener('input',showPreview);
  dialog.addEventListener('close',()=>{generation++;trigger.focus();});
})();
