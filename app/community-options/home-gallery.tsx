'use client';
/* oxlint-disable next/no-img-element -- Published covers include runtime uploads and use the supplied media dimensions. */
import { useState } from 'react';
import type { BStore } from './b-prototype/store';
import { normalizeContentCategory } from './c-prototype/content-categories';
import { displayedLikes, useLocalPublicLikeVotes } from './c-prototype/content-likes';
import { workSampleId } from './c-prototype/featured';
import { contentMediaSrc } from './c-prototype/content-data';

export function homeWorks(db: BStore) {
  return db.records.filter(record =>
    record.kind === 'work' && record.publicStatus === '公开' && record.public && record.adminWork?.hot
  ).sort((a,b) => (b.firstPublishedAt || '').localeCompare(a.firstPublishedAt || '') || a.id.localeCompare(b.id))
    .map(record => {
      const draft = record.public!;
      const work = record.adminWork!;
      const sample = workSampleId(record.id);
      const state = work.mediaType === '视频' ? '&state=video' : work.mediaType === '文本' ? '&state=text' : '';
      return {
        id: record.id, title: draft.title, author: draft.author, likes: work.metrics?.likes,
        category: normalizeContentCategory(work.category),
        cover: draft.cover ? contentMediaSrc(draft.cover) : '', type: work.mediaType,
        text: work.textBody || draft.summary, ratio: work.coverRatio?.replace(':','/'),
        target: 'work?id=' + encodeURIComponent(record.id) + '&item=' + encodeURIComponent(sample) + state,
      };
    });
}
type GalleryWork = ReturnType<typeof homeWorks>[number];

export function HomeWorkCard({work, compact, unavailable, open}: {
  work: GalleryWork; compact?: boolean; unavailable?: boolean; open: (page: string) => void;
}) {
  const [failed, setFailed] = useState('');
  const liked = useLocalPublicLikeVotes('work',work.target);
  const likes = displayedLikes(work.likes,liked);
  const isText = work.type === '文本';
  const hasCover = work.cover && !unavailable && failed !== work.cover;
  const hasTitlePhrases = /\s[·｜—]\s/u.test(work.title);
  return <button className={(compact ? 'wf-card' : 'hp-work') + ' gallery-work'} type="button" data-home-target={work.target}
    onClick={() => open(work.target)} aria-label={'查看作品：' + work.title}>
    <span className="gallery-media" style={work.ratio ? {aspectRatio:work.ratio} : undefined}>
      {isText ? <span className="gallery-excerpt">{work.text}</span> : hasCover ?
        <img src={work.cover} alt="" onError={() => setFailed(work.cover)} /> : <span className="gallery-missing">封面暂不可用</span>}
      {work.type !== '图片' && <span className="gallery-format">{isText ? '文字' : work.type}</span>}
    </span>
    <span className="gallery-caption">
      <strong className={hasTitlePhrases ? 'gallery-phrase-title' : undefined}>{work.title}</strong>
      <span className="gallery-credit"><span>{work.author}</span>{likes!==undefined&&<span aria-label={likes+' 人喜欢'}><img src="/home-prototype/icons/heart-line.svg" alt="" />{typeof likes==='number'?likes.toLocaleString('zh-CN'):likes}</span>}</span>
    </span>
  </button>;
}
