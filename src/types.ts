export interface StatItem {
  id: string;
  value: string;
  label: string;
}

export interface SocialLinks {
  facebook: string;
  whatsapp: string;
  youtube: string;
  linkedin: string;
  instagram: string;
}

export interface ProfileData {
  name: string;
  tagline: string;
  roles: string[];
  heroBio: string;
  aboutBio: string;
  location: string;
  phoneDisplay: string;
  whatsappNumber: string;
  email: string;
  portraitUrl: string;
  portraitShape: 'circle' | 'arch';
  portraitZoom: number;
  portraitOffsetY: number;
  stats: StatItem[];
  socials: SocialLinks;
  cvPdfUrl?: string;
}

export interface PillarItem {
  id: string;
  title: string;
  description: string;
  iconName: 'BookOpen' | 'Target' | 'Sparkles' | 'GraduationCap' | 'Award' | 'Compass';
}

export interface PhilosophyData {
  title: string;
  subtitle: string;
  quote: string;
  quoteAuthor: string;
  approach: string;
  pillars: PillarItem[];
  photos: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  institution: string;
  period: string;
  location: string;
  bullets: string[];
  images: string[];
}

export interface WorkItem {
  id: string;
  title: string;
  category: string;
  schedule: string;
  description: string;
  images: string[];
}

export interface ResearchProposalData {
  title: string;
  authors: string;
  institution: string;
  category: string;
  year: string;
  fileSize: string;
  abstract: string;
  methodology: string;
  findings: string[];
  pdfUrl?: string;
}

export interface SwotData {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface ArtifactItem {
  id: string;
  title: string;
  category: string;
  description: string;
  previewImage: string;
  pdfKey: string;
  pdfUrl?: string;
  fileName: string;
  fileSize: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  rating: number;
  text: string;
  approved: boolean;
  status?: 'pending' | 'approved';
  date: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  date: string;
  read: boolean;
}

export interface PortfolioStore {
  adminPin?: string;
  profile: ProfileData;
  philosophy: PhilosophyData;
  experiences: ExperienceItem[];
  categories: string[];
  works: WorkItem[];
  research: ResearchProposalData;
  swot: SwotData;
  artifacts: ArtifactItem[];
  reviews: ReviewItem[];
  messages: ContactMessage[];
}
