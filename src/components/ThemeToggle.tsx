/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Sun, Moon, Leaf } from 'lucide-react';

export const ThemeToggle: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light' | 'green'>('dark');

  const applyTheme = (t: 'dark' | 'light' | 'green') => {
    document.documentElement.classList.remove('dark', 'green-theme');
    if (t === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (t === 'green') {
      document.documentElement.classList.add('green-theme');
    }
  };

  useEffect(() => {
    // Check local storage or system preference
    const savedTheme = localStorage.getItem('theme') as 'dark' | 'light' | 'green' | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Default to dark
    const initialTheme: 'dark' | 'light' | 'green' = savedTheme || (prefersDark ? 'dark' : 'light');
    
    setTheme(initialTheme);
    applyTheme(initialTheme);
  }, []);

  const toggleTheme = () => {
    let nextTheme: 'dark' | 'light' | 'green';
    if (theme === 'dark') {
      nextTheme = 'light';
    } else if (theme === 'light') {
      nextTheme = 'green';
    } else {
      nextTheme = 'dark';
    }
    
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    applyTheme(nextTheme);
  };

  return (
    <button
      onClick={toggleTheme}
      id="theme-toggler"
      className="inline-flex items-center justify-center p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:text-red-500 hover:border-red-500 transition-all cursor-pointer shadow-xs gap-1.5 min-w-[85px] select-none"
      title={`Active: ${theme.toUpperCase()}. Click to switch theme!`}
      aria-label="Toggle layout theme"
    >
      {theme === 'dark' && (
        <>
          <Moon className="w-4 h-4 text-red-550 dark:text-red-500 transition-transform rotate-0 hover:-rotate-12" />
          <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#ef4444]">Dark</span>
        </>
      )}
      {theme === 'light' && (
        <>
          <Sun className="w-4 h-4 text-red-600 transition-transform rotate-0 hover:rotate-45" />
          <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-red-600">Light</span>
        </>
      )}
      {theme === 'green' && (
        <>
          <Leaf className="w-4 h-4 text-emerald-600 transition-transform hover:scale-110" />
          <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-emerald-600">Green</span>
        </>
      )}
    </button>
  );
};
