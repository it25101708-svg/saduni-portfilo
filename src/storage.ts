/**
 * Unified, resilient cloud-first persistence layer for Saduni Ranasinghe Educator Portfolio.
 * Connects to Supabase Cloud Database (Postgres + Auth + Storage) as single source of truth.
 * Provides offline localStorage caching, optimistic updates, auth management, and seamless fallback.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { PortfolioStore } from './types';
import { DEFAULT_DATA } from './defaultData';
import {
  supabase,
  isSupabaseConfigured,
  fetchPortfolioFromSupabase,
  syncEntireStoreToSupabase,
  uploadImageToStorage,
  uploadPdfToStorage,
  compressImageToBlob,
  dataUrlToBlob
} from './lib/supabase';
import { getAllPdfsFromDB } from './pdfStore';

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
      },
      cvPdfUrl: parsed.profile?.cvPdfUrl ?? ''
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
      findings: Array.isArray(parsed.research?.findings) ? parsed.research.findings : DEFAULT_DATA.research.findings,
      pdfUrl: parsed.research?.pdfUrl ?? ''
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
 * Loads the saved store from localStorage as an offline cache.
 */
export function loadPortfolioStore(): PortfolioStore {
  try {
    const primary = localStorage.getItem(PRIMARY_STORAGE_KEY);
    if (primary) {
      const parsed = JSON.parse(primary);
      return sanitizeAndMerge(parsed);
    }

    for (const legacyKey of LEGACY_STORAGE_KEYS) {
      const legacy = localStorage.getItem(legacyKey);
      if (legacy) {
        try {
          const parsed = JSON.parse(legacy);
          const migrated = sanitizeAndMerge(parsed);
          savePortfolioStore(migrated);
          return migrated;
        } catch {
          // ignore
        }
      }
    }
  } catch (err) {
    console.error('[Storage] Error loading offline cache:', err);
  }

  return DEFAULT_DATA;
}

/**
 * Saves store directly to localStorage as offline fallback.
 */
export function savePortfolioStore(data: PortfolioStore): { success: boolean; error?: string } {
  try {
    const serialized = JSON.stringify(data);
    localStorage.setItem(PRIMARY_STORAGE_KEY, serialized);
    return { success: true };
  } catch (err: any) {
    const isQuota =
      err?.name === 'QuotaExceededError' ||
      err?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      err?.code === 22 ||
      err?.code === 1014;

    const errorMsg = isQuota
      ? 'Browser storage quota exceeded.'
      : (err?.message || 'Failed to save offline cache.');

    return { success: false, error: errorMsg };
  }
}

/**
 * Requests persistent storage from browser to prevent eviction.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
    try {
      return await navigator.storage.persist();
    } catch {
      // ignore
    }
  }
  return false;
}

/**
 * Detects if localStorage is working properly or blocked.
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
 * Master React Hook providing unified Cloud (Supabase) + Offline (localStorage) persistence,
 * Supabase Auth, and media upload management.
 */
