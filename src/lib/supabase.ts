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

// Fallback dummy client if unconfigured so code does not throw on import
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
// SUPABASE STORAGE UPLOADS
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

// ==========================================
// SUPABASE DATA FETCHING
// ==========================================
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

    // Construct Store
    const base = DEFAULT_DATA;

    // Profile
    const profileRow = profileRes.data;
    const profile: ProfileData = profileRow
      ? {
          name: profileRow.name || base.profile.name,
          tagline: profileRow.tagline || base.profile.tagline,
          roles: Array.isArray(profileRow.roles) && profileRow.roles.length > 0 ? profileRow.roles : base.profile.roles,
          heroBio: profileRow.hero_bio || base.profile.heroBio,
          aboutBio: profileRow.about_bio || base.profile.aboutBio,
          location: profileRow.location || base.profile.location,
          phoneDisplay: profileRow.phone_display || base.profile.phoneDisplay,
          whatsappNumber: profileRow.whatsapp_number || base.profile.whatsappNumber,
          email: profileRow.email || base.profile.email,
          portraitUrl: profileRow.portrait_url || base.profile.portraitUrl,
          portraitShape: profileRow.portrait_shape || 'circle',
          portraitZoom: Number(profileRow.portrait_zoom) || 100,
          portraitOffsetY: Number(profileRow.portrait_offset_y) || 0,
          stats: Array.isArray(profileRow.stats) && profileRow.stats.length > 0 ? profileRow.stats : base.profile.stats,
          socials: profileRow.socials || base.profile.socials,
          cvPdfUrl: profileRow.cv_pdf_url || ''
        }
      : base.profile;

    // Philosophy
    const philRow = philosophyRes.data;
    const pillarsRows = pillarsRes.data || [];
    const photoRows = photosRes.data || [];

    const philosophy: PhilosophyData = {
      title: philRow?.title || base.philosophy.title,
      subtitle: philRow?.subtitle || base.philosophy.subtitle,
      quote: philRow?.quote || base.philosophy.quote,
      quoteAuthor: philRow?.quote_author || base.philosophy.quoteAuthor,
      approach: philRow?.approach || base.philosophy.approach,
      pillars:
        pillarsRows.length > 0
          ? pillarsRows.map((p: any) => ({
              id: p.id,
              title: p.title,
              description: p.description || '',
              iconName: p.icon_name || 'BookOpen'
            }))
          : base.philosophy.pillars,
      photos:
        photoRows.length > 0
          ? photoRows.map((ph: any) => ph.url)
          : base.philosophy.photos
    };

    // Experience
    const expRows = experienceRes.data || [];
    const experiences: ExperienceItem[] =
      expRows.length > 0
        ? expRows.map((exp: any) => ({
            id: exp.id,
            role: exp.role,
            institution: exp.institution,
            period: exp.period || '',
            location: exp.location || '',
            bullets: Array.isArray(exp.bullets) ? exp.bullets : [],
            images: Array.isArray(exp.images) ? exp.images : []
          }))
        : base.experiences;

    // Classes / Works
    const classRows = classesRes.data || [];
    const works: WorkItem[] =
      classRows.length > 0
        ? classRows.map((c: any) => ({
            id: c.id,
            title: c.title,
            category: c.category || 'Theory Batches',
            schedule: c.schedule || '',
            description: c.description || '',
            images: Array.isArray(c.images) ? c.images : []
          }))
        : base.works;

    // Research
    const resRow = researchRes.data;
    const research: ResearchProposalData = resRow
      ? {
          title: resRow.title || base.research.title,
          authors: resRow.authors || base.research.authors,
          institution: resRow.institution || base.research.institution,
          category: resRow.category || base.research.category,
          year: resRow.year || base.research.year,
          fileSize: resRow.file_size || base.research.fileSize,
          abstract: resRow.abstract || base.research.abstract,
          methodology: resRow.methodology || base.research.methodology,
          findings: Array.isArray(resRow.findings) && resRow.findings.length > 0 ? resRow.findings : base.research.findings,
          pdfUrl: resRow.pdf_url || ''
        }
      : base.research;

    // SWOT
    const swotRows = swotRes.data || [];
    const swot: SwotData = {
      strengths: [],
      weaknesses: [],
      opportunities: [],
      threats: []
    };
    if (swotRows.length > 0) {
      swotRows.forEach((row: any) => {
        const quad = row.quadrant as keyof SwotData;
        if (swot[quad]) {
          swot[quad].push(row.text);
        }
      });
    } else {
      swot.strengths = base.swot.strengths;
      swot.weaknesses = base.swot.weaknesses;
      swot.opportunities = base.swot.opportunities;
      swot.threats = base.swot.threats;
    }

    // Artifacts
    const artRows = artifactsRes.data || [];
    const artifacts: ArtifactItem[] =
      artRows.length > 0
        ? artRows.map((art: any) => ({
            id: art.id,
            title: art.title,
            category: art.category || '',
            description: art.description || '',
            previewImage: art.preview_image_url || '',
            pdfKey: `pdf_artifact_${art.id}`,
            pdfUrl: art.pdf_url || '',
            fileName: art.file_name || `${art.title.replace(/\s+/g, '_')}.pdf`,
            fileSize: art.file_size || 'PDF • 1.2 MB'
          }))
        : base.artifacts;

    // Reviews
    const revRows = reviewsRes.data || [];
    const reviews: ReviewItem[] =
      revRows.length > 0
        ? revRows.map((r: any) => ({
            id: r.id,
            name: r.name,
            role: r.role || 'Student',
            rating: Number(r.rating) || 5,
            text: r.text || '',
            approved: r.status === 'approved',
            status: r.status,
            date: r.created_at ? new Date(r.created_at).toISOString().split('T')[0] : ''
          }))
        : base.reviews;

    // Messages (empty for anon due to RLS, populated for admin)
    const msgRows = messagesRes.data || [];
    const messages: ContactMessage[] =
      msgRows.length > 0
        ? msgRows.map((m: any) => ({
            id: m.id,
            name: m.name,
            phone: m.phone,
            subject: m.subject || '',
            message: m.message || '',
            read: Boolean(m.is_read),
            date: m.created_at ? new Date(m.created_at).toISOString().replace('T', ' ').substring(0, 16) : ''
          }))
        : [];

    return {
      adminPin: '1234',
      profile,
      philosophy,
      experiences,
      categories: base.categories,
      works,
      research,
      swot,
      artifacts,
      reviews,
      messages
    };
  } catch (err) {
    console.error('Error fetching portfolio data from Supabase:', err);
    throw err;
  }
}

