import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PublicSiteData } from '../types/site';

interface SiteContextValue {
  data: PublicSiteData | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicSiteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/site-data', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Unable to load Academic Plus website content.');
      }
      const json = (await res.json()) as PublicSiteData;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection error while loading content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <SiteContext.Provider value={{ data, loading, error, refresh }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSiteData(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside SiteProvider');
  }
  return ctx;
}

export function formatWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits || '919413669776';
}

export function buildWhatsAppUrl(rawNumber: string, message: string): string {
  const num = formatWhatsAppNumber(rawNumber);
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

export function usePageMeta(title: string, description: string): void {
  useEffect(() => {
    document.title = title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) {
      descTag.setAttribute('content', description);
    }
  }, [title, description]);
}
