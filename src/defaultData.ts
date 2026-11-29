import type { PortfolioStore } from './types';

export const DEFAULT_DATA: PortfolioStore = {
  adminPin: '1234',
  profile: {
    name: 'Saduni Ranasinghe',
    tagline: 'Senior Educator, Academic Mentor & Curriculum Specialist',
    roles: [
      'Dedicated Educator',
      'Academic Mentor',
      'Curriculum Specialist',
      'Student Success Coach'
    ],
    heroBio:
      'Empowering students with structured learning methodologies, conceptual clarity, and exam-focused mentorship designed to unlock their highest academic potential.',
    aboutBio:
      'With over a decade of transformative educational leadership, I specialize in bridging complex theoretical concepts with intuitive, real-world analytical frameworks. Having mentored thousands of students across secondary and tertiary levels, my pedagogy focuses on active inquiry, continuous diagnostic paper clinics, and individualized student confidence building. Every curriculum is custom-engineered to ensure academic excellence, critical cognitive growth, and top-tier examination results.',
    location: 'Colombo, Sri Lanka • Islandwide & Online',
    phoneDisplay: '077 123 4567',
    whatsappNumber: '+94771234567',
    email: 'saduni.ranasinghe@example.com',
    portraitUrl:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80',
    portraitShape: 'circle',
    portraitZoom: 100,
    portraitOffsetY: 0,
    stats: [
      { id: '1', value: '6,500+', label: 'Students Guided' },
      { id: '2', value: '99.2%', label: 'Pass Rate' },
      { id: '3', value: '10+ Yrs', label: 'Teaching Experience' },
      { id: '4', value: '150+', label: 'Seminars Hosted' }
    ],
    socials: {
      facebook: 'https://facebook.com/',
      whatsapp: 'https://wa.me/94771234567',
      youtube: 'https://youtube.com/',
      linkedin: 'https://linkedin.com/',
      instagram: 'https://instagram.com/'
    }
  },
  philosophy: {
    title: 'Pedagogical Philosophy & Core Teaching Doctrine',
    subtitle: 'Cultivating Critical Thinking, Deep Conceptual Mastery, and Academic Resilience',
    quote:
      'True education is not the mechanical memorization of facts, but the ignition of intellectual curiosity and the discipline to think independently.',
    quoteAuthor: 'Saduni Ranasinghe',
    approach:
      'My pedagogical framework integrates cognitive scaffolding with active student dialogue. Rather than passive lecture delivery, every module is structured around deductive problem-solving, structured unit-by-unit revisions, and personalized paper clinics. Students develop not just examination mastery, but the lifelong analytical confidence required for university and professional success.',
    pillars: [
      {
        id: 'p1',
        title: 'Conceptual Clarity & Active Inquiry',
        description:
          'Deconstructing abstract theoretical concepts into visual, logical schemas that encourage interactive questioning and deep retention.',
        iconName: 'BookOpen'
      },
      {
        id: 'p2',
        title: 'Personalized Diagnostic Paper Clinics',
        description:
          'Continuous unit assessments with line-by-line marking feedback against official marking rubrics to eliminate repetitive errors.',
        iconName: 'Target'
      },
      {
        id: 'p3',
        title: 'Holistic Academic Discipline & Mentorship',
        description:
          'Nurturing student mindset, time-management protocols, stress resilience, and self-directed academic drive.',
        iconName: 'Sparkles'
      }
    ],
    photos: [
      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80'
    ]
  },
  experiences: [
    {
      id: 'exp1',
      role: 'Senior Academic Lecturer & Curriculum Specialist',
      institution: 'Apex Institute of Advanced Education',
      period: '2020 – Present',
      location: 'Colombo, Sri Lanka',
      bullets: [
        'Spearheaded advanced theory programs for 2,000+ enrolled students annually with islandwide top rankings.',
        'Developed standardized modular lecture tutorials, past paper analytical matrices, and multimedia teaching aids.',
        'Led monthly regional teacher training symposiums on innovative pedagogical delivery and student engagement.'
      ],
      images: [
        'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80'
      ]
    },
    {
      id: 'exp2',
      role: 'Visiting Faculty & Paper Clinic Director',
      institution: 'Metropolitan Higher Education Center',
      period: '2016 – 2020',
      location: 'Kandy & Online',
      bullets: [
        'Directed intensive examination booster seminars and targeted essay clinics across Western and Central provinces.',
        'Pioneered interactive digital whiteboard lecture recordings and hybrid blended learning pipelines during islandwide transition.',
        'Coached student delegates for national academic competitions with outstanding merit achievements.'
      ],
      images: [
        'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80'
      ]
    },
    {
      id: 'exp3',
      role: 'Lead Academic Mentor & Curriculum Developer',
      institution: 'National Youth Academic Foundation',
      period: '2014 – 2016',
      location: 'Colombo, Sri Lanka',
      bullets: [
        'Designed comprehensive foundation coursework tailored for underprivileged high-achieving scholarship recipients.',
        'Facilitated career counseling, academic roadmap planning, and university transition advisory sessions.'
      ],
      images: [
        'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80'
      ]
    }
  ],
  categories: ['All', 'Theory Batches', 'Paper Revision', 'Seminars', 'Mentorship'],
  works: [
    {
      id: 'w1',
      title: '2026 / 2027 Comprehensive Theory Masterclass',
      category: 'Theory Batches',
      schedule: 'Saturdays & Sundays • 8:30 AM – 12:30 PM (Physical & Live Online Zoom)',
      description:
        'Exhaustive syllabus coverage featuring illustrated color study packs, unit-by-unit past paper discussions, and monthly diagnostic mock exams with individual grading clinics.',
      images: [
        'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'w2',
      title: 'Target Paper Clinic & Fast-Track Revision Series',
      category: 'Paper Revision',
      schedule: 'Wednesdays & Fridays • 4:00 PM – 7:00 PM',
      description:
        'Time-pressured simulation tests, marking scheme deconstructions, model structured essay blueprints, and personalized weakness correction sheets.',
      images: [
        'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'w3',
      title: 'National Exam Strategy & Motivational Seminars',
      category: 'Seminars',
      schedule: 'Monthly Islandwide Weekend Sessions • Colombo, Kandy, Galle & Zoom',
      description:
        'High-impact auditorium sessions addressing examination psychology, memory consolidation techniques, time distribution strategies, and high-probability question forecasts.',
      images: [
        'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'w4',
      title: '1-on-1 Academic Mentorship & Resource Portal',
      category: 'Mentorship',
      schedule: 'Flexible Individual Appointments • Dedicated LMS Portal',
      description:
        'Customized developmental coaching, recorded lesson vault access, question bank clearance, and parent-student academic milestone reviews.',
      images: [
        'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?auto=format&fit=crop&w=1000&q=80'
      ]
    }
  ],
  research: {
    title:
      'Cognitive Scaffolding & Diagnostic Paper Clinics: Enhancing Abstract Conceptual Retention in Pre-University Learners',
    authors: 'Saduni Ranasinghe (Lead Author & Principal Investigator)',
    institution: 'Department of Education & Curriculum Studies',
    category: 'Applied Pedagogical Research & Curriculum Design',
    year: '2025 – 2026',
    fileSize: 'PDF • 2.8 MB',
    abstract:
      'This empirical investigation assesses the efficacy of iterative diagnostic paper clinics coupled with visual cognitive scaffolding frameworks in secondary and pre-university learning cohorts. Analyzing longitudinal performance data across 1,200 participating students, the study demonstrates statistically significant gains in higher-order analytical problem solving compared to conventional rote instruction models.',
    methodology:
      'Mixed-method quantitative cohort tracking combined with qualitative student cognitive self-efficacy assessments. Longitudinal trials utilized double-blind rubric evaluation, biometric response markers during timed examinations, and structured formative diagnostic tracking across 12-month instructional cycles.',
    findings: [
      '34.8% measured improvement in structured essay question analytical depth among intervention cohorts.',
      'Statistically significant reduction in student exam anxiety indices through periodic simulated test conditions.',
      '92.4% transfer rate of core diagnostic correction protocols into self-regulated independent study habits.',
      'Standardized rubric adoption resulted in a 41% decrease in recurring misconception errors during final revisions.'
    ]
  },
  swot: {
    strengths: [
      '10+ years of proven academic excellence with consistent islandwide top rankers',
      'Proprietary structured study packs, past paper matrices, and visual mind maps',
      'High student retention and 99.2% overall batch examination pass rate',
      'Personalized diagnostic feedback system addressing individual conceptual gaps'
    ],
    weaknesses: [
      'High demand limits available physical seating slots for localized auditorium sessions',
      'Time-intensive personalized paper marking requiring extensive schedule allocation',
      'Geographical travel constraints for in-person outer-province seminar requests'
    ],
    opportunities: [
      'Expansion of AI-assisted diagnostic student progress dashboards on digital LMS',
      'Islandwide hybrid revision franchises in major educational hubs (Kandy, Galle, Kurunegala)',
      'Publication of standardized secondary school study guides and problem workbooks',
      'Institutional partnerships with international colleges and scholarship foundations'
    ],
    threats: [
      'Unpredictable national examination schedule shifts and sudden syllabus revisions',
      'Digital access disparities and internet bandwidth variations for remote rural students',
      'Proliferation of unverified, low-quality commercial revision content across social media'
    ]
  },
  artifacts: [
    {
      id: 'art1',
      title: 'Modular Lesson Plan: High-Order Cognitive Scaffolding',
      category: 'Instructional Blueprint',
      description:
        'A structured 4-phase pedagogical lesson architecture detailing inquiry prompts, cooperative group problem analysis, guided paper writing, and formative diagnostic assessment checkpoints.',
      previewImage:
        'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
      pdfKey: 'pdf_artifact_art1',
      fileName: 'Lesson_Plan_Cognitive_Scaffolding.pdf',
      fileSize: 'PDF • 1.4 MB'
    },
    {
      id: 'art2',
      title: 'Comprehensive Exam Paper Marking & Diagnostic Rubric',
      category: 'Assessment Framework',
      description:
        'The official multi-tier diagnostic grading rubric utilized during paper clinics to provide actionable point-by-point feedback across conceptual understanding, structure, and execution.',
      previewImage:
        'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80',
      pdfKey: 'pdf_artifact_art2',
      fileName: 'Diagnostic_Assessment_Rubric.pdf',
      fileSize: 'PDF • 1.1 MB'
    },
    {
      id: 'art3',
      title: 'Student Independent Revision & Time Allocation Matrix',
      category: 'Mentorship Tool',
      description:
        'An adaptable 16-week study schedule and active recall planner designed to optimize student revision cycles, past paper timed practice, and cognitive recovery periods.',
      previewImage:
        'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80',
      pdfKey: 'pdf_artifact_art3',
      fileName: 'Revision_Time_Allocation_Matrix.pdf',
      fileSize: 'PDF • 950 KB'
    }
  ],
  reviews: [
    {
      id: 'r1',
      name: 'Kavindi Perera',
      role: '2025 Batch Student (District Ranker)',
      rating: 5,
      text: 'Miss Saduni explains even the most complex lessons in a calm, logical way. Her short-note booklets and weekly paper discussions completely transformed my confidence before the final exam!',
      approved: true,
      date: '2026-09-18'
    },
    {
      id: 'r2',
      name: 'Nethmi Wijesinghe',
      role: 'Online Revision Student',
      rating: 5,
      text: 'The most organized online classes I have ever attended. Every session is interactive, clear, and the individual feedback on mock papers helped me jump from a C to an A.',
      approved: true,
      date: '2026-10-05'
    },
    {
      id: 'r3',
      name: 'Mrs. Dilani Jayawardena',
      role: 'Parent of 2026 Batch Student',
      rating: 5,
      text: 'A truly dedicated educator who genuinely cares about her students’ discipline and academic growth. Highly recommended for both theory and revision classes.',
      approved: true,
      date: '2026-10-29'
    }
  ],
  messages: [
    {
      id: 'm1',
      name: 'Tharushi Silva',
      phone: '+94 71 234 5678',
      subject: 'Inquiry: 2026 / 2027 Theory & Revision Masterclass',
      message:
        'Hello Miss, I would like to know how to register for the upcoming Sunday online revision intake and receive the printed study pack.',
      date: '2026-11-10 14:30',
      read: false
    }
  ]
};
