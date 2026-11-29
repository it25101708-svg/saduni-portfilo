-- ==============================================================================
-- SADUNI RANASINGHE EDUCATOR PORTFOLIO: SUPABASE CLOUD DATABASE MIGRATION
-- Single source of truth for portfolio content, auth, and media storage
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. DROP TABLES IF RE-RUNNING (CASCADE)
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS artifacts CASCADE;
DROP TABLE IF EXISTS swot CASCADE;
DROP TABLE IF EXISTS research CASCADE;
DROP TABLE IF EXISTS classes CASCADE;
DROP TABLE IF EXISTS experience CASCADE;
DROP TABLE IF EXISTS philosophy_photos CASCADE;
DROP TABLE IF EXISTS pillars CASCADE;
DROP TABLE IF EXISTS philosophy CASCADE;
DROP TABLE IF EXISTS profile CASCADE;

-- ==============================================================================
-- 3. SCHEMA CREATION
-- ==============================================================================

-- PROFILE (Single Row: id = 1)
CREATE TABLE profile (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name text NOT NULL,
  tagline text DEFAULT '',
  roles text[] DEFAULT ARRAY[]::text[],
  hero_bio text DEFAULT '',
  about_bio text DEFAULT '',
  location text DEFAULT '',
  phone_display text DEFAULT '',
  whatsapp_number text DEFAULT '',
  email text DEFAULT '',
  portrait_url text DEFAULT '',
  portrait_shape text DEFAULT 'circle' CHECK (portrait_shape IN ('circle', 'arch')),
  portrait_zoom numeric DEFAULT 100,
  portrait_offset_y numeric DEFAULT 0,
  stats jsonb DEFAULT '[]'::jsonb,
  socials jsonb DEFAULT '{}'::jsonb,
  cv_pdf_url text DEFAULT '',
  updated_at timestamptz DEFAULT now()
);

-- PHILOSOPHY (Single Row: id = 1)
CREATE TABLE philosophy (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  title text NOT NULL,
  subtitle text DEFAULT '',
  quote text DEFAULT '',
  quote_author text DEFAULT '',
  approach text DEFAULT '',
  updated_at timestamptz DEFAULT now()
);

