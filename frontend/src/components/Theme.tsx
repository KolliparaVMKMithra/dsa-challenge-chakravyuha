'use client';

import { createContext, useCallback, useContext, useEffect, type ReactNode } from 'react';
import { Moon, Sun } from 'lucide-react';

const ThemeContext = createContext<(() => void) | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const toggle = useCallback(() => {
    const light = document.documentElement.classList.toggle('light');
    try {
      localStorage.setItem('theme', light ? 'light' : 'dark');
    } catch {
      // The current document still works with storage disabled.
    }
  }, []);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === 'theme' || event.key === null) {
        document.documentElement.classList.toggle('light', event.newValue === 'light');
      }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  return <ThemeContext.Provider value={toggle}>{children}</ThemeContext.Provider>;
}

export function ThemeToggle() {
  const toggle = useContext(ThemeContext);
  if (!toggle) throw new Error('ThemeToggle requires ThemeProvider');

  return (
    <button type="button" onClick={toggle} className="theme-toggle">
      <span className="to-light" title="Light theme">
        <Sun aria-hidden="true" size={20} /><span className="sr-only">Light theme</span>
      </span>
      <span className="to-dark" title="Dark theme">
        <Moon aria-hidden="true" size={20} /><span className="sr-only">Dark theme</span>
      </span>
    </button>
  );
}