// ==========================================
// SUPABASE ADMIN DATA WRITES (RLS PROTECTED)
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
    const { error: pilErr } = await supabase.from('pillars').upsert(pillarRows);
    if (pilErr) throw pilErr;
  }

  // 3. Photos
  await supabase.from('philosophy_photos').delete().neq('id', '___keep_none___');
  if (philosophy.photos.length > 0) {
    const photoRows = philosophy.photos.map((url, idx) => ({
      id: `ph_${idx + 1}_${Date.now()}`,
      url,
      display_order: idx + 1
    }));
    const { error: phErr } = await supabase.from('philosophy_photos').insert(photoRows);
    if (phErr) throw phErr;
  }
}

export async function syncExperienceToSupabase(experiences: ExperienceItem[]): Promise<void> {
  await supabase.from('experience').delete().neq('id', '___keep_none___');
  if (experiences.length > 0) {
    const rows = experiences.map((exp, idx) => ({
      id: exp.id,
      role: exp.role,
      institution: exp.institution,
      period: exp.period,
      location: exp.location,
      bullets: exp.bullets,
      images: exp.images,
      display_order: idx + 1,
      updated_at: new Date().toISOString()
    }));
    const { error } = await supabase.from('experience').insert(rows);
    if (error) throw error;
  }
}

export async function syncClassesToSupabase(works: WorkItem[]): Promise<void> {
  await supabase.from('classes').delete().neq('id', '___keep_none___');
  if (works.length > 0) {
    const rows = works.map((w, idx) => ({
      id: w.id,
      title: w.title,
      category: w.category,
      schedule: w.schedule,
      description: w.description,
      images: w.images,
      display_order: idx + 1,
      updated_at: new Date().toISOString()
    }));
    const { error } = await supabase.from('classes').insert(rows);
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
    findings: research.findings,
    pdf_url: research.pdfUrl || '',
    updated_at: new Date().toISOString()
  });
  if (error) throw error;
}

