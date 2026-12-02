import type { Content } from '../b-prototype/store';
import { hiddenPublicTarget } from './content-visibility';
import './photo-restoration.css';

export const restorationWorkId = 'work-1';
export const restorationTutorialId = 'tutorial-1';
export const restorationWorkTarget = 'work?id=work-1&item=restore';
export const restorationTutorialTarget = 'tutorial?id=tutorial-1';

export function isRestorationPublished(records: Content[], kind: 'work' | 'tutorial') {
  const id = kind === 'work' ? restorationWorkId : restorationTutorialId;
  const target = kind === 'work' ? restorationWorkTarget : restorationTutorialTarget;
  return records.some((record) => record.id === id && record.kind === kind && record.publicStatus === '公开' && record.public)
    && !hiddenPublicTarget(target);
}

export function RestorationContinuation({
  from,
  available,
  go,
}: {
  from: 'work' | 'tutorial';
  available: boolean;
  go: (target: string) => void;
}) {
  const fromWork = from === 'work';
  const target = fromWork ? restorationTutorialTarget : restorationWorkTarget;
  const fallback = fromWork ? 'tutorials' : 'aigc';
  const title = fromWork ? '配套教程' : '配套作品';
  const action = fromWork ? '看旧照修复步骤' : '回看修复作品';
  const unavailable = fromWork ? '这篇教程暂时无法查看。' : '这件修复作品暂时无法查看。';

  return (
    <section className="restoration-continuation" aria-label={title}>
      <div>
        <h3>{title}</h3>
        {fromWork&&available&&<p>从背景的一道划痕入手，处理完后再对照人物表情和衣物纹理。</p>}
        {!available && <p role="status">{unavailable}</p>}
      </div>
      <button type="button" onClick={() => go(available ? target : fallback)}>
        {available ? action : fromWork ? '浏览其他教程' : '浏览其他作品'}
        <span aria-hidden="true"> →</span>
      </button>
    </section>
  );
}
