'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu } from './Icons';

export function NavToggle({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <>
      <nav className={`nav${open ? ' open' : ''}`} aria-label="Main">{children}</nav>
      <button className="btn btn-sm burger" aria-expanded={open} aria-label="Menu" onClick={() => setOpen((o) => !o)}><Menu /></button>
    </>
  );
}
