/**
 * Unified, resilient persistence layer for Saduni Ranasinghe Educator Portfolio.
 * Handles localStorage versioning, safe migrations, quota error handling,
 * beforeunload flushes, persistent storage permission, and health monitoring.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import type { PortfolioStore } from './types';
import { DEFAULT_DATA } from './defaultData';

export const PRIMARY_STORAGE_KEY = 'saduni_portfolio_data_v1';
export const LEGACY_STORAGE_KEYS = [
  'saduni_ranasinghe_portfolio_v2',
  'saduni_ranasinghe_portfolio_v1',
  'portfolio_data_v1'
];

/**
 * Safely merges stored data with DEFAULT_DATA, respecting empty arrays
 * created by user deletions while ensuring complete structure.
 */
export function sanitizeAndMerge(parsed: any): PortfolioStore {
  if (!parsed || typeof parsed !== 'object') {
    return DEFAULT_DATA;
  }

  return {
    adminPin: typeof parsed.adminPin === 'string' && parsed.adminPin.trim() ? parsed.adminPin : DEFAULT_DATA.adminPin,
    profile: {
      name: parsed.profile?.name ?? DEFAULT_DATA.profile.name,
      tagline: parsed.profile?.tagline ?? DEFAULT_DATA.profile.tagline,
      roles: Array.isArray(parsed.profile?.roles) && parsed.profile.roles.length > 0
        ? parsed.profile.roles
        : DEFAULT_DATA.profile.roles,
      heroBio: parsed.profile?.heroBio ?? DEFAULT_DATA.profile.heroBio,
      aboutBio: parsed.profile?.aboutBio ?? DEFAULT_DATA.profile.aboutBio,
      location: parsed.profile?.location ?? DEFAULT_DATA.profile.location,
      phoneDisplay: parsed.profile?.phoneDisplay ?? DEFAULT_DATA.profile.phoneDisplay,
      whatsappNumber: parsed.profile?.whatsappNumber ?? DEFAULT_DATA.profile.whatsappNumber,
      email: parsed.profile?.email ?? DEFAULT_DATA.profile.email,
      portraitUrl: parsed.profile?.portraitUrl ?? DEFAULT_DATA.profile.portraitUrl,
      portraitShape: parsed.profile?.portraitShape ?? DEFAULT_DATA.profile.portraitShape,
      portraitZoom: typeof parsed.profile?.portraitZoom === 'number' ? parsed.profile.portraitZoom : DEFAULT_DATA.profile.portraitZoom,
      portraitOffsetY: typeof parsed.profile?.portraitOffsetY === 'number' ? parsed.profile.portraitOffsetY : DEFAULT_DATA.profile.portraitOffsetY,
      stats: Array.isArray(parsed.profile?.stats) ? parsed.profile.stats : DEFAULT_DATA.profile.stats,
      socials: {
        facebook: parsed.profile?.socials?.facebook ?? DEFAULT_DATA.profile.socials.facebook,
        whatsapp: parsed.profile?.socials?.whatsapp ?? DEFAULT_DATA.profile.socials.whatsapp,
        youtube: parsed.profile?.socials?.youtube ?? DEFAULT_DATA.profile.socials.youtube,
        linkedin: parsed.profile?.socials?.linkedin ?? DEFAULT_DATA.profile.socials.linkedin,
        instagram: parsed.profile?.socials?.instagram ?? DEFAULT_DATA.profile.socials.instagram
      }
    },
    philosophy: {
      title: parsed.philosophy?.title ?? DEFAULT_DATA.philosophy.title,
      subtitle: parsed.philosophy?.subtitle ?? DEFAULT_DATA.philosophy.subtitle,
      quote: parsed.philosophy?.quote ?? DEFAULT_DATA.philosophy.quote,
      quoteAuthor: parsed.philosophy?.quoteAuthor ?? DEFAULT_DATA.philosophy.quoteAuthor,
      approach: parsed.philosophy?.approach ?? DEFAULT_DATA.philosophy.approach,
      pillars: Array.isArray(parsed.philosophy?.pillars) ? parsed.philosophy.pillars : DEFAULT_DATA.philosophy.pillars,
      photos: Array.isArray(parsed.philosophy?.photos) ? parsed.philosophy.photos : DEFAULT_DATA.philosophy.photos
    },
    experiences: Array.isArray(parsed.experiences) ? parsed.experiences : DEFAULT_DATA.experiences,
    categories: Array.isArray(parsed.categories) ? parsed.categories : DEFAULT_DATA.categories,
    works: Array.isArray(parsed.works) ? parsed.works : DEFAULT_DATA.works,
    research: {
      title: parsed.research?.title ?? DEFAULT_DATA.research.title,
      authors: parsed.research?.authors ?? DEFAULT_DATA.research.authors,
      institution: parsed.research?.institution ?? DEFAULT_DATA.research.institution,
      category: parsed.research?.category ?? DEFAULT_DATA.research.category,
      year: parsed.research?.year ?? DEFAULT_DATA.research.year,
      fileSize: parsed.research?.fileSize ?? DEFAULT_DATA.research.fileSize,
      abstract: parsed.research?.abstract ?? DEFAULT_DATA.research.abstract,
      methodology: parsed.research?.methodology ?? DEFAULT_DATA.research.methodology,
      findings: Array.isArray(parsed.research?.findings) ? parsed.research.findings : DEFAULT_DATA.research.findings
    },
    swot: {
      strengths: Array.isArray(parsed.swot?.strengths) ? parsed.swot.strengths : DEFAULT_DATA.swot.strengths,
      weaknesses: Array.isArray(parsed.swot?.weaknesses) ? parsed.swot.weaknesses : DEFAULT_DATA.swot.weaknesses,
      opportunities: Array.isArray(parsed.swot?.opportunities) ? parsed.swot.opportunities : DEFAULT_DATA.swot.opportunities,
      threats: Array.isArray(parsed.swot?.threats) ? parsed.swot.threats : DEFAULT_DATA.swot.threats
    },
    artifacts: Array.isArray(parsed.artifacts) ? parsed.artifacts : DEFAULT_DATA.artifacts,
    reviews: Array.isArray(parsed.reviews) ? parsed.reviews : DEFAULT_DATA.reviews,
    messages: Array.isArray(parsed.messages) ? parsed.messages : DEFAULT_DATA.messages
  };
}

