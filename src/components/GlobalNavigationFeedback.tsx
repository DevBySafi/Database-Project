'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

type PendingNav = {
  href: string;
  label: string;
};

function navMessage(href: string): string {
  if (href.startsWith('/admin')) return 'Taking you to the dashboard…';
  if (href.startsWith('/orders')) return 'Opening your orders…';
  if (href.startsWith('/checkout')) return 'Loading checkout…';
  return 'Loading…';
}

export default function GlobalNavigationFeedback() {
  const pathname = usePathname();
  const [pending, setPending] = useState<PendingNav | null>(null);
  const clickedAt = useRef(0);
  const prevPath = useRef(pathname);

  useEffect(() => {
    if (!pending) {
      prevPath.current = pathname;
      return;
    }

    const target = pending.href.split('?')[0] || pending.href;
    const arrived =
      pathname === target ||
      (target !== '/' && pathname.startsWith(`${target}/`));

    if (arrived || pathname !== prevPath.current) {
      const elapsed = Date.now() - clickedAt.current;
      const minVisible = pending.href.startsWith('/admin') ? 350 : 200;
      const delay = Math.max(0, minVisible - elapsed);
      const timer = window.setTimeout(() => setPending(null), delay);
      prevPath.current = pathname;
      return () => window.clearTimeout(timer);
    }
  }, [pathname, pending]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || anchor.target === '_blank') return;
      if (href.startsWith('http') && !href.startsWith(window.location.origin)) return;

      const path = href.replace(window.location.origin, '').split('?')[0];
      if (path === pathname) return;

      clickedAt.current = Date.now();
      setPending({ href: path, label: navMessage(path) });
    };

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [pathname]);

  if (!pending) return null;

  const isAdmin = pending.href.startsWith('/admin');

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-[200] h-0.5 overflow-hidden bg-slate-200">
        <div className="h-full w-1/3 bg-indigo-600 animate-[nav-progress_1s_ease-in-out_infinite]" />
      </div>
      {isAdmin && (
        <div
          className="fixed inset-0 z-[190] flex items-center justify-center bg-zinc-950/50 backdrop-blur-[2px]"
          role="status"
          aria-live="polite"
        >
          <div className="rounded-2xl border border-zinc-700 bg-zinc-900 px-6 py-4 shadow-2xl flex items-center gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-400 shrink-0" />
            <p className="text-sm font-medium text-zinc-100">{pending.label}</p>
          </div>
        </div>
      )}
    </>
  );
}