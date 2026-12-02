type CreationMenuEntry = { owner: string; source: string; task?: string; triggerId?: string };

export function currentCreationMenu(): CreationMenuEntry | undefined {
  const entry = window.history.state?.cpCreationMenu as CreationMenuEntry | undefined;
  return entry?.source === window.location.href ? entry : undefined;
}

export function subscribeCreationMenu(notify: () => void) {
  window.addEventListener('popstate', notify);
  window.addEventListener('cp-creation-menu', notify);
  return () => {
    window.removeEventListener('popstate', notify);
    window.removeEventListener('cp-creation-menu', notify);
  };
}

// A menu visit gets its own history entry without changing or reloading its background page.
export function openCreationMenu(owner: string, task?: string, triggerId?: string) {
  if (currentCreationMenu()) return;
  const entry: CreationMenuEntry = { owner, source: window.location.href, task, triggerId };
  window.history.pushState({ ...window.history.state, cpCreationMenu: entry }, '');
  window.dispatchEvent(new Event('cp-creation-menu'));
}
