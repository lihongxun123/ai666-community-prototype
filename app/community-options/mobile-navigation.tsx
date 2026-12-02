/* oxlint-disable next/no-img-element -- Shared local navigation icons. */
import './mobile-navigation.css';
import {CreationEntry} from './c-prototype/creation-entry';
export function MobileNavigation({active,go}:{active:string;go:(page:string)=>void}){
 return <nav className="mobile-navigation" aria-label="底部导航">{[['首页','home','home'],['社区','chat-3','community'],['AI创作','add','create'],['活动','gift','activities'],['我的','user','mine']].map(([title,icon,id])=>id==='create'?<CreationEntry key={id} go={go} className="mobile-navigation-create" current={active===id}><span><img src={'/home-prototype/icons/'+icon+'-line.svg'} alt=""/></span>{title}</CreationEntry>:<button key={id} aria-current={active===id?'page':undefined} onClick={()=>go(id)}><span><img src={'/home-prototype/icons/'+icon+'-line.svg'} alt="" /></span>{title}</button>)}</nav>;
}
