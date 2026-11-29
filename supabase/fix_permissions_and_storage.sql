-- ==============================================================================
-- 1. GRANT TABLE AND SCHEMA PERMISSIONS TO anon & authenticated ROLES
-- (Fixes Postgres error 42501 "permission denied for table ...")
-- ==============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated, service_role;

-- ==============================================================================
-- 2. ROW LEVEL SECURITY POLICIES (Idempotent: Drop then Re-create)
-- ==============================================================================

-- Public Read Content
DROP POLICY IF EXISTS "Public Read Profile" ON profile;
CREATE POLICY "Public Read Profile" ON profile FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public Read Philosophy" ON philosophy;
CREATE POLICY "Public Read Philosophy" ON philosophy FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public Read Pillars" ON pillars;
CREATE POLICY "Public Read Pillars" ON pillars FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public Read Philosophy Photos" ON philosophy_photos;
CREATE POLICY "Public Read Philosophy Photos" ON philosophy_photos FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public Read Experience" ON experience;
CREATE POLICY "Public Read Experience" ON experience FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public Read Classes" ON classes;
CREATE POLICY "Public Read Classes" ON classes FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public Read Research" ON research;
CREATE POLICY "Public Read Research" ON research FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public Read SWOT" ON swot;
CREATE POLICY "Public Read SWOT" ON swot FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public Read Artifacts" ON artifacts;
CREATE POLICY "Public Read Artifacts" ON artifacts FOR SELECT TO anon, authenticated USING (true);

-- Reviews
DROP POLICY IF EXISTS "Public Read Approved Reviews" ON reviews;
CREATE POLICY "Public Read Approved Reviews" ON reviews FOR SELECT TO anon USING (status = 'approved');

DROP POLICY IF EXISTS "Admin Read All Reviews" ON reviews;
CREATE POLICY "Admin Read All Reviews" ON reviews FOR SELECT TO authenticated USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Allow Insert Reviews" ON reviews;
CREATE POLICY "Allow Insert Reviews" ON reviews FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Admin Update Reviews" ON reviews;
CREATE POLICY "Admin Update Reviews" ON reviews FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Delete Reviews" ON reviews;
CREATE POLICY "Admin Delete Reviews" ON reviews FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

-- Messages
DROP POLICY IF EXISTS "Admin Read Messages" ON messages;
CREATE POLICY "Admin Read Messages" ON messages FOR SELECT TO authenticated USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Allow Insert Messages" ON messages;
CREATE POLICY "Allow Insert Messages" ON messages FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Admin Update Messages" ON messages;
CREATE POLICY "Admin Update Messages" ON messages FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Delete Messages" ON messages;
CREATE POLICY "Admin Delete Messages" ON messages FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

-- Admin Write on Content Tables
DROP POLICY IF EXISTS "Admin Insert Profile" ON profile;
CREATE POLICY "Admin Insert Profile" ON profile FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Update Profile" ON profile;
CREATE POLICY "Admin Update Profile" ON profile FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Delete Profile" ON profile;
CREATE POLICY "Admin Delete Profile" ON profile FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Insert Philosophy" ON philosophy;
CREATE POLICY "Admin Insert Philosophy" ON philosophy FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Update Philosophy" ON philosophy;
CREATE POLICY "Admin Update Philosophy" ON philosophy FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Delete Philosophy" ON philosophy;
CREATE POLICY "Admin Delete Philosophy" ON philosophy FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Insert Pillars" ON pillars;
CREATE POLICY "Admin Insert Pillars" ON pillars FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Update Pillars" ON pillars;
CREATE POLICY "Admin Update Pillars" ON pillars FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Delete Pillars" ON pillars;
CREATE POLICY "Admin Delete Pillars" ON pillars FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Insert Philosophy Photos" ON philosophy_photos;
CREATE POLICY "Admin Insert Philosophy Photos" ON philosophy_photos FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Update Philosophy Photos" ON philosophy_photos;
CREATE POLICY "Admin Update Philosophy Photos" ON philosophy_photos FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Delete Philosophy Photos" ON philosophy_photos;
CREATE POLICY "Admin Delete Philosophy Photos" ON philosophy_photos FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Insert Experience" ON experience;
CREATE POLICY "Admin Insert Experience" ON experience FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Update Experience" ON experience;
CREATE POLICY "Admin Update Experience" ON experience FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Delete Experience" ON experience;
CREATE POLICY "Admin Delete Experience" ON experience FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Insert Classes" ON classes;
CREATE POLICY "Admin Insert Classes" ON classes FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Update Classes" ON classes;
CREATE POLICY "Admin Update Classes" ON classes FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Delete Classes" ON classes;
CREATE POLICY "Admin Delete Classes" ON classes FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Insert Research" ON research;
CREATE POLICY "Admin Insert Research" ON research FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Update Research" ON research;
CREATE POLICY "Admin Update Research" ON research FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Delete Research" ON research;
CREATE POLICY "Admin Delete Research" ON research FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Insert SWOT" ON swot;
CREATE POLICY "Admin Insert SWOT" ON swot FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Update SWOT" ON swot;
CREATE POLICY "Admin Update SWOT" ON swot FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Delete SWOT" ON swot;
CREATE POLICY "Admin Delete SWOT" ON swot FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin Insert Artifacts" ON artifacts;
CREATE POLICY "Admin Insert Artifacts" ON artifacts FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Update Artifacts" ON artifacts;
CREATE POLICY "Admin Update Artifacts" ON artifacts FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Admin Delete Artifacts" ON artifacts;
CREATE POLICY "Admin Delete Artifacts" ON artifacts FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

