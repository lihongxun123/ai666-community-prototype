'use client';
/* eslint-disable next/no-img-element -- Local SVG icons match the prototype asset set. */

import { useEffect, useEffectEvent, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { prototypeStore as sessionStorage, currentTarget } from './storage';
import { currentCreationMenu, openCreationMenu, subscribeCreationMenu } from './creation-menu-history';
import './creation-entry.css';

type CreationEntryProps = {
  go: (page: string) => void;
  label?: string;
  className?: string;
  current?: boolean;
  children?: ReactNode;
  controlledOpen?: boolean;
  onClose?: () => void;
  onSelect?: (target: 'create' | 'publish', task?: string) => void;
  owner?: string;
};

/** Shared home/personal entry: choose a creation or publishing path before navigation. */
export function CreationEntry({ go, label = '开始创作', className = '', current, children, controlledOpen, onClose, onSelect, owner = label }: CreationEntryProps) {
  const fromHistory = useSyncExternalStore(subscribeCreationMenu, () => currentCreationMenu()?.owner === owner, () => false);
  const open = Boolean(controlledOpen || fromHistory);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);
  const desktop = typeof window !== 'undefined' && new URLSearchParams(location.search).get('device') === 'pc';

  function dismiss(next?: () => void) {
    if (closing.current) return;
    closing.current = true;
    const entry = currentCreationMenu();
    if (entry?.owner === owner) {
      // Run a selected destination only after removing the menu from the active history stack.
      if (next) window.addEventListener('popstate', () => {
        if (window.location.href === entry.source && !currentCreationMenu()) next();
      }, { once: true });
      window.history.back();
    } else if (next) next();
    else onClose?.();
  }

  const onOutsideClick = useEffectEvent((event: MouseEvent) => {
    if (!panel.current || event.target !== panel.current) return;
    const rect = panel.current.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
  });

  useEffect(() => {
    if (!open) return;
    const dialog = panel.current;
    if (!dialog) return;
    const triggerId = currentCreationMenu()?.triggerId;
    const opener = trigger.current || (triggerId ? document.getElementById(triggerId) : null)
      || (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    closing.current = false;
    dialog.showModal();
    dialog.addEventListener('click', onOutsideClick);
    return () => {
      dialog.removeEventListener('click', onOutsideClick);
      dialog.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open]);

  const select = (target: 'create' | 'publish' | 'flash') => {
    const task = currentCreationMenu()?.task;
    const navigate = () => {
      if (onSelect && target !== 'flash') { onSelect(target, task); return; }
      ['cp-activity', 'cp-activity-code', 'cp-activity-name', 'cp-activity-task'].forEach(key => sessionStorage.removeItem(key));
      if (target !== 'create') {
        sessionStorage.setItem('cp-post-kind', target === 'flash' ? 'post' : 'work');
        sessionStorage.removeItem('cp-circle');
        sessionStorage.removeItem('cp-source');
        sessionStorage.removeItem('cp-result');
      }
      const page = target === 'create' ? 'create' : (target === 'flash' ? 'post-publish' : 'post-edit') + '?entry=' + target + '-' + Date.now();
      if (sessionStorage.getItem('cp-auth') !== '1') {
        sessionStorage.setItem('cp-login-background', currentTarget());
        sessionStorage.setItem('cp-return', page);
        go('login');
        return;
      }
      go(page);
    };
    if (open) dismiss(navigate);
    else navigate();
  };

  if(desktop&&!onSelect)return controlledOpen===false?null:<div className="cp-creation-desktop-links"><button onClick={()=>select('create')}>AIGC 生成</button><button onClick={()=>select('publish')}>发布作品</button>{!onSelect&&<button onClick={()=>select('flash')}>发布帖子</button>}</div>;
  return (
    <>
      {controlledOpen === undefined && !onSelect && <button ref={trigger} type="button" className={`cp-creation-trigger ${className}`} aria-current={current ? 'page' : undefined} aria-expanded={open} aria-haspopup="dialog" title={children ? "选择 AI 生成、发布作品或发布帖子" : undefined} onClick={() => openCreationMenu(owner)}>
        {children || <><img src="/home-prototype/icons/sparkling-line.svg" alt="" />{label}</>}
      </button>}
      {open && typeof document !== 'undefined' && createPortal(
        <dialog ref={panel} className={'cp-creation-panel' + (desktop ? ' is-desktop' : '')}
          aria-label={onSelect ? '选择参与方式' : '选择创作与发布方式'}
          onCancel={event => { event.preventDefault(); dismiss(); }}>
            <div className="cp-creation-heading"><strong>{onSelect?"选择参与方式":"创作与发布"}</strong><button type="button" aria-label="关闭" onClick={() => dismiss()}><img src="/home-prototype/icons/close-line.svg" alt="" /></button></div>
            <button type="button" className="cp-creation-option" aria-label="AIGC 生成" onClick={() => select('create')}>
              <span className="cp-creation-icon" aria-hidden="true"><img src="/home-prototype/icons/sparkling-line.svg" alt="" /></span><span><strong>AIGC 生成</strong><small>把灵感变成作品</small></span><img className="cp-creation-arrow" src="/home-prototype/icons/arrow-right-s-line.svg" alt="" />
            </button>
            <button type="button" className="cp-creation-option" aria-label="直接发布" onClick={() => select('publish')}>
              <span className="cp-creation-icon" aria-hidden="true"><img src="/home-prototype/icons/image-line.svg" alt="" /></span><span><strong>直接发布</strong><small>上传已有作品</small></span><img className="cp-creation-arrow" src="/home-prototype/icons/arrow-right-s-line.svg" alt="" />
            </button>
            {!onSelect && <button type="button" className="cp-creation-option" aria-label="发布帖子" onClick={() => select('flash')}>
              <span className="cp-creation-icon" aria-hidden="true"><img src="/home-prototype/icons/chat-3-line.svg" alt="" /></span><span><strong>发布帖子</strong><small>分享问题、过程或经验</small></span><img className="cp-creation-arrow" src="/home-prototype/icons/arrow-right-s-line.svg" alt="" />
            </button>}
        </dialog>, document.body
      )}
    </>
  );
}
