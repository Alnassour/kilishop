'use client';
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem('kilishop-theme');
    const enabled = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', enabled);
    setDark(enabled);
  }, []);
  function toggle() {
    const enabled = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', enabled);
    localStorage.setItem('kilishop-theme', enabled ? 'dark' : 'light');
    setDark(enabled);
  }
  return <button type="button" onClick={toggle} aria-label={dark ? 'Activer le mode clair' : 'Activer le mode sombre'} title={dark ? 'Mode clair' : 'Mode sombre'} className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:-translate-y-0.5"><span className="dark:hidden"><Moon size={17}/></span><span className="hidden dark:block"><Sun size={17}/></span></button>;
}