-- ==============================================================================
-- 3. STORAGE BUCKETS & STORAGE POLICIES
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('portfolio-images', 'portfolio-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('portfolio-pdfs', 'portfolio-pdfs', true, 15728640, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE SET 
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public Read Portfolio Images" ON storage.objects;
CREATE POLICY "Public Read Portfolio Images" ON storage.objects
FOR SELECT USING (bucket_id = 'portfolio-images');

DROP POLICY IF EXISTS "Public Read Portfolio PDFs" ON storage.objects;
CREATE POLICY "Public Read Portfolio PDFs" ON storage.objects
FOR SELECT USING (bucket_id = 'portfolio-pdfs');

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
-- 4. SEED DATA (Exact match to schemas, safe ON CONFLICT DO NOTHING)
-- ==============================================================================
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
) ON CONFLICT (id) DO NOTHING;

INSERT INTO philosophy (
  id, title, subtitle, quote, quote_author, approach
) VALUES (
  1,
  'Pedagogical Philosophy & Core Teaching Doctrine',
  'Cultivating Critical Thinking, Deep Conceptual Mastery, and Academic Resilience',
  'True education is not the mechanical memorization of facts, but the ignition of intellectual curiosity and the discipline to think independently.',
  'Saduni Ranasinghe',
  'My pedagogical framework integrates cognitive scaffolding with active student dialogue. Rather than passive lecture delivery, every module is structured around deductive problem-solving, structured unit-by-unit revisions, and personalized paper clinics. Students develop not just examination mastery, but the lifelong analytical confidence required for university and professional success.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO pillars (id, title, description, icon_name, display_order) VALUES
('p1', 'Conceptual Clarity & Active Inquiry', 'Deconstructing abstract theoretical concepts into visual, logical schemas that encourage interactive questioning and deep retention.', 'BookOpen', 1),
('p2', 'Personalized Diagnostic Paper Clinics', 'Continuous unit assessments with line-by-line marking feedback against official marking rubrics to eliminate repetitive errors.', 'Target', 2),
('p3', 'Holistic Academic Discipline & Mentorship', 'Nurturing student mindset, time-management protocols, stress resilience, and self-directed academic drive.', 'Sparkles', 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO philosophy_photos (id, url, display_order) VALUES
('ph1', 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80', 1),
('ph2', 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80', 2),
('ph3', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80', 3)
ON CONFLICT (id) DO NOTHING;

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
  'Lead Examination Mentor & Paper Panel Coordinator',
  'Rotary Educational Hall',
  '2016 – 2020',
  'Nugegoda, Sri Lanka',
  ARRAY[
    'Formulated precision speed-writing and question-decoding strategies for secondary national examination candidates.',
    'Authored 14 specialized revision monographs and topical question banks adopted by regional tutoring institutions.',
    'Organized biannual diagnostic mock exam trials simulating official examination center conditions.'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80'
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
ON CONFLICT (id) DO NOTHING;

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
ON CONFLICT (id) DO NOTHING;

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
) ON CONFLICT (id) DO NOTHING;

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
ON CONFLICT (id) DO NOTHING;