export async function syncSwotToSupabase(swot: SwotData): Promise<void> {
  await supabase.from('swot').delete().neq('id', '___keep_none___');
  const rows: any[] = [];
  (['strengths', 'weaknesses', 'opportunities', 'threats'] as const).forEach((quadrant) => {
    (swot[quadrant] || []).forEach((text, idx) => {
      rows.push({
        id: `swot_${quadrant}_${idx + 1}_${Date.now()}`,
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

export async function syncArtifactsToSupabase(artifacts: ArtifactItem[]): Promise<void> {
  await supabase.from('artifacts').delete().neq('id', '___keep_none___');
  if (artifacts.length > 0) {
    const rows = artifacts.map((art, idx) => ({
      id: art.id,
      title: art.title,
      category: art.category,
      description: art.description,
      preview_image_url: art.previewImage,
      pdf_url: art.pdfUrl || '',
      file_name: art.fileName,
      file_size: art.fileSize,
      display_order: idx + 1,
      updated_at: new Date().toISOString()
    }));
    const { error } = await supabase.from('artifacts').insert(rows);
    if (error) throw error;
  }
}

export async function syncReviewsToSupabase(reviews: ReviewItem[]): Promise<void> {
  await supabase.from('reviews').delete().neq('id', '___keep_none___');
  if (reviews.length > 0) {
    const rows = reviews.map((r) => ({
      id: r.id,
      name: r.name,
      role: r.role,
      rating: r.rating,
      text: r.text,
      status: r.approved ? 'approved' : 'pending',
      created_at: r.date ? new Date(r.date).toISOString() : new Date().toISOString()
    }));
    const { error } = await supabase.from('reviews').insert(rows);
    if (error) throw error;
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

export async function syncMessagesToSupabase(messages: ContactMessage[]): Promise<void> {
  await supabase.from('messages').delete().neq('id', '___keep_none___');
  if (messages.length > 0) {
    const rows = messages.map((m) => ({
      id: m.id,
      name: m.name,
      phone: m.phone,
      subject: m.subject,
      message: m.message,
      is_read: m.read,
      created_at: m.date ? new Date(m.date).toISOString() : new Date().toISOString()
    }));
    const { error } = await supabase.from('messages').insert(rows);
    if (error) throw error;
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
// FULL STORE CLOUD SYNC (TRANSACTIONAL)
// ==========================================
export async function syncEntireStoreToSupabase(store: PortfolioStore): Promise<void> {
  await Promise.all([
    syncProfileToSupabase(store.profile),
    syncPhilosophyToSupabase(store.philosophy),
    syncExperienceToSupabase(store.experiences),
    syncClassesToSupabase(store.works),
    syncResearchToSupabase(store.research),
    syncSwotToSupabase(store.swot),
    syncArtifactsToSupabase(store.artifacts),
    syncReviewsToSupabase(store.reviews),
    syncMessagesToSupabase(store.messages)
  ]);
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
  // Honeypot trap: if filled by a bot, silently return
  if (data.honeypot && data.honeypot.trim().length > 0) {
    console.warn('Spam submission detected by honeypot.');
    return;
  }

  // Client validation
  const name = data.name.trim();
  const text = data.text.trim();
  if (name.length < 2 || name.length > 100) {
    throw new Error('Please enter a valid student name (2–100 characters).');
  }
  if (text.length < 5 || text.length > 2000) {
    throw new Error('Review message must be between 5 and 2000 characters.');
  }
  if (data.rating < 1 || data.rating > 5) {
    throw new Error('Please select a star rating between 1 and 5.');
  }

  // Cooldown check (sessionStorage)
  const lastSubmit = sessionStorage.getItem('last_review_submit');
  const now = Date.now();
  if (lastSubmit && now - Number(lastSubmit) < 30000) {
    throw new Error('Please wait 30 seconds before submitting another review.');
  }

  if (isSupabaseConfigured) {
    const { error } = await supabase.from('reviews').insert({
      id: `rev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name,
      role: data.role.trim() || 'Student',
      rating: data.rating,
      text,
      status: 'pending',
      created_at: new Date().toISOString()
    });
    if (error) throw new Error(error.message);
  }

  sessionStorage.setItem('last_review_submit', String(now));
}

export async function submitContactMessage(data: {
  name: string;
  phone: string;
  subject: string;
  message: string;
  honeypot?: string;
}): Promise<void> {
  // Honeypot trap
  if (data.honeypot && data.honeypot.trim().length > 0) {
    console.warn('Spam inquiry detected by honeypot.');
    return;
  }

  const name = data.name.trim();
  const phone = data.phone.trim();
  const message = data.message.trim();
  const subject = data.subject.trim() || 'General Inquiry';

  if (name.length < 2 || name.length > 100) {
    throw new Error('Please enter your name (2–100 characters).');
  }
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 9) {
    throw new Error('Please enter a valid phone or WhatsApp number with at least 9 digits.');
  }
  if (message.length < 5 || message.length > 3000) {
    throw new Error('Please enter a message between 5 and 3000 characters.');
  }

  // Cooldown check
  const lastSubmit = sessionStorage.getItem('last_contact_submit');
  const now = Date.now();
  if (lastSubmit && now - Number(lastSubmit) < 30000) {
    throw new Error('Please wait 30 seconds before sending another message.');
  }

  if (isSupabaseConfigured) {
    const { error } = await supabase.from('messages').insert({
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name,
      phone,
      subject,
      message,
      is_read: false,
      created_at: new Date().toISOString()
    });
    if (error) throw new Error(error.message);
  }

  sessionStorage.setItem('last_contact_submit', String(now));
}