export function usePersistentPortfolio() {
  const [store, setStoreState] = useState<PortfolioStore>(() => loadPortfolioStore());
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [lastSaveError, setLastSaveError] = useState<string | null>(null);
  const [editCount, setEditCount] = useState<number>(0);
  const [isStorageBlocked, setIsStorageBlocked] = useState<boolean>(false);
  const [isPersisted, setIsPersisted] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [isDbConnected, setIsDbConnected] = useState<boolean>(false);

  // Supabase Auth State
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const storeRef = useRef<PortfolioStore>(store);
  storeRef.current = store;

  // 1. Storage health & persistence check
  useEffect(() => {
    setIsStorageBlocked(!checkStorageAvailable());
    requestPersistentStorage().then(setIsPersisted);

    const handleBeforeUnload = () => {
      savePortfolioStore(storeRef.current);
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // 2. Fetch fresh data from Supabase Cloud on mount & listen to Auth
  const refreshFromCloud = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const cloudData = await fetchPortfolioFromSupabase();
      setStoreState(cloudData);
      storeRef.current = cloudData;
      savePortfolioStore(cloudData); // update offline cache
      setIsDbConnected(true);
      setLastSaveError(null);
    } catch (err: any) {
      console.warn('[Storage] Could not fetch from Supabase. Falling back to cached data:', err);
      setIsDbConnected(false);
      setLastSaveError(err.message || 'Database connection error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial fetch
    refreshFromCloud();

    if (!isSupabaseConfigured) return;

    // Check initial session
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
    });

    // Subscribe to auth changes
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);

      // When admin logs in, re-fetch to load private data (pending reviews and messages)
      if (newSession) {
        refreshFromCloud();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [refreshFromCloud]);

  /**
   * Centralized update function used by all tabs and handlers.
   * Performs optimistic update in memory, saves offline cache,
   * and persists changes to Supabase Cloud if authenticated.
   */
  const updateStore = useCallback(
    async (updater: (prev: PortfolioStore) => PortfolioStore) => {
      setSaveStatus('saving');
      const prevStore = storeRef.current;
      const nextStore = updater(prevStore);

      // Optimistic update
      storeRef.current = nextStore;
      setStoreState(nextStore);
      savePortfolioStore(nextStore); // Offline cache
      setEditCount((c) => c + 1);

      // Cloud synchronization
      if (isSupabaseConfigured && session) {
        try {
          await syncEntireStoreToSupabase(nextStore);
          setSaveStatus('saved');
          setLastSaveError(null);
        } catch (err: any) {
          console.error('[Storage] Supabase save failed:', err);
          setSaveStatus('error');
          setLastSaveError(err.message || 'Failed to sync changes to cloud database.');
        }
      } else {
        // Local mode
        setSaveStatus('saved');
      }
    },
    [session]
  );

  /**
   * Directly sets the entire store (used by backup import and factory reset).
   */
  const replaceStore = useCallback(
    async (newStore: PortfolioStore) => {
      setSaveStatus('saving');
      const sanitized = sanitizeAndMerge(newStore);
      storeRef.current = sanitized;
      setStoreState(sanitized);
      savePortfolioStore(sanitized);

      if (isSupabaseConfigured && session) {
        try {
          await syncEntireStoreToSupabase(sanitized);
          setSaveStatus('saved');
          setLastSaveError(null);
        } catch (err: any) {
          console.error('[Storage] Supabase replace failed:', err);
          setSaveStatus('error');
          setLastSaveError(err.message || 'Failed to sync replacement to cloud database.');
        }
      } else {
        setSaveStatus('saved');
      }
    },
    [session]
  );

  /**
   * Supabase Auth: Sign In Admin
   */
  const loginAdmin = useCallback(async (email: string, pass: string): Promise<void> => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured. Please set your environment variables.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: pass
    });
    if (error) throw error;
    setSession(data.session);
    setUser(data.user);
  }, []);

  /**
   * Supabase Auth: Sign Out Admin
   */
  const logoutAdmin = useCallback(async (): Promise<void> => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
  }, []);

  /**
   * Supabase Auth: Change Password
   */
  const changeAdminPassword = useCallback(async (newPassword: string): Promise<void> => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured.');
    }
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });
    if (error) throw error;
  }, []);

  /**
   * Upload an image to Supabase Storage with canvas compression
   */
  const uploadImage = useCallback(async (file: File, folder = 'general'): Promise<string> => {
    if (!isSupabaseConfigured) {
      const reader = new FileReader();
      return new Promise((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    }
    const compressedBlob = await compressImageToBlob(file, 1000, 0.75);
    return await uploadImageToStorage(compressedBlob, folder);
  }, []);

  /**
   * Upload a PDF document to Supabase Storage
   */
  const uploadPdf = useCallback(async (file: File, fileName = 'document.pdf'): Promise<string> => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase Storage is not configured. Add credentials to upload cloud PDFs.');
    }
    return await uploadPdfToStorage(file, fileName);
  }, []);

  /**
   * One-time "Import from this browser" Migration Helper:
   * Extracts legacy localStorage base64 images and IndexedDB PDFs,
   * uploads them to Supabase Storage, and pushes clean cloud URLs into the database.
   */
  const importFromBrowserToCloud = useCallback(async (): Promise<{ success: boolean; message: string }> => {
    if (!isSupabaseConfigured || !session) {
      throw new Error('You must be logged in to Supabase as an Admin to import data to the cloud.');
    }

    setSaveStatus('saving');
    let uploadedCount = 0;
    const current = { ...storeRef.current };

    try {
      // 1. Migrate profile portrait if base64
      if (current.profile.portraitUrl && current.profile.portraitUrl.startsWith('data:image')) {
        const blob = dataUrlToBlob(current.profile.portraitUrl);
        current.profile.portraitUrl = await uploadImageToStorage(blob, 'profile');
        uploadedCount++;
      }

      // 2. Migrate philosophy photos if base64
      for (let i = 0; i < current.philosophy.photos.length; i++) {
        if (current.philosophy.photos[i].startsWith('data:image')) {
          const blob = dataUrlToBlob(current.philosophy.photos[i]);
          current.philosophy.photos[i] = await uploadImageToStorage(blob, 'philosophy');
          uploadedCount++;
        }
      }

      // 3. Migrate experience photos
      for (const exp of current.experiences) {
        for (let i = 0; i < exp.images.length; i++) {
          if (exp.images[i].startsWith('data:image')) {
            const blob = dataUrlToBlob(exp.images[i]);
            exp.images[i] = await uploadImageToStorage(blob, 'experience');
            uploadedCount++;
          }
        }
      }

      // 4. Migrate classes / works photos
      for (const work of current.works) {
        for (let i = 0; i < work.images.length; i++) {
          if (work.images[i].startsWith('data:image')) {
            const blob = dataUrlToBlob(work.images[i]);
            work.images[i] = await uploadImageToStorage(blob, 'classes');
            uploadedCount++;
          }
        }
      }

      // 5. Migrate artifacts preview images
      for (const art of current.artifacts) {
        if (art.previewImage.startsWith('data:image')) {
          const blob = dataUrlToBlob(art.previewImage);
          art.previewImage = await uploadImageToStorage(blob, 'artifacts');
          uploadedCount++;
        }
      }

      // 6. Migrate IndexedDB PDFs
      const storedPdfs = await getAllPdfsFromDB();
      if (storedPdfs.pdf_cv?.dataUrl) {
        const blob = dataUrlToBlob(storedPdfs.pdf_cv.dataUrl);
        current.profile.cvPdfUrl = await uploadPdfToStorage(blob, storedPdfs.pdf_cv.name || 'CV.pdf');
        uploadedCount++;
      }
      if (storedPdfs.pdf_research?.dataUrl) {
        const blob = dataUrlToBlob(storedPdfs.pdf_research.dataUrl);
        current.research.pdfUrl = await uploadPdfToStorage(blob, storedPdfs.pdf_research.name || 'Research_Proposal.pdf');
        uploadedCount++;
      }
      for (const art of current.artifacts) {
        const pdfRecord = storedPdfs[art.pdfKey];
        if (pdfRecord?.dataUrl) {
          const blob = dataUrlToBlob(pdfRecord.dataUrl);
          art.pdfUrl = await uploadPdfToStorage(blob, pdfRecord.name || `${art.title}.pdf`);
          uploadedCount++;
        }
      }

      // 7. Write complete updated store to Supabase
      await syncEntireStoreToSupabase(current);
      storeRef.current = current;
      setStoreState(current);
      savePortfolioStore(current);
      setSaveStatus('saved');

      return {
        success: true,
        message: `Successfully migrated ${uploadedCount} media files and all content to Supabase Cloud!`
      };
    } catch (err: any) {
      setSaveStatus('error');
      setLastSaveError(err.message || 'Migration failed');
      throw err;
    }
  }, [session]);

  return {
    store,
    updateStore,
    replaceStore,
    saveStatus,
    lastSaveError,
    editCount,
    resetEditCount: () => setEditCount(0),
    isStorageBlocked,
    isPersisted,
    isLoading,
    isDbConnected,
    isConfigured: isSupabaseConfigured,
    session,
    user,
    isAuthenticated: Boolean(session),
    loginAdmin,
    logoutAdmin,
    changeAdminPassword,
    uploadImage,
    uploadPdf,
    refreshFromCloud,
    importFromBrowserToCloud
  };
}
