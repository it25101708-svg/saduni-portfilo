/**
 * Unified, resilient cloud-first persistence layer for Saduni Ranasinghe Educator Portfolio.
 * Single source of truth: Supabase Cloud Database (PostgreSQL + Auth + Storage).
 * Real-time updates for all visitors, optimistic updates with rollback, zero fallbacks to default data.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { PortfolioStore } from './types';
import { DEFAULT_DATA } from './defaultData';
import {
  supabase,
  isSupabaseConfigured,
  fetchPortfolioFromSupabase,
  syncStoreToSupabase,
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
 * Safely sanitizes parsed store data.
 * IMPORTANT: Respects empty arrays and empty strings from deletions.
 * NEVER replaces an empty list or empty portrait with default data.
 */
export function sanitizeAndMerge(parsed: any): PortfolioStore {
  if (!parsed || typeof parsed !== 'object') {
    return DEFAULT_DATA;
  }

  return {
    adminPin: typeof parsed.adminPin === 'string' && parsed.adminPin.trim() ? parsed.adminPin : DEFAULT_DATA.adminPin,
    profile: {
      name: parsed.profile?.name ?? '',
      tagline: parsed.profile?.tagline ?? '',
      roles: Array.isArray(parsed.profile?.roles) ? parsed.profile.roles : [],
      heroBio: parsed.profile?.heroBio ?? '',
      aboutBio: parsed.profile?.aboutBio ?? '',
      location: parsed.profile?.location ?? '',
      phoneDisplay: parsed.profile?.phoneDisplay ?? '',
      whatsappNumber: parsed.profile?.whatsappNumber ?? '',
      email: parsed.profile?.email ?? '',
      portraitUrl: typeof parsed.profile?.portraitUrl === 'string' ? parsed.profile.portraitUrl : '',
      portraitShape: parsed.profile?.portraitShape === 'arch' ? 'arch' : 'circle',
      portraitZoom: typeof parsed.profile?.portraitZoom === 'number' ? parsed.profile.portraitZoom : 100,
      portraitOffsetY: typeof parsed.profile?.portraitOffsetY === 'number' ? parsed.profile.portraitOffsetY : 0,
      stats: Array.isArray(parsed.profile?.stats) ? parsed.profile.stats : [],
      socials: {
        facebook: parsed.profile?.socials?.facebook ?? '',
        whatsapp: parsed.profile?.socials?.whatsapp ?? '',
        youtube: parsed.profile?.socials?.youtube ?? '',
        linkedin: parsed.profile?.socials?.linkedin ?? '',
        instagram: parsed.profile?.socials?.instagram ?? ''
      },
      cvPdfUrl: parsed.profile?.cvPdfUrl ?? ''
    },
    philosophy: {
      title: parsed.philosophy?.title ?? '',
      subtitle: parsed.philosophy?.subtitle ?? '',
      quote: parsed.philosophy?.quote ?? '',
      quoteAuthor: parsed.philosophy?.quoteAuthor ?? '',
      approach: parsed.philosophy?.approach ?? '',
      pillars: Array.isArray(parsed.philosophy?.pillars) ? parsed.philosophy.pillars : [],
      photos: Array.isArray(parsed.philosophy?.photos) ? parsed.philosophy.photos : []
    },
    experiences: Array.isArray(parsed.experiences) ? parsed.experiences : [],
    categories: Array.isArray(parsed.categories) ? parsed.categories : DEFAULT_DATA.categories,
    works: Array.isArray(parsed.works) ? parsed.works : [],
    research: {
      title: parsed.research?.title ?? '',
      authors: parsed.research?.authors ?? '',
      institution: parsed.research?.institution ?? '',
      category: parsed.research?.category ?? '',
      year: parsed.research?.year ?? '',
      fileSize: parsed.research?.fileSize ?? '',
      abstract: parsed.research?.abstract ?? '',
      methodology: parsed.research?.methodology ?? '',
      findings: Array.isArray(parsed.research?.findings) ? parsed.research.findings : [],
      pdfUrl: parsed.research?.pdfUrl ?? ''
    },
    swot: {
      strengths: Array.isArray(parsed.swot?.strengths) ? parsed.swot.strengths : [],
      weaknesses: Array.isArray(parsed.swot?.weaknesses) ? parsed.swot.weaknesses : [],
      opportunities: Array.isArray(parsed.swot?.opportunities) ? parsed.swot.opportunities : [],
      threats: Array.isArray(parsed.swot?.threats) ? parsed.swot.threats : []
    },
    artifacts: Array.isArray(parsed.artifacts) ? parsed.artifacts : [],
    reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
    messages: Array.isArray(parsed.messages) ? parsed.messages : []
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
    console.warn('[Storage] Could not write to localStorage cache:', err);
    return { success: false, error: err?.message };
  }
}

