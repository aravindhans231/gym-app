// Web only: "Install app" support. Chrome on Android fires
// `beforeinstallprompt` when the site can be installed; the page's boot script
// (scripts/build-pwa.mjs) keeps that event on window.__gymInstall so it isn't
// missed before React starts.
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
type W = typeof window & { __gymInstall?: InstallEvent | null };

const listeners = new Set<() => void>();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    (window as W).__gymInstall = e as InstallEvent;
    listeners.forEach((l) => l());
  });
  window.addEventListener('appinstalled', () => {
    (window as W).__gymInstall = null;
    listeners.forEach((l) => l());
  });
}

export const IS_WEB = true;

/** Running as an installed app (opened from the home-screen icon). */
export function isInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

export function canPromptInstall(): boolean {
  return typeof window !== 'undefined' && !!(window as W).__gymInstall;
}

export async function promptInstall(): Promise<boolean> {
  const ev = (window as W).__gymInstall;
  if (!ev) return false;
  await ev.prompt();
  const { outcome } = await ev.userChoice;
  (window as W).__gymInstall = null;
  listeners.forEach((l) => l());
  return outcome === 'accepted';
}

export function onInstallChange(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** Saves text as a file download. */
export async function saveTextFile(name: string, text: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Lets the person pick a file and returns its text, or null if they cancel. */
export function pickTextFile(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = () => {
      const f = input.files?.[0];
      if (!f) return resolve(null);
      f.text().then(resolve, () => resolve(null));
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}
