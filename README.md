# Saduni Ranasinghe - Educator Portfolio

An interactive, modern educator portfolio and comprehensive academic management system built with **React**, **Vite**, **TypeScript**, and **Tailwind CSS**.

---

## 🚀 Quick Start

### 1. Run Development Server
- **Double-click** the included `run.bat` file in this folder.
- Or open your terminal and run:
  ```bash
  npm run dev
  ```
The site will immediately launch at **[http://localhost:5173](http://localhost:5173)**.

---

## 📋 Exact Public Portfolio Sections & Hierarchy

1. **NAVBAR & HEADER**:
   - Monogram (`SR.`) and Educator Name.
   - Smooth-scrolling links: *Home*, *Philosophy*, *About*, *Experience*, *Classes/Work*, *Research*, *Reviews*, *SWOT*, *Artifacts*, *Contact*.
   - Prominent **"Download CV"** button (serves CV PDF directly from IndexedDB or instant generator).
   - **"Let's Talk"** CTA button (scrolls to Contact form).
   - Mobile responsive drawer menu with full navigation.
   - **NO visible admin buttons on public view**.

2. **HERO SECTION**:
   - Greeting: *"Hello, It's Me"* and Full Name.
   - Animated typewriter cycling through 4 customizable roles.
   - Short introductory bio.
   - Circular portrait with subtle accent border, adjustable pan/zoom, and soft glow.
   - Validated social media icon buttons (Facebook, WhatsApp, YouTube, LinkedIn, Instagram).
   - Primary CTAs: *"View Teaching Philosophy"* & *"Contact Me"*.

3. **SECTION 1 — TEACHING PHILOSOPHY (Placed First)**:
   - Statement, highlighted quotation card, and comprehensive pedagogical approach.
   - 3 Core Pedagogical Pillars with icon cards.
   - 2–3 Teaching photographs carousel with previous/next controls, dot indicators, and full-screen modal zoom.

4. **SECTION 2 — ABOUT ME & KEY STATS**:
   - Detailed educator biography.
   - 4 Highlight Metric Cards (*6,500+ Students Guided*, *99.2% Pass Rate*, *10+ Yrs Teaching Experience*, *150+ Seminars Hosted*).
   - All 4 counters and labels dynamically bound to state and editable by Admin.

5. **SECTION 3 — ACADEMIC & PROFESSIONAL EXPERIENCE**:
   - Vertical timeline of academic appointments, lectureships, and mentoring roles.
   - Each entry shows: Role title, Institution, Period badge, Location, Description bullet points, and attached event photos with modal viewer.

6. **SECTION 4 — WORK & CLASSES**:
   - Filter pills for course categories (*All*, *Theory Batches*, *Paper Revision*, *Seminars*, *Mentorship*).
   - Multi-image interactive carousel on each card with image counter badge (`📷 1/3`).
   - "View Details" modal with full-screen gallery viewer.
   - "Inquire Now" button that scrolls to contact form and pre-fills the subject field.

7. **SECTION 5 — RESEARCH PROPOSAL**:
   - Paper/Proposal title, Lead Author credit, Academic Institution, Category, and Published Year.
   - Abstract & Methodology cards.
   - Key Research Findings & Impact grid with checkmark badges.
   - Download Card: "Research Proposal", file size indicator, **"Download Proposal (PDF)"**, and **"Read Online"** (opens in new tab).

8. **SECTION 6 — STUDENT REVIEWS & TESTIMONIALS**:
   - 5-star rating cards with student name, exam batch/year, and testimonial text.
   - "Submit a Review" modal allowing students to submit feedback directly (sent to Admin review queue).

9. **SECTION 7 — SWOT ANALYSIS (Placed just before Pedagogical Artifacts)**:
   - 4-Quadrant Matrix: Strengths (Emerald), Weaknesses (Amber), Opportunities (Cyan), Threats (Rose).
   - Clean card layout with icons and bullet points highlighting institutional and pedagogical capabilities.

10. **SECTION 8 — PEDAGOGICAL ARTIFACTS (Very Last Section before Contact)**:
    - Lesson plans, instructional frameworks, and cognitive learning blueprints.
    - Each artifact includes title, description, category, attached photo preview, and **"Download Lesson Plan (PDF)"** button.

11. **SECTION 9 — CONTACT ME**:
    - Clickable direct cards: WhatsApp (sanitized `wa.me` link), Email (`mailto:`), Location.
    - Validated Contact Form:
      - Fields: Your Name, Phone / WhatsApp, Subject / Class Batch, Message.
      - Phone validation: verifies at least 9 valid digits with live inline feedback (green checkmark when valid, red error text when invalid).
      - Submitting saves directly to the Admin Inbox and sends visual toast feedback.

12. **FOOTER**:
    - Copyright © [Year] [Client Name]. All Rights Reserved.
    - Regional service coverage (*"Colombo • Kandy • Gampaha • Online Islandwide"*).
    - Clean design with **NO third-party developer credits**.

---

## 🔐 Hidden Admin Studio (10 Tabs & Supabase Auth)
- **Access Routes**: Accessible only via:
  - Direct URL: `/#admin` or `/admin`
  - Keyboard Shortcut: `Ctrl + Shift + A`
  - Secret double-click on the footer copyright text.
  - **NO visible admin button in public view**.
- **Security**: Supabase Auth (Email + Password). Writes are enforced at the database level by Postgres Row Level Security (RLS).
- **10 Full Real-Time CRUD Tabs**:
  1. **Profile & CV**: Portrait uploader (auto-compressed & stored in Supabase Storage), typewriter roles, bio, 4 key stats counters, contact info, social links with `Test Link ↗`, and **Curriculum Vitae PDF Manager** (uploads directly to Supabase Storage `portfolio-pdfs`).
  2. **Philosophy**: Title, subtitle, quote, quote author, pedagogical approach, 3 pillars, and 2-3 carousel photo manager (stored in Supabase Storage).
  3. **Experience CRUD**: Add, edit, delete timeline appointments, institutions, periods, locations, bullet points, and event photos.
  4. **Classes & Works CRUD**: Add, edit, reorder (move up/down), delete class offerings, multi-image carousel photo uploader with auto-compression.
  5. **Research Proposal Manager**: Proposal details, abstract, methodology, findings, and **Research Proposal PDF Manager** (Supabase Storage).
  6. **SWOT Analysis Manager**: Add, edit, and delete individual points under Strengths, Weaknesses, Opportunities, and Threats.
  7. **Pedagogical Artifacts CRUD**: Add, edit, delete teaching artifacts, preview image uploader, and **Lesson Plan PDF uploader**.
  8. **Reviews Manager**: Approve & Publish, Unpublish, or Delete student testimonials; add manual verified reviews.
  9. **Inbox & Inquiries**: View submitted contact messages, timestamp, validated phone, and 1-click **"Reply on WhatsApp"** button.
  10. **Settings & Cloud Backup**:
      - Change Admin Password (`supabase.auth.updateUser`).
      - One-Time "Migrate Browser Data to Cloud" button.
      - Export Portfolio JSON Backup (Content + Cloud URLs).
      - Import Portfolio JSON Backup (Restores directly to Supabase).
      - Reset to Default Demo Data (with confirmation).
      - Logout of Admin Studio.

---

## ☁️ Cloud Architecture & Supabase Setup Guide

The portfolio uses **Supabase (Postgres + Auth + Storage)** as the single cloud source of truth, so changes made in the Admin Studio are immediately visible to all visitors on any device or browser.

### Architecture Highlights
- **Postgres Database**: 11 normalized tables (`profile`, `philosophy`, `pillars`, `philosophy_photos`, `experience`, `classes`, `research`, `swot`, `artifacts`, `reviews`, `messages`).
- **Row Level Security (RLS)**:
  - Public (`anon`) can view all public sections and **only approved** reviews (`status = 'approved'`).
  - Public can submit reviews (a Postgres trigger forces `status = 'pending'`) and contact messages. Public cannot read messages or pending reviews.
  - Only authenticated admin (`auth.role() = 'authenticated'`) can modify content and read inbox inquiries.
- **Supabase Storage**:
  - `portfolio-images`: Public read, authenticated admin write (canvas-compressed JPEGs).
  - `portfolio-pdfs`: Public read, authenticated admin write (CV, research proposals, lesson plans).
- **Spam Protection**: Hidden honeypot fields, length checks, rating ranges, 9+ digit phone validation, and client cooldown timers.
- **Resilient Fallback**: If offline or before Supabase credentials are configured, the app runs in local offline cache mode using `localStorage` and `IndexedDB`.

---

### Step-by-Step Supabase Setup

#### 1. Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and sign in or create a free account.
2. Click **New Project**, choose a project name (e.g. `saduni-portfolio`), set a secure database password, and choose your preferred region.

#### 2. Run Database Migration & Seed Demo Data
1. In your Supabase dashboard, click **SQL Editor** on the left menu.
2. Click **New Query**.
3. Copy the entire contents of [`supabase/migration.sql`](file:///c:/Users/amintha/Desktop/shivari%20akka/supabase/migration.sql) and paste it into the editor.
4. Click **Run**. This will:
   - Create all 11 tables with foreign keys and check constraints.
   - Enable Row Level Security (RLS) on all tables with public read and admin write policies.
   - Set up anti-spam triggers for review and contact message submissions.
   - Create the `portfolio-images` and `portfolio-pdfs` storage buckets with public read policies.
   - Seed all tables with Saduni Ranasinghe's complete initial demo data.

#### 3. Create the Admin User in Supabase Auth
1. In your Supabase dashboard, navigate to **Authentication** > **Users**.
2. Click **Add User** > **Create User**.
3. Enter your administrator email (e.g. `admin@saduniranasinghe.com`) and choose a strong password.
4. Toggle **Auto Confirm User?** to **ON** so you can log in immediately without email confirmation.
5. Click **Create User**.

#### 4. Configure Environment Variables
1. In your Supabase dashboard, go to **Project Settings** > **API**.
2. Copy the **Project URL** and the **anon public API key**.
3. Create a `.env` file in the project root (you can copy `.env.example`):
   ```bash
   cp .env.example .env
   ```
4. Fill in your credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   VITE_ADMIN_EMAIL=admin@saduniranasinghe.com
   ```

#### 5. Local Development
Run the local dev server:
```bash
npm run dev
# or double-click run.bat
```
Navigate to `http://localhost:5173`. Open Admin Studio with `Ctrl + Shift + A` and log in with your email and password.

#### 6. Production Deployment (Vercel / Netlify / Cloudflare Pages)
- **Vercel**:
  1. Push your repository to GitHub.
  2. Import the project in Vercel.
  3. Under **Project Settings** > **Environment Variables**, add:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
     - `VITE_ADMIN_EMAIL`
  4. Deploy. The included `vercel.json` ensures direct `/admin` routes rewrite correctly to `index.html`.
- **Netlify / Cloudflare Pages**:
  1. Add the environment variables in site settings.
  2. The included `public/_redirects` file (`/* /index.html 200`) provides seamless SPA client-side routing.
