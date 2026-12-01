'use client';

import { useEffect, useState } from 'react';
import { Download, Plus, Share, X } from 'lucide-react';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_KEY = 'kilishop-pwa-install-dismissed';

export function InstallPwaBanner() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js').catch(() => undefined);

    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const userAgent = navigator.userAgent;
    const iosSafari = /iPhone|iPad|iPod/.test(userAgent) && /Safari/.test(userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(userAgent);
    if (standalone || localStorage.getItem(DISMISS_KEY) === '1') return;

    if (iosSafari) {
      setIos(true);
      setVisible(true);
    }

    const handlePrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
      setVisible(true);
    };
    const handleInstalled = () => setVisible(false);
    window.addEventListener('beforeinstallprompt', handlePrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, '1');
    setVisible(false);
  }

  async function install() {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') dismiss();
    setPromptEvent(null);
  }

  if (!visible) return null;
  return <aside aria-label="Installer KiliShop" className="container mt-4">
    <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-forest dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-forest text-lime"><Download size={18}/></span>
      <div className="min-w-0 flex-1">
        {ios ? <><p className="text-sm font-bold">Ajoutez KiliShop à votre écran d’accueil</p><p className="mt-1 flex flex-wrap items-center gap-1 text-xs text-emerald-900/75 dark:text-emerald-100/75">Appuyez sur <Share size={13}/> Partager, puis <Plus size={13}/> <strong>Sur l’écran d’accueil</strong>.</p></> : <><p className="text-sm font-bold">Gardez votre boutique à portée de main</p><p className="mt-1 text-xs text-emerald-900/75 dark:text-emerald-100/75">Accédez à vos commandes depuis l’écran d’accueil de votre téléphone.</p></>}
      </div>
      {!ios && <button onClick={install} className="button button-primary shrink-0 px-3 py-2 text-xs sm:text-sm">Installer l’app KiliShop sur mon téléphone</button>}
      <button onClick={dismiss} aria-label="Fermer le conseil d’installation" className="shrink-0 rounded-lg p-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900"><X size={17}/></button>
    </div>
  </aside>;
}
