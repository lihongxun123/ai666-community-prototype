'use client';
/* oxlint-disable next/no-img-element -- Campaigns display the exact image configured for the active slot. */
import { useState } from 'react';
import { type homeBanner, summerPrint } from './c-prototype/slots';
import './home-campaign.css';

type Campaign = NonNullable<ReturnType<typeof homeBanner>>;
const desktopSummerPrint = '/home-prototype/summer-print-panorama.webp';

export function HomeCampaign({banner, compact, unavailable, open}: {
  banner: Campaign;
  compact?: boolean;
  unavailable?: boolean;
  open: (page: string) => void;
}) {
  const [failedSource, setFailedSource] = useState('');
  const illustrated = banner.image === summerPrint;
  const image = banner.defaultSummerPrint && !compact && failedSource !== desktopSummerPrint ? desktopSummerPrint : banner.image;
  const failed = unavailable || failedSource === banner.image;
  const caption = banner.page.startsWith('activity?') ? '查看活动'
    : banner.page.startsWith('topic?') ? '浏览专题' : '查看详情';
  return <button type="button" className={(compact ? 'mh-banner' : 'hp-banner') + ' home-campaign' + (illustrated ? ' campaign-print' : '') + (failed ? ' campaign-fallback' : '')}
    aria-label={banner.title} onClick={() => open(banner.page)}>
    {!failed && <img className="campaign-image" src={image} alt="" fetchPriority="high" onError={() => setFailedSource(image)} />}
    {(illustrated || failed) && <span className="campaign-copy">
      {banner.context && <small>{banner.context}</small>}
      <strong>{compact && illustrated && banner.title === '一起画个夏天'
        ? <>一起<span className="campaign-title-line">画个夏天</span></> : banner.title}</strong>
      <span className="campaign-action">{caption}<span aria-hidden="true">↗</span></span>
    </span>}
  </button>;
}
