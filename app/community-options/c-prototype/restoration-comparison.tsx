'use client';

/* oxlint-disable next/no-img-element -- Both views are crops of the bundled comparison. */
import {useState, type ReactNode} from 'react';
import './restoration-comparison.css';

const views = [
  {id:'full', label:'全图', note:'左侧为原图，右侧为修复与上色后的示例。'},
  {id:'background', label:'背景划痕', note:'对照头发外侧的背景，检查细划痕及边缘过渡。', x:.26, y:.26},
  {id:'expression', label:'面部表情', note:'对照眼睛与嘴角，检查表情和五官轮廓。', x:.52, y:.48},
  {id:'fabric', label:'衣领纹理', note:'对照衣领边缘与布料颗粒，检查有没有过度磨平。', x:.51, y:.82},
] as const;

const zoom=2.8;

export function RestorationComparison({source, children}: {source:string; children:ReactNode}) {
  const [selected,setSelected]=useState<(typeof views)[number]['id']>('full');
  const active=views.find(view=>view.id===selected)??views[0];
  const closeUp=active.id==='full'?null:active;

  return <figure className="restoration-comparison" aria-label="照片修复对照">
    <div className="restoration-comparison-full" hidden={Boolean(closeUp)}>
      {children}
      <span className="restoration-comparison-label" aria-hidden="true">原图</span>
      <span className="restoration-comparison-label after" aria-hidden="true">修复后</span>
    </div>
    {closeUp&&<div className="restoration-comparison-detail" aria-label={closeUp.label+'的同尺度对照'}>
      {['原图','修复后'].map((label,index)=><div className="restoration-comparison-crop" key={label}>
        <img src={source} alt={label+' · '+closeUp.label} style={{
          width:`${200*zoom}%`,
          left:`${50-(index+closeUp.x)*100*zoom}%`,
          top:`${50-closeUp.y*100*zoom}%`,
        }}/>
        <span className="restoration-comparison-label" aria-hidden="true">{label}</span>
      </div>)}
    </div>}
    <figcaption>
      <div className="restoration-comparison-options" role="group" aria-label="对照区域">
        {views.map(view=><button key={view.id} type="button" aria-pressed={selected===view.id} onClick={()=>setSelected(view.id)}>{view.label}</button>)}
      </div>
      <p aria-live="polite">{active.note}</p>
    </figcaption>
  </figure>;
}
