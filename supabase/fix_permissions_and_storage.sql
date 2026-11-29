-- ==============================================================================
-- 1. GRANT TABLE AND SCHEMA PERMISSIONS TO anon & authenticated ROLES
-- (This fixes Postgres error 42501 "permission denied for table ...")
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
-- 3. VALIDATION & ANTI-SPAM TRIGGERS
-- ==============================================================================
CREATE OR REPLACE FUNCTION trg_fn_validate_and_protect_review()
RETURNS TRIGGER AS $$
BEGIN
  IF auth.role() IS DISTINCT FROM 'authenticated' THEN
    NEW.status := 'pending';
  END IF;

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

DROP TRIGGER IF EXISTS trg_validate_and_protect_review ON reviews;
CREATE TRIGGER trg_validate_and_protect_review
BEFORE INSERT ON reviews
FOR EACH ROW
EXECUTE FUNCTION trg_fn_validate_and_protect_review();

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
  IF NEW.phone !~ '^[0-9+() -]{9,25}$' THEN
    RAISE EXCEPTION 'Phone number must contain at least 9 valid digits.';
  END IF;

  NEW.is_read := false;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_validate_contact_message ON messages;
CREATE TRIGGER trg_validate_contact_message
BEFORE INSERT ON messages
FOR EACH ROW
EXECUTE FUNCTION trg_fn_validate_contact_message();

-- ==============================================================================
-- 4. STORAGE BUCKETS & STORAGE POLICIES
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
-- 5. SEED DATA (Safe upserts: will not overwrite existing admin edits)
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
  'Assistant Lecturer & Pedagogical Research Associate',
  'Metropolitan Educational Foundation',
  '2014 – 2016',
  'Kandy, Sri Lanka',
  ARRAY[
    'Delivered tutorial foundation modules in analytical problem solving and scientific reasoning.',
    'Conducted empirical pedagogical research measuring retention differences between passive listening and cognitive mapping.'
  ],
  ARRAY[]::text[],
  3
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO classes (id, title, category, schedule, location_info, fee, description, bullets, images, display_order) VALUES
(
  'c1',
  '2026 / 2027 Advanced Theory & Deep Mastery Masterclass',
  'Theory Classes',
  'Every Sunday • 8:30 AM – 1:00 PM',
  'Apex Auditorium & Live Streamed',
  'LKR 3,500 / month',
  'A rigorous, syllabus-exhaustive foundational course engineered for candidates seeking an infallible conceptual bedrock. Features synchronized digital smart-board lectures, crystal-clear visual derivations, and weekly homework reviews.',
  ARRAY[
    'Comprehensive illustrated printed theory booklets delivered to home or center',
    'Weekly checkpoint quizzes with instant automated diagnostic reports',
    'Recorded archive access valid through the final exam date'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80'
  ],
  1
),
(
  'c2',
  'Elite Past-Paper Decoding & Timed Speed Clinic',
  'Revision & Paper Classes',
  'Every Wednesday • 3:30 PM – 7:00 PM',
  'Apex Hall 02 & Online Zoom Portal',
  'LKR 3,200 / month',
  'Designed for candidates wanting to convert deep theoretical knowledge into rapid, high-scoring exam performance. We dissect 25+ years of past papers alongside high-yield proprietary model papers.',
  ARRAY[
    'Line-by-line model answer marking scheme breakdowns',
    'Time-optimization and question selection triage drills',
    'Individualized error-log audit sessions'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80'
  ],
  2
),
(
  'c3',
  'Cognitive Acceleration & Rapid Revision Bootcamp',
  'Special Workshops',
  'Monthly Intensive Weekend Seminars',
  'Hybrid (Islandwide Center Broadcast)',
  'LKR 2,500 / workshop',
  'High-intensity weekend revision workshops targeting the most conceptually challenging and mathematically heavy sections of the curriculum. Includes quick-reference memory formula compendiums.',
  ARRAY[
    'High-yield formula synthesis and cognitive mapping',
    'Full-day immersive focus with live Q&A clearing desk'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80'
  ],
  3
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO research (
  id, title, authors, institution, category, year, abstract, methodology, findings, pdf_url
) VALUES (
  1,
  'Optimizing Cognitive Schema Retention and Active Recall Dynamics in High-Stakes Secondary Education',
  'Saduni Ranasinghe, M.Ed. (Principal Researcher)',
  'Department of Pedagogical Sciences, National Institute of Education',
  'Pedagogical Frameworks & Cognitive Psychology',
  '2024',
  'This research investigates the measurable efficacy of structured cognitive scaffolding and cyclical spaced-retrieval practices compared to conventional rote instruction among 840 secondary candidates. The longitudinal study highlights statistically significant gains in problem-solving transfer and test anxiety reduction under timed examination conditions.',
  'A multi-cohort quasi-experimental framework spanning 18 months across urban and suburban student demographics. Interventions utilized diagnostic error-tracking matrices, tiered difficulty problem sets, and weekly formative self-assessment protocols evaluated against standardized evaluation benchmarks.',
  ARRAY[
    'Statistically significant 38.4% improvement in multi-step deductive question accuracy compared to the control cohort.',
    'Measurable 45% decline in exam-day cognitive fatigue and self-reported performance anxiety scores.',
    'Long-term knowledge retention measured at 6-month intervals showed an 82% persistence rate versus 41% in lecture-only baseline groups.'
  ],
  ''
) ON CONFLICT (id) DO NOTHING;

INSERT INTO swot (id, quadrant, text, display_order) VALUES
('s1', 'strengths', 'Over 10 years of focused curriculum delivery with proven top-tier islandwide student rankings.', 1),
('s2', 'strengths', 'Proprietary modular lecture booklets, structured visual notes, and analytical marking schemes.', 2),
('s3', 'strengths', 'High-engagement hybrid pedagogy integrating in-person energy with seamless online portal access.', 3),
('w1', 'weaknesses', 'High demand limits individual one-on-one consultation availability during peak revision seasons.', 1),
('w2', 'weaknesses', 'Strict adherence to rigorous paper submission deadlines can be challenging for low-discipline candidates.', 2),
('o1', 'opportunities', 'Expanding interactive online LMS infrastructure to mentor rural and overseas Sri Lankan students.', 1),
('o2', 'opportunities', 'Publishing open-access pedagogical research papers and teacher mentorship training series.', 2),
('t1', 'threats', 'Frequent unannounced shifts in national examination scheduling causing calendar compression.', 1),
('t2', 'threats', 'Proliferation of unstructured, low-rigor digital content confusing student revision priorities.', 2)
ON CONFLICT (id) DO NOTHING;

INSERT INTO artifacts (id, title, category, description, preview_image_url, pdf_url, file_name, file_size, display_order) VALUES
(
  'art1',
  'Advanced Theory Module 04: Chemical Kinetics & Reaction Dynamics',
  'Curriculum Monograph',
  'A complete 64-page modular teaching guide covering transition state theory, rate law derivations, and multistep mechanism analyses with step-by-step model exam solutions.',
  'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80',
  '',
  'Advanced_Theory_Module_04.pdf',
  'PDF • 2.4 MB',
  1
),
(
  'art2',
  'Diagnostic Unit Test 08: Analytical Mechanics Marking Guide',
  'Marking Scheme & Rubric',
  'Standardized marking rubric containing step-by-step point allocations, common student error breakdowns, and examiners model commentary for high-yield calculations.',
  'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80',
  '',
  'Diagnostic_Unit_Test_08_Marking_Guide.pdf',
  'PDF • 1.8 MB',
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
