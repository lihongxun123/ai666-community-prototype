'use client';
import {HomeSkeleton} from './home-skeleton';
import {MobileHeader} from '../community-header';
import {MobileQuickEntries} from './quick-entries';
import {MobileNavigation} from '../mobile-navigation';
/* oxlint-disable next/no-img-element -- Approved local homepage assets. */
import { prototypeStore as sessionStorage } from '../c-prototype/storage';
import { useState, useSyncExternalStore } from 'react';
import {HomeCampaign} from '../home-campaign';
import {HomeWorkCard} from '../home-gallery';
import {HomeCategories,homeCategoryFeed,useHomeBrowsing} from '../home-browsing';
import {useB} from '../b-prototype/store';
import {useHomeTopics} from '../c-prototype/home-topics';
import {mobileContentCategories} from '../c-prototype/content-categories';
import {subscribeSlots,slotSnapshot,readPublishedSlots,homeBanner} from '../c-prototype/slots';
function subscribePrefs(fn: () => void) {
  window.addEventListener('cp-home-change', fn);
  return () => window.removeEventListener('cp-home-change', fn);
}
const readPrefs = () => sessionStorage.getItem('cp-home') || '全部';
import './mobile.css';
import '../home-discovery.css';
const base = '/home-prototype/';

function I({ name }: { name: string }) {
  return (
    <img
      className="mh-icon"
      src={base + 'icons/' + name + '-line.svg'}
      alt=""
    />
  );
}
export default function MobileHome({
  initialState = 'normal',
  navigate,
  contentOnly = false,
}: {
  initialState?: string;
  contentOnly?: boolean;
  navigate?: (p: string) => void;
}) {
  const contentDB=useB();
  const topics=useHomeTopics(contentDB);
  useSyncExternalStore(subscribeSlots,slotSnapshot,()=> '');
  const slots=readPublishedSlots('mobile'),banner=homeBanner(slots);
  const prefs = useSyncExternalStore(
    subscribePrefs,
    readPrefs,
    () => '全部',
  );
  const savedCategory = prefs.split('|')[0];
  const category = mobileContentCategories.includes(savedCategory) ? savedCategory : '全部';
  const setCategory = (category: string) => {
    sessionStorage.setItem('cp-home', category);
    window.dispatchEvent(new Event('cp-home-change'));
  };
  const [state, setState] = useState(initialState);
  const go = (p: string) => {
    if (navigate) navigate(p);
    else {
      const [id, q] = p.split('?');
      window.location.href =
        '/community-options/c-prototype?page=' + id + (q ? '&' + q : '');
    }
  };
  const {available,filtered:feed}=homeCategoryFeed(contentDB,category);
  const {attachRoot,remember,expanded,setExpanded,resetCategory}=useHomeBrowsing(category,setCategory);
  return (
    <div ref={attachRoot} onClickCapture={remember} className={'mh-root'+(contentOnly?' mh-content-only':'')} data-page="home" data-state={state}>
      {!contentOnly&&<MobileHeader home go={go}/>}
      <main>{state==='loading'?<HomeSkeleton/>:<>
        {banner && <HomeCampaign key={banner.image} banner={banner} compact unavailable={state === 'image-error'} open={go}/>}
        <MobileQuickEntries slots={slots} state={state} go={go}/>
        {topics.length>0&&<><div className="mh-topics-heading">
          <h2>精选专题</h2>
          <button onClick={() => go('topics')}>全部<I name="arrow-right-s" /></button>
        </div>
        <div className="mh-topics" data-native-scroll>
          {topics.map(topic => (
            <button key={topic.id} data-home-target={'topic?theme='+encodeURIComponent(topic.id.replace(/^tp-/,''))} onClick={() => go('topic?theme='+encodeURIComponent(topic.id.replace(/^tp-/,'')))}>
              {topic.image&&<img src={topic.image} alt="" />}
              <span className="topic-caption"><strong>{topic.title}</strong><small>{topic.count} 项内容</small></span>
            </button>
          ))}
        </div></>}
        <div className="mh-topics-heading mh-works-heading">
          <h2>爆款作品</h2>
        </div>
        <HomeCategories mobile categories={mobileContentCategories} available={available} value={category} onChange={setCategory}
          expanded={expanded} setExpanded={setExpanded}
          status={state==='loading'||state==='error'?'':category+'，'+(state==='empty'?0:feed.length)+' 件爆款作品'}/>
        {state === 'error' || state === 'empty' || feed.length === 0 ? (
          <div className="mh-empty">
            <p>{state === 'error' ? '作品加载失败' : category === '全部' ? '暂无作品' : '「'+category+'」暂无爆款作品'}</p>
            <button
              onClick={() => {
                setState('normal');
                if (state !== 'error') resetCategory();
              }}
            >
              {state === 'error' ? '重试' : '返回全部'}
            </button>
          </div>
        ) : (
          <>
            <div className="wf-grid gallery-mobile-grid">{feed.map(work => <HomeWorkCard key={work.id} work={work} compact open={go} unavailable={state==='image-error'}/>)}</div>
            {state === 'more-error' ? (
              <div className="mh-empty">
                <p>更多作品加载失败</p>
                <button
                  onClick={() => {
                    setState('normal');
                  }}
                >
                  重试
                </button>
              </div>
            ) : (
              <p className="mh-list-end">没有更多了</p>
            )}
          </>
        )}
      </>}</main>
      {!contentOnly&&<MobileNavigation active="home" go={(target)=>target==='home'?window.scrollTo({top:0,behavior:'smooth'}):go(target)} />}
    </div>
  );
}