/**
 * Checks if browser storage is functional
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
 * Requests persistent storage from the browser
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (navigator.storage && navigator.storage.persist) {
    try {
      return await navigator.storage.persist();
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Hook to manage portfolio data with Supabase Cloud as single source of truth.
 * Features:
 * - Direct cloud database reads and writes.
 * - Realtime subscriptions: updates are broadcast to ALL visitors without refresh.
 * - Optimistic UI updates with rollback on failure.
 * - Deleted items remain permanently deleted.
 */
export function usePersistentPortfolio() {
  const [store, setStoreState] = useState<PortfolioStore>(() => loadPortfolioStore());
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [lastSaveError, setLastSaveError] = useState<string | null>(null);
  const [editCount, setEditCount] = useState(0);
  const [isStorageBlocked, setIsStorageBlocked] = useState(false);
  const [isPersisted, setIsPersisted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDbConnected, setIsDbConnected] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const storeRef = useRef<PortfolioStore>(store);
  storeRef.current = store;

  // 1. Storage health check
  useEffect(() => {
    setIsStorageBlocked(!checkStorageAvailable());
    requestPersistentStorage().then(setIsPersisted);

    const handleBeforeUnload = () => {
      savePortfolioStore(storeRef.current);
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // 2. Fetch fresh data from Supabase Cloud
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
      console.warn('[Storage] Could not fetch from Supabase. Using cached data:', err);
      setIsDbConnected(false);
      setLastSaveError(err.message || 'Database connection error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial cloud fetch
    refreshFromCloud();

    if (!isSupabaseConfigured) return;

    // Check initial Auth session
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
    });

    // Subscribe to Auth state changes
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

    // 3. Realtime subscription: push updates to ALL visitors live!
    const realtimeChannel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public' },
        () => {
          // Re-fetch latest database state when any row changes
          refreshFromCloud();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
      supabase.removeChannel(realtimeChannel);
    };
  }, [refreshFromCloud]);

  /**
   * Centralized update function used by all admin tabs.
   * Performs optimistic update in memory, persists to Supabase Cloud,
   * and rolls back state on failure.
   */
  const updateStore = useCallback(
    async (updater: (prev: PortfolioStore) => PortfolioStore): Promise<void> => {
      setSaveStatus('saving');
      const prevStore = storeRef.current;
      const nextStore = updater(prevStore);

      // Optimistic in-memory update for fast UI
      storeRef.current = nextStore;
      setStoreState(nextStore);
      setEditCount((c) => c + 1);

      if (isSupabaseConfigured) {
        try {
          // Sync specific changed tables to Supabase Cloud
          await syncStoreToSupabase(prevStore, nextStore);
          // Only update offline cache on success
          savePortfolioStore(nextStore);
          setSaveStatus('saved');
          setLastSaveError(null);
        } catch (err: any) {
          console.error('[Storage] Supabase save failed. Rolling back:', err);
          // Rollback on failure!
          storeRef.current = prevStore;
          setStoreState(prevStore);
          savePortfolioStore(prevStore);
          setSaveStatus('error');
          const errMsg = err?.message || 'Failed to save changes to cloud database.';
          setLastSaveError(errMsg);
          throw new Error(errMsg);
        }
      } else {
        savePortfolioStore(nextStore);
        setSaveStatus('saved');
      }
    },
    []
  );

  /**
   * Directly sets the entire store (used by backup restore and factory reset).
   */
  const replaceStore = useCallback(
    async (newStore: PortfolioStore): Promise<void> => {
      setSaveStatus('saving');
      const prevStore = storeRef.current;
      const sanitized = sanitizeAndMerge(newStore);

      storeRef.current = sanitized;
      setStoreState(sanitized);

      if (isSupabaseConfigured) {
        try {
          await syncEntireStoreToSupabase(sanitized);
          savePortfolioStore(sanitized);
          setSaveStatus('saved');
          setLastSaveError(null);
        } catch (err: any) {
          console.error('[Storage] Supabase replace failed, rolling back:', err);
          storeRef.current = prevStore;
          setStoreState(prevStore);
          setSaveStatus('error');
          const errMsg = err?.message || 'Failed to sync replacement to cloud database.';
          setLastSaveError(errMsg);
          throw new Error(errMsg);
        }
      } else {
        savePortfolioStore(sanitized);
        setSaveStatus('saved');
      }
    },
    []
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
   * One-time "Import from this browser" Migration Helper
   */
  const importFromBrowserToCloud = useCallback(async (): Promise<{ success: boolean; message: string }> => {
    const {
      data: { session: activeSession }
    } = await supabase.auth.getSession();
    if (!isSupabaseConfigured || !activeSession) {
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
