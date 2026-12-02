'use client';
import {recordGrowthAction,finishNewcomerAction} from './newcomer-actions';
import {shareLink} from './share-link';
import {displayedLikes,setContentLiked,useContentLiked,useLocalPublicLikeVotes} from './content-likes';
import {commentTargetId,sameCommentTarget} from './comment-identity';
import {postMetrics} from './content-data';
import {useContentModel} from '../b-prototype/content-model';
import {TransientFeedback} from './transient-feedback';
/* oxlint-disable next/no-img-element -- Shared local prototype icons. */
import {useEffect,useRef,useState} from 'react';
import {prototypeStore as sessionStorage,getFavorites,toggleFavorite} from './storage';
const signedIn = () =>
  typeof window !== 'undefined' && sessionStorage.getItem('cp-auth') === '1';
export const loginFor = (go: (page: string) => void) => {
  if (typeof window !== 'undefined') {
    const q = new URLSearchParams(window.location.search);
    const id = q.get('page') || 'community';
    q.delete('page');
    if (q.get('state') === 'guest') q.delete('state');
    sessionStorage.setItem('cp-return', id + '?' + q.toString());
  }
  go('login');
};


function Icon({name}:{name:string}){return <img className="reading-icon" src={'/home-prototype/icons/'+name+'-line.svg'} alt=""/>}
export function openComments(){window.dispatchEvent(new Event('open-content-comments'))}
export function interactionTarget(){
  if(typeof window==='undefined')return '';
  const q=new URLSearchParams(location.search),page=q.get('page')||'work';
  if(page==='work'&&q.has('owned'))return 'work?owned='+encodeURIComponent(q.get('owned')||'');
  const id=q.get('id');
  const previewItem=page==='work'?({'work-text':'letter','work-video':'sea','work-image':'restore'} as Record<string,string>)[q.get('state')||'']:undefined;
  const item=q.get('item')||previewItem||(page==='app'?'copy':'restore');
  const aliases:Record<string,string>={'app-1':'app?item=copy','work-perfume':'work?item=perfume','work-sea':'work?item=sea','work-1':'work?item=restore','post-1':'post?item=restore','tutorial-1':'tutorial?item=restore','resource-1':'app?item=restore'};
  return id?(aliases[id]||page+'?id='+encodeURIComponent(id)):page+'?item='+encodeURIComponent(item);
}
export function ActionBar({
  kind,
  go,
  guest = false,
  failOnAction = false,
  target, title, onComment, primary, counts,
}: {
  counts?:{likes?:number;favorites?:number;comments?:number};
  primary?:{label:string;onClick:()=>void}; target?:string; title?:string; onComment?:()=>void;
  kind: string;
  go: (page: string) => void;
  guest?: boolean;
  failOnAction?: boolean;
}) {
  const contentTarget=target||interactionTarget();
  const model=useContentModel();
  if(contentTarget.startsWith('post?')){
    const query=new URLSearchParams(contentTarget.split('?')[1]);
    const id=query.get('id')||(query.get('item')==='restore'&&model.records.some(r=>r.id==='post-1')?'post-1':query.get('item'))||kind;
    const metrics=postMetrics(id,model.records);
    counts={...counts,likes:metrics?.likes,favorites:metrics?.favorites};
  }
  const commentTotal=(counts?.comments??(contentTarget.startsWith('post?')?7:2))+model.comments.filter(row=>sameCommentTarget(row.contentId,commentTargetId(contentTarget))&&row.id.startsWith('community-comment-')&&row.state==='公开').length;
  const workTarget=contentTarget.split('?')[0]==='work';
  useEffect(()=>{if(workTarget&&!guest&&signedIn()){finishNewcomerAction('newbie_browse');recordGrowthAction('content.view',contentTarget);}},[workTarget,guest,contentTarget]);
  const liked=useContentLiked(kind,contentTarget);
  const likes=displayedLikes(counts?.likes,useLocalPublicLikeVotes(kind,contentTarget));
  const [saved, setSaved] = useState(() =>
    getFavorites().some((x) => x.target === contentTarget),
  );
  const [shareFeedback,setShareFeedback]=useState('');
  const shareTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>()=>{if(shareTimer.current)clearTimeout(shareTimer.current)},[]);
  const [failNext, setFailNext] = useState(failOnAction);
  const [toast, setToast] = useState(failOnAction ? '操作未完成，请重试' : '');
  const toggle = (name: 'like' | 'save') => {
    if (guest || !signedIn()) {
      loginFor(go);
      return;
    }
    if (failNext) {
      setFailNext(false);
      setToast('操作未完成，请重试');
      return;
    }
    if((name==='like'&&!liked)||(name==='save'&&!saved))finishNewcomerAction('newbie_interact');
    if (name === 'like') {
      if(!liked)recordGrowthAction('interaction.like_or_comment',contentTarget);
      setContentLiked(kind,contentTarget,!liked);
      setToast('');
    } else {
      if(!saved)recordGrowthAction('interaction.favorite',contentTarget);
      setSaved(
        toggleFavorite({
          target: contentTarget,
          title:
            title || document.querySelector('main .reading-title')?.textContent ||
            document.querySelector('main h2')?.textContent ||
            '收藏内容',
          type: ({work:'作品',tutorial:'教程',app:'AI 应用',post:'帖子',resource:'资源'} as Record<string,string>)[contentTarget.split('?')[0]]||'内容',
        }),
      );
      setToast('');
    }
  };
  const share = async () => {
    try {
      await navigator.clipboard.writeText(shareLink(contentTarget));
      if(!guest&&signedIn()){if(workTarget)finishNewcomerAction('newbie_share');recordGrowthAction(workTarget?'work.share':'post.share',contentTarget);}
      setShareFeedback('已复制');
    } catch {
      setShareFeedback('重试复制');
    }
    if(shareTimer.current)clearTimeout(shareTimer.current);
    shareTimer.current=setTimeout(()=>setShareFeedback(''),2000);
  };
  return (
    <div className="reading-actions-wrap">
      <div className={"reading-actions"+(primary?" has-primary":"")}>
        <button type="button" aria-pressed={liked} onClick={() => toggle('like')}>
          <Icon name="heart" />
          {liked ? '已喜欢' : '喜欢'}{likes!==undefined&&<span>{likes}</span>}
        </button>
        {(
          <button type="button" aria-pressed={saved} onClick={() => toggle('save')}>
            <Icon name="bookmark" />
            {saved ? '已收藏' : '收藏'}{counts?.favorites!==undefined&&<span>{counts.favorites+(saved?1:0)}</span>}
          </button>
        )}
        <button
          type="button"
          onClick={() => onComment ? onComment() : openComments()
          }
        >
          <Icon name="chat-3" />
          评论<span>{commentTotal}</span>
        </button>
        <button
          type="button"
          onClick={share}
        >
          <Icon name="share-forward" /><span aria-live="polite">{shareFeedback||'分享'}</span>
        </button>
        {primary&&<button className="reading-action-primary" onClick={primary.onClick}>{primary.label}</button>}
      </div>
      <TransientFeedback message={toast} onClear={()=>setToast('')}/>


    </div>
  );
}

