import {AppHandoff} from './app-handoff-view';
import {ResultHandoff} from './result-handoff-view';
import data from './iterations.json';
export const iterations = [
  { id: 1, title: '社区页面', status: '用户端与运营后台' },
  { id: 2, title: 'AI 应用与 MakeNow', status: '第二期专题评审' },
];
export const features=data.features;
export function pageIterations(section:string,page:string){return [...new Set(features.filter(f=>f.section===section&&f.page===page).map(f=>f.iteration))];}
export function iterationScope(iteration:number,section:string,page:string){return features.filter(f=>f.iteration===iteration&&f.section===section&&f.page===page);}
export function IterationScope({iteration,section,page}:{iteration:number;section:string;page:string}) {
  const rows = iterationScope(iteration,section,page);
  if (section === 'cross') {
    return <section className="rv-iteration-scope"><strong>历史跨产品方案</strong><p>可回查早期设计。第二期评审请打开「AI 应用与 MakeNow」。</p></section>;
  }
  if (!rows.length) return null;
  return <section className="rv-iteration-scope" aria-label="交付范围">
    <strong>交付范围</strong>
    {rows.map(row => <p key={row.id}>{row.scope}</p>)}
  </section>;
}
export function DeepIntegration({chain,mode}:{chain:string;mode:string}){return chain==='makenow-result'?<ResultHandoff mode={mode}/>:<AppHandoff mode={mode}/>;}