/**
 * Loads the saved store from localStorage, handling migration from older storage keys.
 */
export function loadPortfolioStore(): PortfolioStore {
  try {
    // 1. Try primary versioned key
    const primary = localStorage.getItem(PRIMARY_STORAGE_KEY);
    if (primary) {
      const parsed = JSON.parse(primary);
      return sanitizeAndMerge(parsed);
    }

    // 2. Try migrating from any legacy keys
    for (const legacyKey of LEGACY_STORAGE_KEYS) {
      const legacy = localStorage.getItem(legacyKey);
      if (legacy) {
        try {
          const parsed = JSON.parse(legacy);
          const migrated = sanitizeAndMerge(parsed);
          // Persist under primary key immediately
          savePortfolioStore(migrated);
          console.info(`[Storage] Migrated portfolio data from legacy key "${legacyKey}" to "${PRIMARY_STORAGE_KEY}".`);
          return migrated;
        } catch (e) {
          console.warn(`[Storage] Failed to parse legacy data in "${legacyKey}":`, e);
        }
      }
    }
  } catch (err) {
    console.error('[Storage] Error loading from localStorage:', err);
  }

  // 3. Fall back to DEFAULT_DATA and write it
  savePortfolioStore(DEFAULT_DATA);
  return DEFAULT_DATA;
}

/**
 * Saves store directly to localStorage with QuotaExceeded detection.
 */
export function savePortfolioStore(data: PortfolioStore): { success: boolean; error?: string } {
  try {
    const serialized = JSON.stringify(data);
    localStorage.setItem(PRIMARY_STORAGE_KEY, serialized);
    return { success: true };
  } catch (err: any) {
    console.error('[Storage] Failed to save portfolio to localStorage:', err);
    const isQuota =
      err?.name === 'QuotaExceededError' ||
      err?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      err?.code === 22 ||
      err?.code === 1014;

    const errorMsg = isQuota
      ? 'Browser storage quota exceeded. Please export a JSON backup or remove large attached photos.'
      : (err?.message || 'Failed to save changes to browser storage.');

    return { success: false, error: errorMsg };
  }
}

/**
 * Requests persistent storage from the browser to prevent eviction.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
    try {
      const isPersisted = await navigator.storage.persist();
      console.info(`[Storage] Persistent storage granted: ${isPersisted}`);
      return isPersisted;
    } catch (err) {
      console.warn('[Storage] Could not request persistent storage:', err);
    }
  }
  return false;
}

/**
 * Detects if localStorage is working properly or blocked by Incognito/security settings.
 */
export function checkStorageAvailable(): boolean {
  try {
    const testKey = '__storage_test__';
    localStorage.setItem(testKey, testKey);
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Custom React Hook providing centralized, immediate, resilient state persistence.
 */
export function usePersistentPortfolio() {
  const [store, setStoreState] = useState<PortfolioStore>(() => loadPortfolioStore());
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [lastSaveError, setLastSaveError] = useState<string | null>(null);
  const [editCount, setEditCount] = useState<number>(0);
  const [isStorageBlocked, setIsStorageBlocked] = useState<boolean>(false);
  const [isPersisted, setIsPersisted] = useState<boolean>(true);

  // Keep a ref to the latest store to flush on beforeunload/visibilitychange
  const storeRef = useRef<PortfolioStore>(store);
  storeRef.current = store;

  // Check storage health and request persistence on mount
  useEffect(() => {
    const available = checkStorageAvailable();
    setIsStorageBlocked(!available);

    requestPersistentStorage().then((persisted) => {
      setIsPersisted(persisted);
    });

    const handleBeforeUnload = () => {
      savePortfolioStore(storeRef.current);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        savePortfolioStore(storeRef.current);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  /**
   * Centralized update function used by ALL tabs and handlers.
   * Performs functional update, updates React state, and PERSISTS IMMEDIATELY to localStorage.
   */
  const updateStore = useCallback((updater: (prev: PortfolioStore) => PortfolioStore) => {
    setSaveStatus('saving');

    setStoreState((prev) => {
      const next = updater(prev);
      storeRef.current = next;

      // Immediate synchronous persistence
      const result = savePortfolioStore(next);
      if (result.success) {
        setSaveStatus('saved');
        setLastSaveError(null);
      } else {
        setSaveStatus('error');
        setLastSaveError(result.error || 'Failed to save data');
      }

      return next;
    });

    setEditCount((c) => c + 1);
  }, []);

  /**
   * Directly sets the entire store (used by backup import and factory reset).
   */
  const replaceStore = useCallback((newStore: PortfolioStore) => {
    const sanitized = sanitizeAndMerge(newStore);
    storeRef.current = sanitized;
    setStoreState(sanitized);
    const res = savePortfolioStore(sanitized);
    if (res.success) {
      setSaveStatus('saved');
      setLastSaveError(null);
    } else {
      setSaveStatus('error');
      setLastSaveError(res.error || 'Failed to save data');
    }
  }, []);

  return {
    store,
    updateStore,
    replaceStore,
    saveStatus,
    lastSaveError,
    editCount,
    resetEditCount: () => setEditCount(0),
    isStorageBlocked,
    isPersisted
  };
}
