import { useCallback, useEffect, useState } from 'react';

export type ColorSchemePreference = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';

function readStoredPreference(): ColorSchemePreference {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (value === 'light' || value === 'dark') {
      return value;
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts.
  }
  return 'system';
}

function applyMetaColorScheme(preference: ColorSchemePreference): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) return;
  meta.setAttribute('content', preference === 'system' ? 'light dark' : preference);
}

export function useColorScheme() {
  const [preference, setPreference] = useState<ColorSchemePreference>(() => readStoredPreference());
  const [systemScheme, setSystemScheme] = useState<'light' | 'dark'>(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  );

  useEffect(() => {
    applyMetaColorScheme(preference);
  }, [preference]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = (event: MediaQueryListEvent) => {
      setSystemScheme(event.matches ? 'dark' : 'light');
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      setPreference(readStoredPreference());
    };

    media.addEventListener('change', handleMediaChange);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      media.removeEventListener('change', handleMediaChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const updatePreference = useCallback((next: ColorSchemePreference) => {
    setPreference(next);
    applyMetaColorScheme(next);
    try {
      if (next === 'system') {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, next);
      }
    } catch {
      // Theme still applies for the active session if localStorage is unavailable.
    }
  }, []);

  return {
    preference,
    systemScheme,
    updatePreference,
  };
}
