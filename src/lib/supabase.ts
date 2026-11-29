/**
 * Robust, production-grade Supabase Cloud persistence layer for Saduni Ranasinghe Educator Portfolio.
 * Single source of truth: PostgreSQL Database + Supabase Storage + Supabase Auth.
 * NO fallback to defaults after initialization. Deleted items stay permanently deleted.
 */

import { createClient } from '@supabase/supabase-js';
import type {
  PortfolioStore,
  ProfileData,
  PhilosophyData,
  PillarItem,
  ExperienceItem,
  WorkItem,
  ResearchProposalData,
  SwotData,
  ArtifactItem,
  ReviewItem,
  ContactMessage
} from '../types';
import { DEFAULT_DATA } from '../defaultData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseUrl.includes('placeholder') &&
    supabaseUrl.startsWith('https://')
);

// Frontend Supabase client with public anon/publishable key
export const supabase = createClient(
  isSupabaseConfigured && supabaseUrl ? supabaseUrl : 'https://placeholder-portfolio.supabase.co',
  isSupabaseConfigured && supabaseAnonKey ? supabaseAnonKey : 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);

export const BUCKET_IMAGES = 'portfolio-images';
export const BUCKET_PDFS = 'portfolio-pdfs';

// ==========================================
// CLIENT-SIDE IMAGE COMPRESSION (CANVAS)
// ==========================================
export async function compressImageToBlob(
  file: File,
  maxWidth = 1000,
  quality = 0.75
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas rendering context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Canvas image conversion to blob failed'));
            }
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => reject(new Error('Image failed to decode'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

// Convert base64 dataUrl into Blob
export function dataUrlToBlob(dataUrl: string): Blob {
  const arr = dataUrl.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

// ==========================================
// SUPABASE STORAGE UPLOADS & DELETES
// ==========================================

export async function uploadImageToStorage(
  fileOrBlob: Blob | File,
  folder = 'general'
): Promise<string> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }

  // Validate size (max 5MB)
  if (fileOrBlob.size > 5 * 1024 * 1024) {
    throw new Error('Image size exceeds 5MB limit.');
  }

  const fileExt = 'jpg';
  const cleanFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
  const fileName = `${cleanFolder}/${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_IMAGES)
    .upload(fileName, fileOrBlob, {
      contentType: 'image/jpeg',
      cacheControl: '31536000',
      upsert: true
    });

  if (uploadError) {
    throw new Error(`Failed to upload image: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(BUCKET_IMAGES).getPublicUrl(fileName);
  return data.publicUrl;
}

export async function uploadPdfToStorage(
  fileOrBlob: Blob | File,
  originalFileName = 'document.pdf'
): Promise<string> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }

  // Validate size (max 15MB)
  if (fileOrBlob.size > 15 * 1024 * 1024) {
    throw new Error('PDF size exceeds 15MB limit.');
  }

  const cleanName = originalFileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${Date.now()}_${cleanName}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_PDFS)
    .upload(path, fileOrBlob, {
      contentType: 'application/pdf',
      cacheControl: '31536000',
      upsert: true
    });

  if (uploadError) {
    throw new Error(`Failed to upload PDF: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(BUCKET_PDFS).getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Permanently deletes a file from Supabase Storage if the URL belongs to our bucket.
 */
export async function deleteFileFromStorage(urlOrPath: string): Promise<void> {
  if (!urlOrPath || typeof urlOrPath !== 'string' || !isSupabaseConfigured) return;

  try {
    if (urlOrPath.includes(BUCKET_IMAGES)) {
      const match = urlOrPath.match(new RegExp(`${BUCKET_IMAGES}/(.+)$`));
      if (match && match[1]) {
        const filePath = decodeURIComponent(match[1].split('?')[0]);
        await supabase.storage.from(BUCKET_IMAGES).remove([filePath]);
      }
    } else if (urlOrPath.includes(BUCKET_PDFS)) {
      const match = urlOrPath.match(new RegExp(`${BUCKET_PDFS}/(.+)$`));
      if (match && match[1]) {
        const filePath = decodeURIComponent(match[1].split('?')[0]);
        await supabase.storage.from(BUCKET_PDFS).remove([filePath]);
      }
    }
  } catch (err) {
    console.warn('[Storage] Could not delete file from bucket:', err);
  }
}

// ==========================================
// SUPABASE DATA FETCHING (NO DEFAULT RE-MERGE)
// ==========================================

/**
 * Loads portfolio data directly from Supabase Cloud.
 * If the database has records, deleted items stay deleted (empty arrays remain empty).
 * Only falls back to DEFAULT_DATA if the database is completely uninitialized (0 rows in profile).
 */
export async function fetchPortfolioFromSupabase(): Promise<PortfolioStore> {
  if (!isSupabaseConfigured) {
    return DEFAULT_DATA;
  }

  try {
    const [
      profileRes,
      philosophyRes,
      pillarsRes,
      photosRes,
      experienceRes,
      classesRes,
      researchRes,
      swotRes,
      artifactsRes,
      reviewsRes,
      messagesRes
    ] = await Promise.all([
      supabase.from('profile').select('*').eq('id', 1).maybeSingle(),
      supabase.from('philosophy').select('*').eq('id', 1).maybeSingle(),
      supabase.from('pillars').select('*').order('display_order', { ascending: true }),
      supabase.from('philosophy_photos').select('*').order('display_order', { ascending: true }),
      supabase.from('experience').select('*').order('display_order', { ascending: true }),
      supabase.from('classes').select('*').order('display_order', { ascending: true }),
      supabase.from('research').select('*').eq('id', 1).maybeSingle(),
      supabase.from('swot').select('*').order('display_order', { ascending: true }),
      supabase.from('artifacts').select('*').order('display_order', { ascending: true }),
      supabase.from('reviews').select('*').order('created_at', { ascending: false }),
      supabase.from('messages').select('*').order('created_at', { ascending: false })
    ]);

    // Check if the database has been initialized at all
    const profileRow = profileRes.data;
    if (!profileRow) {
      // Database has no profile row yet - return initial default data
      return DEFAULT_DATA;
    }

    // Profile (Respects empty strings and empty arrays - never reverts to default)
    const profile: ProfileData = {
      name: profileRow.name ?? '',
      tagline: profileRow.tagline ?? '',
      roles: Array.isArray(profileRow.roles) ? profileRow.roles : [],
      heroBio: profileRow.hero_bio ?? '',
      aboutBio: profileRow.about_bio ?? '',
      location: profileRow.location ?? '',
      phoneDisplay: profileRow.phone_display ?? '',
      whatsappNumber: profileRow.whatsapp_number ?? '',
      email: profileRow.email ?? '',
      portraitUrl: typeof profileRow.portrait_url === 'string' ? profileRow.portrait_url : '',
      portraitShape: profileRow.portrait_shape === 'arch' ? 'arch' : 'circle',
      portraitZoom: typeof profileRow.portrait_zoom === 'number' ? profileRow.portrait_zoom : 100,
      portraitOffsetY: typeof profileRow.portrait_offset_y === 'number' ? profileRow.portrait_offset_y : 0,
      stats: Array.isArray(profileRow.stats) ? profileRow.stats : [],
      socials: profileRow.socials || {
        facebook: '',
        whatsapp: '',
        youtube: '',
        linkedin: '',
        instagram: ''
      },
      cvPdfUrl: profileRow.cv_pdf_url ?? ''
    };

    // Philosophy
    const philRow = philosophyRes.data;
    const pillarsRows = pillarsRes.data || [];
    const photoRows = photosRes.data || [];

    const philosophy: PhilosophyData = {
      title: philRow?.title ?? '',
      subtitle: philRow?.subtitle ?? '',
      quote: philRow?.quote ?? '',
      quoteAuthor: philRow?.quote_author ?? '',
      approach: philRow?.approach ?? '',
      pillars: pillarsRows.map((p: any) => ({
        id: p.id,
        title: p.title ?? '',
        description: p.description ?? '',
        iconName: p.icon_name || 'BookOpen'
      })),
      photos: photoRows.map((ph: any) => ph.url).filter(Boolean)
    };

    // Experience (Respects deletions: empty list stays empty)
    const expRows = experienceRes.data || [];
    const experiences: ExperienceItem[] = expRows.map((exp: any) => ({
      id: exp.id,
      role: exp.role ?? '',
      institution: exp.institution ?? '',
      period: exp.period ?? '',
      location: exp.location ?? '',
      bullets: Array.isArray(exp.bullets) ? exp.bullets : [],
      images: Array.isArray(exp.images) ? exp.images : []
    }));

    // Classes / Works (Respects deletions: empty list stays empty)
    const classRows = classesRes.data || [];
    const works: WorkItem[] = classRows.map((c: any) => ({
      id: c.id,
      title: c.title ?? '',
      category: c.category || 'Theory Batches',
      schedule: c.schedule ?? '',
      description: c.description ?? '',
      images: Array.isArray(c.images) ? c.images : []
    }));

    // Research
    const resRow = researchRes.data;
    const research: ResearchProposalData = resRow
      ? {
          title: resRow.title ?? '',
          authors: resRow.authors ?? '',
          institution: resRow.institution ?? '',
          category: resRow.category ?? '',
          year: resRow.year ?? '',
          fileSize: resRow.file_size ?? '',
          abstract: resRow.abstract ?? '',
          methodology: resRow.methodology ?? '',
          findings: Array.isArray(resRow.findings) ? resRow.findings : [],
          pdfUrl: resRow.pdf_url ?? ''
        }
      : {
          title: '',
          authors: '',
          institution: '',
          category: '',
          year: '',
          fileSize: '',
          abstract: '',
          methodology: '',
          findings: [],
          pdfUrl: ''
        };

    // SWOT (Respects deletions: empty quadrant stays empty)
    const swotRows = swotRes.data || [];
    const swot: SwotData = {
      strengths: [],
      weaknesses: [],
      opportunities: [],
      threats: []
    };
    swotRows.forEach((row: any) => {
      const quad = row.quadrant as keyof SwotData;
      if (Array.isArray(swot[quad])) {
        swot[quad].push(row.text);
      }
    });

    // Artifacts (Respects deletions: empty list stays empty)
    const artRows = artifactsRes.data || [];
    const artifacts: ArtifactItem[] = artRows.map((art: any) => ({
      id: art.id,
      title: art.title ?? '',
      category: art.category ?? '',
      description: art.description ?? '',
      previewImage: art.preview_image_url ?? '',
      pdfKey: `pdf_artifact_${art.id}`,
      pdfUrl: art.pdf_url ?? '',
      fileName: art.file_name || `${(art.title || 'document').replace(/\s+/g, '_')}.pdf`,
      fileSize: art.file_size || 'PDF • 1.2 MB'
    }));

    // Reviews (Respects deletions)
    const revRows = reviewsRes.data || [];
    const reviews: ReviewItem[] = revRows.map((r: any) => ({
      id: r.id,
      name: r.name ?? '',
      role: r.role || 'Student',
      rating: Number(r.rating) || 5,
      text: r.text ?? '',
      approved: r.status === 'approved',
      status: r.status,
      date: r.created_at ? new Date(r.created_at).toISOString().split('T')[0] : ''
    }));

    // Messages
    const msgRows = messagesRes.data || [];
    const messages: ContactMessage[] = msgRows.map((m: any) => ({
      id: m.id,
      name: m.name ?? '',
      phone: m.phone ?? '',
      subject: m.subject ?? '',
      message: m.message ?? '',
      date: m.created_at ? new Date(m.created_at).toISOString().split('T')[0] : '',
      read: Boolean(m.is_read)
    }));

    return {
      adminPin: DEFAULT_DATA.adminPin,
      profile,
      philosophy,
      experiences,
      categories: DEFAULT_DATA.categories,
      works,
      research,
      swot,
      artifacts,
      reviews,
      messages
    };
  } catch (err) {
    console.error('[Supabase] Error fetching portfolio data:', err);
    throw err;
  }
}

// ==========================================
// TARGETED ADMIN DATA WRITES (RLS PROTECTED)
// ==========================================

export async function syncProfileToSupabase(profile: ProfileData): Promise<void> {
  const { error } = await supabase.from('profile').upsert({
    id: 1,
    name: profile.name,
    tagline: profile.tagline,
    roles: profile.roles,
    hero_bio: profile.heroBio,
    about_bio: profile.aboutBio,
    location: profile.location,
    phone_display: profile.phoneDisplay,
    whatsapp_number: profile.whatsappNumber,
    email: profile.email,
    portrait_url: profile.portraitUrl,
    portrait_shape: profile.portraitShape,
    portrait_zoom: profile.portraitZoom,
    portrait_offset_y: profile.portraitOffsetY,
    stats: profile.stats,
    socials: profile.socials,
    cv_pdf_url: profile.cvPdfUrl || '',
    updated_at: new Date().toISOString()
  });
  if (error) throw error;
}

export async function syncPhilosophyToSupabase(philosophy: PhilosophyData): Promise<void> {
  // 1. Philosophy main row
  const { error: philErr } = await supabase.from('philosophy').upsert({
    id: 1,
    title: philosophy.title,
    subtitle: philosophy.subtitle,
    quote: philosophy.quote,
    quote_author: philosophy.quoteAuthor,
    approach: philosophy.approach,
    updated_at: new Date().toISOString()
  });
  if (philErr) throw philErr;

  // 2. Pillars
  await supabase.from('pillars').delete().neq('id', '___keep_none___');
  if (philosophy.pillars.length > 0) {
    const pillarRows = philosophy.pillars.map((p, idx) => ({
      id: p.id || `p${idx + 1}`,
      title: p.title,
      description: p.description,
      icon_name: p.iconName,
      display_order: idx + 1,
      updated_at: new Date().toISOString()
    }));
    const { error: pilErr } = await supabase.from('pillars').insert(pillarRows);
    if (pilErr) throw pilErr;
  }

  // 3. Photos
  await supabase.from('philosophy_photos').delete().neq('id', '___keep_none___');
  if (philosophy.photos.length > 0) {
    const photoRows = philosophy.photos.map((url, idx) => ({
      id: `ph_${idx + 1}`,
      url,
      display_order: idx + 1
    }));
    const { error: phErr } = await supabase.from('philosophy_photos').insert(photoRows);
    if (phErr) throw phErr;
  }
}

export async function syncExperienceToSupabase(
  prevList: ExperienceItem[],
  nextList: ExperienceItem[]
): Promise<void> {
  // 1. Delete removed items
  const nextIds = new Set(nextList.map((e) => e.id));
  const toDelete = prevList.filter((e) => !nextIds.has(e.id));
  for (const del of toDelete) {
    (del.images || []).forEach((img) => deleteFileFromStorage(img));
    const { error } = await supabase.from('experience').delete().eq('id', del.id);
    if (error) throw error;
  }

  // 2. Upsert current items with updated order
  if (nextList.length > 0) {
    const rows = nextList.map((exp, idx) => ({
      id: exp.id,
      role: exp.role,
      institution: exp.institution,
      period: exp.period,
      location: exp.location,
      bullets: exp.bullets || [],
      images: exp.images || [],
      display_order: idx + 1,
      updated_at: new Date().toISOString()
    }));
    const { error } = await supabase.from('experience').upsert(rows);
    if (error) throw error;
  }
}

export async function syncClassesToSupabase(
  prevList: WorkItem[],
  nextList: WorkItem[]
): Promise<void> {
  // 1. Delete removed classes
  const nextIds = new Set(nextList.map((w) => w.id));
  const toDelete = prevList.filter((w) => !nextIds.has(w.id));
  for (const del of toDelete) {
    (del.images || []).forEach((img) => deleteFileFromStorage(img));
    const { error } = await supabase.from('classes').delete().eq('id', del.id);
    if (error) throw error;
  }

  // 2. Upsert current classes with updated order
  if (nextList.length > 0) {
    const rows = nextList.map((w, idx) => ({
      id: w.id,
      title: w.title,
      category: w.category,
      schedule: w.schedule,
      description: w.description,
      images: w.images || [],
      display_order: idx + 1,
      updated_at: new Date().toISOString()
    }));
    const { error } = await supabase.from('classes').upsert(rows);
    if (error) throw error;
  }
}

export async function syncResearchToSupabase(research: ResearchProposalData): Promise<void> {
  const { error } = await supabase.from('research').upsert({
    id: 1,
    title: research.title,
    authors: research.authors,
    institution: research.institution,
    category: research.category,
    year: research.year,
    file_size: research.fileSize,
    abstract: research.abstract,
    methodology: research.methodology,
    findings: research.findings || [],
    pdf_url: research.pdfUrl || '',
    updated_at: new Date().toISOString()
  });
  if (error) throw error;
}

export async function syncSwotToSupabase(swot: SwotData): Promise<void> {
  // Clear existing SWOT rows to ensure clean sync without ghost items
  await supabase.from('swot').delete().neq('id', '___keep_none___');
  const rows: any[] = [];
  (['strengths', 'weaknesses', 'opportunities', 'threats'] as const).forEach((quadrant) => {
    (swot[quadrant] || []).forEach((text, idx) => {
      rows.push({
        id: `swot_${quadrant}_${idx + 1}`,
        quadrant,
        text,
        display_order: idx + 1
      });
    });
  });
  if (rows.length > 0) {
    const { error } = await supabase.from('swot').insert(rows);
    if (error) throw error;
  }
}

export async function syncArtifactsToSupabase(
  prevList: ArtifactItem[],
  nextList: ArtifactItem[]
): Promise<void> {
  // 1. Delete removed artifacts
  const nextIds = new Set(nextList.map((a) => a.id));
  const toDelete = prevList.filter((a) => !nextIds.has(a.id));
  for (const del of toDelete) {
    if (del.previewImage) deleteFileFromStorage(del.previewImage);
    if (del.pdfUrl) deleteFileFromStorage(del.pdfUrl);
    const { error } = await supabase.from('artifacts').delete().eq('id', del.id);
    if (error) throw error;
  }

  // 2. Upsert current artifacts with updated order
  if (nextList.length > 0) {
    const rows = nextList.map((art, idx) => ({
      id: art.id,
      title: art.title,
      category: art.category,
      description: art.description,
      preview_image_url: art.previewImage || '',
      pdf_url: art.pdfUrl || '',
      file_name: art.fileName || `${art.title.replace(/\s+/g, '_')}.pdf`,
      file_size: art.fileSize || 'PDF • 1.2 MB',
      display_order: idx + 1,
      updated_at: new Date().toISOString()
    }));
    const { error } = await supabase.from('artifacts').upsert(rows);
    if (error) throw error;
  }
}

export async function syncReviewsToSupabase(
  prevList: ReviewItem[],
  nextList: ReviewItem[]
): Promise<void> {
  // 1. Delete removed reviews
  const nextIds = new Set(nextList.map((r) => r.id));
  const toDelete = prevList.filter((r) => !nextIds.has(r.id));
  for (const del of toDelete) {
    const { error } = await supabase.from('reviews').delete().eq('id', del.id);
    if (error) throw error;
  }

  // 2. Upsert updated or new reviews
  for (const r of nextList) {
    const prev = prevList.find((p) => p.id === r.id);
    if (!prev || JSON.stringify(prev) !== JSON.stringify(r)) {
      const { error } = await supabase.from('reviews').upsert({
        id: r.id,
        name: r.name,
        role: r.role,
        rating: r.rating,
        text: r.text,
        status: r.approved ? 'approved' : 'pending',
        created_at: r.date ? new Date(r.date).toISOString() : new Date().toISOString()
      });
      if (error) throw error;
    }
  }
}

export async function syncSingleReviewStatus(reviewId: string, approved: boolean): Promise<void> {
  const { error } = await supabase
    .from('reviews')
    .update({ status: approved ? 'approved' : 'pending' })
    .eq('id', reviewId);
  if (error) throw error;
}

export async function deleteReviewFromSupabase(reviewId: string): Promise<void> {
  const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
  if (error) throw error;
}

export async function syncMessagesToSupabase(
  prevList: ContactMessage[],
  nextList: ContactMessage[]
): Promise<void> {
  // 1. Delete removed messages
  const nextIds = new Set(nextList.map((m) => m.id));
  const toDelete = prevList.filter((m) => !nextIds.has(m.id));
  for (const del of toDelete) {
    const { error } = await supabase.from('messages').delete().eq('id', del.id);
    if (error) throw error;
  }

  // 2. Update read status for changed messages
  for (const m of nextList) {
    const prev = prevList.find((p) => p.id === m.id);
    if (prev && prev.read !== m.read) {
      const { error } = await supabase.from('messages').update({ is_read: m.read }).eq('id', m.id);
      if (error) throw error;
    }
  }
}

export async function syncSingleMessageReadStatus(messageId: string, isRead: boolean): Promise<void> {
  const { error } = await supabase
    .from('messages')
    .update({ is_read: isRead })
    .eq('id', messageId);
  if (error) throw error;
}

export async function deleteMessageFromSupabase(messageId: string): Promise<void> {
  const { error } = await supabase.from('messages').delete().eq('id', messageId);
  if (error) throw error;
}

// ==========================================
// TARGETED DIFF-BASED CLOUD SYNCHRONIZER
// ==========================================

export async function syncStoreToSupabase(
  prevStore: PortfolioStore,
  nextStore: PortfolioStore
): Promise<void> {
  if (!isSupabaseConfigured) return;

  // Verify active session with Supabase client directly
  const {
    data: { session }
  } = await supabase.auth.getSession();
  if (!session) {
    throw new Error('You are not logged in. Please log in to the Admin Studio to save changes to the cloud.');
  }

  const tasks: Promise<any>[] = [];

  // 1. Profile
  if (JSON.stringify(prevStore.profile) !== JSON.stringify(nextStore.profile)) {
    // Delete old portrait from storage if replaced or cleared
    if (prevStore.profile.portraitUrl && prevStore.profile.portraitUrl !== nextStore.profile.portraitUrl) {
      deleteFileFromStorage(prevStore.profile.portraitUrl);
    }
    // Delete old CV from storage if replaced or cleared
    if (prevStore.profile.cvPdfUrl && prevStore.profile.cvPdfUrl !== nextStore.profile.cvPdfUrl) {
      deleteFileFromStorage(prevStore.profile.cvPdfUrl);
    }
    tasks.push(syncProfileToSupabase(nextStore.profile));
  }

  // 2. Philosophy
  if (JSON.stringify(prevStore.philosophy) !== JSON.stringify(nextStore.philosophy)) {
    prevStore.philosophy.photos.forEach((ph) => {
      if (!nextStore.philosophy.photos.includes(ph)) {
        deleteFileFromStorage(ph);
      }
    });
    tasks.push(syncPhilosophyToSupabase(nextStore.philosophy));
  }

  // 3. Experience
  if (JSON.stringify(prevStore.experiences) !== JSON.stringify(nextStore.experiences)) {
    tasks.push(syncExperienceToSupabase(prevStore.experiences, nextStore.experiences));
  }

  // 4. Classes / Works
  if (JSON.stringify(prevStore.works) !== JSON.stringify(nextStore.works)) {
    tasks.push(syncClassesToSupabase(prevStore.works, nextStore.works));
  }

  // 5. Research
  if (JSON.stringify(prevStore.research) !== JSON.stringify(nextStore.research)) {
    if (prevStore.research.pdfUrl && prevStore.research.pdfUrl !== nextStore.research.pdfUrl) {
      deleteFileFromStorage(prevStore.research.pdfUrl);
    }
    tasks.push(syncResearchToSupabase(nextStore.research));
  }

  // 6. SWOT
  if (JSON.stringify(prevStore.swot) !== JSON.stringify(nextStore.swot)) {
    tasks.push(syncSwotToSupabase(nextStore.swot));
  }

  // 7. Artifacts
  if (JSON.stringify(prevStore.artifacts) !== JSON.stringify(nextStore.artifacts)) {
    tasks.push(syncArtifactsToSupabase(prevStore.artifacts, nextStore.artifacts));
  }

  // 8. Reviews
  if (JSON.stringify(prevStore.reviews) !== JSON.stringify(nextStore.reviews)) {
    tasks.push(syncReviewsToSupabase(prevStore.reviews, nextStore.reviews));
  }

  // 9. Messages
  if (JSON.stringify(prevStore.messages) !== JSON.stringify(nextStore.messages)) {
    tasks.push(syncMessagesToSupabase(prevStore.messages, nextStore.messages));
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
}

/**
 * Full store sync for one-time JSON backup restore or browser migration
 */
export async function syncEntireStoreToSupabase(store: PortfolioStore): Promise<void> {
  const emptyPrev: PortfolioStore = {
    ...DEFAULT_DATA,
    experiences: [],
    works: [],
    artifacts: [],
    reviews: [],
    messages: []
  };
  await syncStoreToSupabase(emptyPrev, store);
}

// ==========================================
// PUBLIC SUBMISSION HELPERS (WITH SPAM CHECK)
// ==========================================
export async function submitPublicReview(data: {
  name: string;
  role: string;
  rating: number;
  text: string;
  honeypot?: string;
}): Promise<void> {
  if (data.honeypot && data.honeypot.trim()) {
    return;
  }

  if (!data.name || data.name.trim().length < 2) {
    throw new Error('Please enter a valid name (at least 2 characters).');
  }
  if (!data.text || data.text.trim().length < 5) {
    throw new Error('Please share a review message of at least 5 characters.');
  }
  if (data.rating < 1 || data.rating > 5) {
    throw new Error('Rating must be between 1 and 5 stars.');
  }

  const { error } = await supabase.from('reviews').insert({
    name: data.name.trim(),
    role: data.role.trim() || 'Student',
    rating: data.rating,
    text: data.text.trim(),
    status: 'pending'
  });

  if (error) {
    throw new Error(error.message || 'Failed to submit review.');
  }
}

export async function submitContactMessage(data: {
  name: string;
  phone: string;
  subject?: string;
  message: string;
  honeypot?: string;
}): Promise<void> {
  if (data.honeypot && data.honeypot.trim()) {
    return;
  }

  if (!data.name || data.name.trim().length < 2) {
    throw new Error('Please enter a valid name.');
  }
  if (!data.message || data.message.trim().length < 5) {
    throw new Error('Please enter an inquiry message (at least 5 characters).');
  }

  const phoneDigits = (data.phone || '').replace(/\D/g, '');
  if (phoneDigits.length < 9) {
    throw new Error('Please provide a valid phone number with at least 9 digits.');
  }

  const { error } = await supabase.from('messages').insert({
    name: data.name.trim(),
    phone: data.phone.trim(),
    subject: data.subject?.trim() || 'General Inquiry',
    message: data.message.trim(),
    is_read: false
  });

  if (error) {
    throw new Error(error.message || 'Failed to send message.');
  }
}