-- PILLARS (Ordered items)
CREATE TABLE pillars (
  id text PRIMARY KEY,
  title text NOT NULL,
  description text DEFAULT '',
  icon_name text DEFAULT 'BookOpen',
  display_order integer DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- PHILOSOPHY PHOTOS
CREATE TABLE philosophy_photos (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  url text NOT NULL,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- ACADEMIC & PROFESSIONAL EXPERIENCE
CREATE TABLE experience (
  id text PRIMARY KEY,
  role text NOT NULL,
  institution text NOT NULL,
  period text DEFAULT '',
  location text DEFAULT '',
  bullets text[] DEFAULT ARRAY[]::text[],
  images text[] DEFAULT ARRAY[]::text[],
  display_order integer DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- CLASSES & WORK OFFERINGS
CREATE TABLE classes (
  id text PRIMARY KEY,
  title text NOT NULL,
  category text DEFAULT 'Theory Batches',
  schedule text DEFAULT '',
  description text DEFAULT '',
  images text[] DEFAULT ARRAY[]::text[],
  display_order integer DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- RESEARCH PROPOSAL (Single Row: id = 1)
CREATE TABLE research (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  title text NOT NULL,
  authors text DEFAULT '',
  institution text DEFAULT '',
  category text DEFAULT '',
  year text DEFAULT '',
  file_size text DEFAULT '',
  abstract text DEFAULT '',
  methodology text DEFAULT '',
  findings text[] DEFAULT ARRAY[]::text[],
  pdf_url text DEFAULT '',
  updated_at timestamptz DEFAULT now()
);

-- SWOT ANALYSIS MATRIX
CREATE TABLE swot (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  quadrant text NOT NULL CHECK (quadrant IN ('strengths', 'weaknesses', 'opportunities', 'threats')),
  text text NOT NULL,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- PEDAGOGICAL ARTIFACTS
CREATE TABLE artifacts (
  id text PRIMARY KEY,
  title text NOT NULL,
  category text DEFAULT '',
  description text DEFAULT '',
  preview_image_url text DEFAULT '',
  pdf_url text DEFAULT '',
  file_name text DEFAULT '',
  file_size text DEFAULT '',
  display_order integer DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- STUDENT REVIEWS & TESTIMONIALS
CREATE TABLE reviews (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name text NOT NULL,
  role text DEFAULT 'Student',
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  text text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved')),
  created_at timestamptz DEFAULT now()
);

-- CONTACT & INBOX INQUIRIES
CREATE TABLE messages (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name text NOT NULL,
  phone text NOT NULL,
  subject text DEFAULT '',
  message text NOT NULL,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE philosophy ENABLE ROW LEVEL SECURITY;
ALTER TABLE pillars ENABLE ROW LEVEL SECURITY;
ALTER TABLE philosophy_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE research ENABLE ROW LEVEL SECURITY;
ALTER TABLE swot ENABLE ROW LEVEL SECURITY;
ALTER TABLE artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- PUBLIC READ ACCESS FOR PUBLIC SECTIONS (anon + authenticated)
CREATE POLICY "Public Read Profile" ON profile FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public Read Philosophy" ON philosophy FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public Read Pillars" ON pillars FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public Read Philosophy Photos" ON philosophy_photos FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public Read Experience" ON experience FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public Read Classes" ON classes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public Read Research" ON research FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public Read SWOT" ON swot FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public Read Artifacts" ON artifacts FOR SELECT TO anon, authenticated USING (true);

-- REVIEWS READ ACCESS: Public can only see APPROVED reviews; Admin can see ALL
CREATE POLICY "Public Read Approved Reviews" ON reviews FOR SELECT TO anon USING (status = 'approved');
CREATE POLICY "Admin Read All Reviews" ON reviews FOR SELECT TO authenticated USING (auth.role() = 'authenticated');

-- MESSAGES READ ACCESS: Only authenticated Admin can view messages
CREATE POLICY "Admin Read Messages" ON messages FOR SELECT TO authenticated USING (auth.role() = 'authenticated');

-- ADMIN WRITE ACCESS FOR ALL CONTENT TABLES
CREATE POLICY "Admin Insert Profile" ON profile FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Update Profile" ON profile FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Delete Profile" ON profile FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Insert Philosophy" ON philosophy FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Update Philosophy" ON philosophy FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Delete Philosophy" ON philosophy FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Insert Pillars" ON pillars FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Update Pillars" ON pillars FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Delete Pillars" ON pillars FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Insert Philosophy Photos" ON philosophy_photos FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Update Philosophy Photos" ON philosophy_photos FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Delete Philosophy Photos" ON philosophy_photos FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Insert Experience" ON experience FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Update Experience" ON experience FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Delete Experience" ON experience FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Insert Classes" ON classes FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Update Classes" ON classes FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Delete Classes" ON classes FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Insert Research" ON research FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Update Research" ON research FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Delete Research" ON research FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Insert SWOT" ON swot FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Update SWOT" ON swot FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Delete SWOT" ON swot FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Insert Artifacts" ON artifacts FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Update Artifacts" ON artifacts FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Delete Artifacts" ON artifacts FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Update Reviews" ON reviews FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Delete Reviews" ON reviews FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Update Messages" ON messages FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin Delete Messages" ON messages FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

-- ==============================================================================
-- 5. SPAM PROTECTION & VALIDATION TRIGGERS FOR PUBLIC INSERTS
-- ==============================================================================

-- REVIEWS INSERT POLICY & TRIGGER:
-- Anon can submit reviews, but unauthenticated submissions are forced to 'pending'.
CREATE POLICY "Allow Insert Reviews" ON reviews FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE OR REPLACE FUNCTION trg_fn_validate_and_protect_review()
RETURNS TRIGGER AS $$
BEGIN
  -- Force pending for unauthenticated inserts
  IF auth.role() IS DISTINCT FROM 'authenticated' THEN
    NEW.status := 'pending';
  END IF;

  -- Validation
  NEW.name := trim(NEW.name);
  NEW.text := trim(NEW.text);
  IF length(NEW.name) < 2 OR length(NEW.name) > 100 THEN
    RAISE EXCEPTION 'Reviewer name must be between 2 and 100 characters.';
  END IF;
  IF length(NEW.text) < 5 OR length(NEW.text) > 2000 THEN
    RAISE EXCEPTION 'Review text must be between 5 and 2000 characters.';
  END IF;
  IF NEW.rating < 1 OR NEW.rating > 5 THEN
    RAISE EXCEPTION 'Rating must be between 1 and 5 stars.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_validate_and_protect_review
BEFORE INSERT ON reviews
FOR EACH ROW
EXECUTE FUNCTION trg_fn_validate_and_protect_review();

-- MESSAGES INSERT POLICY & TRIGGER:
-- Anon can submit contact messages, forced is_read = false with phone & text validation
CREATE POLICY "Allow Insert Messages" ON messages FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE OR REPLACE FUNCTION trg_fn_validate_contact_message()
RETURNS TRIGGER AS $$
BEGIN
  NEW.name := trim(NEW.name);
  NEW.message := trim(NEW.message);
  NEW.phone := trim(NEW.phone);

  IF length(NEW.name) < 2 OR length(NEW.name) > 100 THEN
    RAISE EXCEPTION 'Name must be between 2 and 100 characters.';
  END IF;
  IF length(NEW.message) < 5 OR length(NEW.message) > 3000 THEN
    RAISE EXCEPTION 'Message must be between 5 and 3000 characters.';
  END IF;
  -- Phone format check: at least 9 valid phone characters
  IF NEW.phone !~ '^[0-9+() -]{9,25}$' THEN
    RAISE EXCEPTION 'Phone number must contain at least 9 valid digits.';
  END IF;

  -- Ensure new contact messages start as unread
  NEW.is_read := false;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_validate_contact_message
BEFORE INSERT ON messages
FOR EACH ROW
EXECUTE FUNCTION trg_fn_validate_contact_message();

-- ==============================================================================
-- 6. STORAGE BUCKETS & STORAGE POLICIES
-- ==============================================================================

-- Create public storage buckets if they do not exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('portfolio-images', 'portfolio-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('portfolio-pdfs', 'portfolio-pdfs', true, 15728640, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE SET 
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage RLS: Public Read
DROP POLICY IF EXISTS "Public Read Portfolio Images" ON storage.objects;
CREATE POLICY "Public Read Portfolio Images" ON storage.objects
FOR SELECT USING (bucket_id = 'portfolio-images');

DROP POLICY IF EXISTS "Public Read Portfolio PDFs" ON storage.objects;
CREATE POLICY "Public Read Portfolio PDFs" ON storage.objects
FOR SELECT USING (bucket_id = 'portfolio-pdfs');

-- Storage RLS: Admin Write (Insert, Update, Delete)
DROP POLICY IF EXISTS "Admin Upload Portfolio Images" ON storage.objects;
CREATE POLICY "Admin Upload Portfolio Images" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (bucket_id = 'portfolio-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Update Portfolio Images" ON storage.objects;
CREATE POLICY "Admin Update Portfolio Images" ON storage.objects
FOR UPDATE TO authenticated USING (bucket_id = 'portfolio-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Delete Portfolio Images" ON storage.objects;
CREATE POLICY "Admin Delete Portfolio Images" ON storage.objects
FOR DELETE TO authenticated USING (bucket_id = 'portfolio-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Upload Portfolio PDFs" ON storage.objects;
CREATE POLICY "Admin Upload Portfolio PDFs" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (bucket_id = 'portfolio-pdfs' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Update Portfolio PDFs" ON storage.objects;
CREATE POLICY "Admin Update Portfolio PDFs" ON storage.objects
FOR UPDATE TO authenticated USING (bucket_id = 'portfolio-pdfs' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Delete Portfolio PDFs" ON storage.objects;
CREATE POLICY "Admin Delete Portfolio PDFs" ON storage.objects
FOR DELETE TO authenticated USING (bucket_id = 'portfolio-pdfs' AND auth.role() = 'authenticated');

-- ==============================================================================
-- 7. SEED DATA (INITIAL DEMO STATE)
-- ==============================================================================

-- PROFILE
INSERT INTO profile (
  id, name, tagline, roles, hero_bio, about_bio, location, phone_display,
  whatsapp_number, email, portrait_url, portrait_shape, portrait_zoom, portrait_offset_y,
  stats, socials, cv_pdf_url
) VALUES (
  1,
  'Saduni Ranasinghe',
  'Senior Educator, Academic Mentor & Curriculum Specialist',
  ARRAY['Dedicated Educator', 'Academic Mentor', 'Curriculum Specialist', 'Student Success Coach'],
  'Empowering students with structured learning methodologies, conceptual clarity, and exam-focused mentorship designed to unlock their highest academic potential.',
  'With over a decade of transformative educational leadership, I specialize in bridging complex theoretical concepts with intuitive, real-world analytical frameworks. Having mentored thousands of students across secondary and tertiary levels, my pedagogy focuses on active inquiry, continuous diagnostic paper clinics, and individualized student confidence building. Every curriculum is custom-engineered to ensure academic excellence, critical cognitive growth, and top-tier examination results.',
  'Colombo, Sri Lanka • Islandwide & Online',
  '077 123 4567',
  '+94771234567',
  'saduni.ranasinghe@example.com',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80',
  'circle',
  100,
  0,
  '[
    {"id": "1", "value": "6,500+", "label": "Students Guided"},
    {"id": "2", "value": "99.2%", "label": "Pass Rate"},
    {"id": "3", "value": "10+ Yrs", "label": "Teaching Experience"},
    {"id": "4", "value": "150+", "label": "Seminars Hosted"}
  ]'::jsonb,
  '{
    "facebook": "https://facebook.com/",
    "whatsapp": "https://wa.me/94771234567",
    "youtube": "https://youtube.com/",
    "linkedin": "https://linkedin.com/",
    "instagram": "https://instagram.com/"
  }'::jsonb,
  ''
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  roles = EXCLUDED.roles,
  hero_bio = EXCLUDED.hero_bio,
  about_bio = EXCLUDED.about_bio,
  location = EXCLUDED.location,
  phone_display = EXCLUDED.phone_display,
  whatsapp_number = EXCLUDED.whatsapp_number,
  email = EXCLUDED.email,
  portrait_url = EXCLUDED.portrait_url,
  portrait_shape = EXCLUDED.portrait_shape,
  portrait_zoom = EXCLUDED.portrait_zoom,
  portrait_offset_y = EXCLUDED.portrait_offset_y,
  stats = EXCLUDED.stats,
  socials = EXCLUDED.socials;

-- PHILOSOPHY
INSERT INTO philosophy (
  id, title, subtitle, quote, quote_author, approach
) VALUES (
  1,
  'Pedagogical Philosophy & Core Teaching Doctrine',
  'Cultivating Critical Thinking, Deep Conceptual Mastery, and Academic Resilience',
  'True education is not the mechanical memorization of facts, but the ignition of intellectual curiosity and the discipline to think independently.',
  'Saduni Ranasinghe',
  'My pedagogical framework integrates cognitive scaffolding with active student dialogue. Rather than passive lecture delivery, every module is structured around deductive problem-solving, structured unit-by-unit revisions, and personalized paper clinics. Students develop not just examination mastery, but the lifelong analytical confidence required for university and professional success.'
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  quote = EXCLUDED.quote,
  quote_author = EXCLUDED.quote_author,
  approach = EXCLUDED.approach;

-- PILLARS
INSERT INTO pillars (id, title, description, icon_name, display_order) VALUES
('p1', 'Conceptual Clarity & Active Inquiry', 'Deconstructing abstract theoretical concepts into visual, logical schemas that encourage interactive questioning and deep retention.', 'BookOpen', 1),
('p2', 'Personalized Diagnostic Paper Clinics', 'Continuous unit assessments with line-by-line marking feedback against official marking rubrics to eliminate repetitive errors.', 'Target', 2),
('p3', 'Holistic Academic Discipline & Mentorship', 'Nurturing student mindset, time-management protocols, stress resilience, and self-directed academic drive.', 'Sparkles', 3)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  icon_name = EXCLUDED.icon_name,
  display_order = EXCLUDED.display_order;

-- PHILOSOPHY PHOTOS
INSERT INTO philosophy_photos (id, url, display_order) VALUES
('ph1', 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80', 1),
('ph2', 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80', 2),
('ph3', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80', 3)
ON CONFLICT (id) DO NOTHING;

-- EXPERIENCE
INSERT INTO experience (id, role, institution, period, location, bullets, images, display_order) VALUES
(
  'exp1',
  'Senior Academic Lecturer & Curriculum Specialist',
  'Apex Institute of Advanced Education',
  '2020 – Present',
  'Colombo, Sri Lanka',
  ARRAY[
    'Spearheaded advanced theory programs for 2,000+ enrolled students annually with islandwide top rankings.',
    'Developed standardized modular lecture tutorials, past paper analytical matrices, and multimedia teaching aids.',
    'Led monthly regional teacher training symposiums on innovative pedagogical delivery and student engagement.'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80'
  ],
  1
),
(
  'exp2',
  'Visiting Faculty & Paper Clinic Director',
  'Metropolitan Higher Education Center',
  '2016 – 2020',
  'Kandy & Online',
  ARRAY[
    'Directed intensive examination booster seminars and targeted essay clinics across Western and Central provinces.',
    'Pioneered interactive digital whiteboard lecture recordings and hybrid blended learning pipelines during islandwide transition.',
    'Coached student delegates for national academic competitions with outstanding merit achievements.'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80'
  ],
  2
),
(
  'exp3',
  'Lead Academic Mentor & Curriculum Developer',
  'National Youth Academic Foundation',
  '2014 – 2016',
  'Colombo, Sri Lanka',
  ARRAY[
    'Designed comprehensive foundation coursework tailored for underprivileged high-achieving scholarship recipients.',
    'Facilitated career counseling, academic roadmap planning, and university transition advisory sessions.'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80'
  ],
  3
)
ON CONFLICT (id) DO UPDATE SET
  role = EXCLUDED.role,
  institution = EXCLUDED.institution,
  period = EXCLUDED.period,
  location = EXCLUDED.location,
  bullets = EXCLUDED.bullets,
  images = EXCLUDED.images,
  display_order = EXCLUDED.display_order;

-- CLASSES & WORK OFFERINGS
INSERT INTO classes (id, title, category, schedule, description, images, display_order) VALUES
(
  'w1',
  '2026 / 2027 Comprehensive Theory Masterclass',
  'Theory Batches',
  'Saturdays & Sundays • 8:30 AM – 12:30 PM (Physical & Live Online Zoom)',
  'Exhaustive syllabus coverage featuring illustrated color study packs, unit-by-unit past paper discussions, and monthly diagnostic mock exams with individual grading clinics.',
  ARRAY[
    'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=80'
  ],
  1
),
(
  'w2',
  'Target Paper Clinic & Fast-Track Revision Series',
  'Paper Revision',
  'Wednesdays & Fridays • 4:00 PM – 7:00 PM',
  'Time-pressured simulation tests, marking scheme deconstructions, model structured essay blueprints, and personalized weakness correction sheets.',
  ARRAY[
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80'
  ],
  2
),
(
  'w3',
  'National Exam Strategy & Motivational Seminars',
  'Seminars',
  'Monthly Islandwide Weekend Sessions • Colombo, Kandy, Galle & Zoom',
  'High-impact auditorium sessions addressing examination psychology, memory consolidation techniques, time distribution strategies, and high-probability question forecasts.',
  ARRAY[
    'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80'
  ],
  3
),
(
  'w4',
  '1-on-1 Academic Mentorship & Resource Portal',
  'Mentorship',
  'Flexible Individual Appointments • Dedicated LMS Portal',
  'Customized developmental coaching, recorded lesson vault access, question bank clearance, and parent-student academic milestone reviews.',
  ARRAY[
    'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?auto=format&fit=crop&w=1000&q=80'
  ],
  4
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  schedule = EXCLUDED.schedule,
  description = EXCLUDED.description,
  images = EXCLUDED.images,
  display_order = EXCLUDED.display_order;

-- RESEARCH PROPOSAL
INSERT INTO research (
  id, title, authors, institution, category, year, file_size, abstract, methodology, findings, pdf_url
) VALUES (
  1,
  'Cognitive Scaffolding & Diagnostic Paper Clinics: Enhancing Abstract Conceptual Retention in Pre-University Learners',
  'Saduni Ranasinghe (Lead Author & Principal Investigator)',
  'Department of Education & Curriculum Studies',
  'Applied Pedagogical Research & Curriculum Design',
  '2025 – 2026',
  'PDF • 2.8 MB',
  'This empirical investigation assesses the efficacy of iterative diagnostic paper clinics coupled with visual cognitive scaffolding frameworks in secondary and pre-university learning cohorts. Analyzing longitudinal performance data across 1,200 participating students, the study demonstrates statistically significant gains in higher-order analytical problem solving compared to conventional rote instruction models.',
  'Mixed-method quantitative cohort tracking combined with qualitative student cognitive self-efficacy assessments. Longitudinal trials utilized double-blind rubric evaluation, biometric response markers during timed examinations, and structured formative diagnostic tracking across 12-month instructional cycles.',
  ARRAY[
    '34.8% measured improvement in structured essay question analytical depth among intervention cohorts.',
    'Statistically significant reduction in student exam anxiety indices through periodic simulated test conditions.',
    '92.4% transfer rate of core diagnostic correction protocols into self-regulated independent study habits.',
    'Standardized rubric adoption resulted in a 41% decrease in recurring misconception errors during final revisions.'
  ],
  ''
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  authors = EXCLUDED.authors,
  institution = EXCLUDED.institution,
  category = EXCLUDED.category,
  year = EXCLUDED.year,
  file_size = EXCLUDED.file_size,
  abstract = EXCLUDED.abstract,
  methodology = EXCLUDED.methodology,
  findings = EXCLUDED.findings;

-- SWOT ANALYSIS
INSERT INTO swot (id, quadrant, text, display_order) VALUES
('s1', 'strengths', '10+ years of proven academic excellence with consistent islandwide top rankers', 1),
('s2', 'strengths', 'Proprietary structured study packs, past paper matrices, and visual mind maps', 2),
('s3', 'strengths', 'High student retention and 99.2% overall batch examination pass rate', 3),
('s4', 'strengths', 'Personalized diagnostic feedback system addressing individual conceptual gaps', 4),

('w1', 'weaknesses', 'High demand limits available physical seating slots for localized auditorium sessions', 1),
('w2', 'weaknesses', 'Time-intensive personalized paper marking requiring extensive schedule allocation', 2),
('w3', 'weaknesses', 'Geographical travel constraints for in-person outer-province seminar requests', 3),

('o1', 'opportunities', 'Expansion of AI-assisted diagnostic student progress dashboards on digital LMS', 1),
('o2', 'opportunities', 'Islandwide hybrid revision franchises in major educational hubs (Kandy, Galle, Kurunegala)', 2),
('o3', 'opportunities', 'Publication of standardized secondary school study guides and problem workbooks', 3),
('o4', 'opportunities', 'Institutional partnerships with international colleges and scholarship foundations', 4),

('t1', 'threats', 'Unpredictable national examination schedule shifts and sudden syllabus revisions', 1),
('t2', 'threats', 'Digital access disparities and internet bandwidth variations for remote rural students', 2),
('t3', 'threats', 'Proliferation of unverified, low-quality commercial revision content across social media', 3)
ON CONFLICT (id) DO NOTHING;

-- ARTIFACTS
INSERT INTO artifacts (id, title, category, description, preview_image_url, pdf_url, file_name, file_size, display_order) VALUES
(
  'art1',
  'Modular Lesson Plan: High-Order Cognitive Scaffolding',
  'Instructional Blueprint',
  'A structured 4-phase pedagogical lesson architecture detailing inquiry prompts, cooperative group problem analysis, guided paper writing, and formative diagnostic assessment checkpoints.',
  'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
  '',
  'Lesson_Plan_Cognitive_Scaffolding.pdf',
  'PDF • 1.4 MB',
  1
),
(
  'art2',
  'Comprehensive Exam Paper Marking & Diagnostic Rubric',
  'Assessment Framework',
  'The official multi-tier diagnostic grading rubric utilized during paper clinics to provide actionable point-by-point feedback across conceptual understanding, structure, and execution.',
  'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80',
  '',
  'Diagnostic_Assessment_Rubric.pdf',
  'PDF • 1.1 MB',
  2
),
(
  'art3',
  'Student Independent Revision & Time Allocation Matrix',
  'Mentorship Tool',
  'An adaptable 16-week study schedule and active recall planner designed to optimize student revision cycles, past paper timed practice, and cognitive recovery periods.',
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80',
  '',
  'Revision_Time_Allocation_Matrix.pdf',
  'PDF • 950 KB',
  3
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  description = EXCLUDED.description,
  preview_image_url = EXCLUDED.preview_image_url,
  file_name = EXCLUDED.file_name,
  file_size = EXCLUDED.file_size,
  display_order = EXCLUDED.display_order;

-- REVIEWS (Default approved reviews)
INSERT INTO reviews (id, name, role, rating, text, status, created_at) VALUES
(
  'r1',
  'Kavindi Perera',
  '2025 Batch Student (District Ranker)',
  5,
  'Miss Saduni explains even the most complex lessons in a calm, logical way. Her short-note booklets and weekly paper discussions completely transformed my confidence before the final exam!',
  'approved',
  '2026-09-18T10:00:00Z'
),
(
  'r2',
  'Nethmi Wijesinghe',
  'Online Revision Student',
  5,
  'The most organized online classes I have ever attended. Every session is interactive, clear, and the individual feedback on mock papers helped me jump from a C to an A.',
  'approved',
  '2026-10-05T14:30:00Z'
),
(
  'r3',
  'Mrs. Dilani Jayawardena',
  'Parent of 2026 Batch Student',
  5,
  'A truly dedicated educator who genuinely cares about her students’ discipline and academic growth. Highly recommended for both theory and revision classes.',
  'approved',
  '2026-10-29T09:15:00Z'
)
ON CONFLICT (id) DO NOTHING;

-- MESSAGES (Default sample inquiry)
INSERT INTO messages (id, name, phone, subject, message, is_read, created_at) VALUES
(
  'm1',
  'Tharushi Silva',
  '+94 71 234 5678',
  'Inquiry: 2026 / 2027 Theory & Revision Masterclass',
  'Hello Miss, I would like to know how to register for the upcoming Sunday online revision intake and receive the printed study pack.',
  false,
  '2026-11-10T09:00:00Z'
)
ON CONFLICT (id) DO NOTHING;
