import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import type {
  BranchItem,
  CourseCategory,
  CourseItem,
  DirectorProfile,
  EnquiryItem,
  HeroBanner,
  HomeSectionsConfig,
  NavLinkItem,
  PublicSiteData,
  ResultItem,
  StudentProfile,
  TeacherProfile,
  WebsiteSettings,
  WhyChooseItem,
} from '../src/types/site.ts';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const dbPath = path.join(dataDir, 'academic_plus.db');
export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const DEFAULT_NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', path: '/', enabled: true },
  { label: 'About Us', path: '/about', enabled: true },
  { label: 'Courses', path: '/courses', enabled: true },
  { label: 'Students', path: '/students', enabled: true },
  { label: 'Results', path: '/results', enabled: true },
  { label: 'Branches', path: '/branches', enabled: true },
  { label: 'Contact', path: '/contact', enabled: true },
];

const DEFAULT_HOME_SECTIONS: HomeSectionsConfig = {
  hero: true,
  director: true,
  courses: true,
  whyChoose: true,
  teachers: true,
  students: true,
  results: true,
  branches: true,
  contact: true,
};

const DEFAULT_WHY_CHOOSE: WhyChooseItem[] = [
  {
    title: 'Experienced Academic Counsellors',
    description:
      'Structured guidance across medical, nursing, pharmacy, paramedical, and higher education admission cycles with accurate eligibility verification.',
  },
  {
    title: 'Personalized One-on-One Mentorship',
    description:
      'Every student and parent receives individual counselling tailored to exam scores, regulatory eligibility, budget, and long-term career goals.',
  },
  {
    title: 'Transparent Admission Process',
    description:
      'Clear information on NEET, state, and university admission rules, fee structures, and official counselling rounds with zero misleading promises.',
  },
  {
    title: 'Complete Documentation & Choice Filling Support',
    description:
      'Step-by-step assistance with registration, document verification, college shortlisting, and reporting across state and national counselling portals.',
  },
  {
    title: 'Dedicated Regional Presence',
    description:
      'Accessible in-person counselling offices in Bhilwara and Udaipur, Rajasthan, with our upcoming expansion to Ahmedabad, Gujarat.',
  },
];

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      username TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL DEFAULT 'Administrator',
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      admin_id INTEGER NOT NULL,
      is_env_admin INTEGER NOT NULL DEFAULT 0,
      env_email TEXT,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS website_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      site_title TEXT NOT NULL,
      site_tagline TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      footer_about TEXT NOT NULL,
      footer_address TEXT NOT NULL,
      footer_copyright TEXT NOT NULL,
      call_number TEXT NOT NULL,
      whatsapp_number TEXT NOT NULL,
      whatsapp_default_message TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      social_facebook TEXT NOT NULL DEFAULT '',
      social_instagram TEXT NOT NULL DEFAULT '',
      social_youtube TEXT NOT NULL DEFAULT '',
      social_linkedin TEXT NOT NULL DEFAULT '',
      promo_banner_enabled INTEGER NOT NULL DEFAULT 1,
      promo_banner_text TEXT NOT NULL DEFAULT '',
      nav_links_json TEXT NOT NULL,
      home_sections_json TEXT NOT NULL,
      why_choose_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      badge_text TEXT NOT NULL DEFAULT '',
      headline TEXT NOT NULL,
      subheadline TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      primary_cta_label TEXT NOT NULL DEFAULT 'Explore Courses',
      primary_cta_link TEXT NOT NULL DEFAULT '/courses',
      secondary_cta_label TEXT NOT NULL DEFAULT 'Contact Us',
      secondary_cta_link TEXT NOT NULL DEFAULT '/contact',
      image_url TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS director_profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL,
      designation TEXT NOT NULL,
      organization TEXT NOT NULL,
      photo_url TEXT NOT NULL,
      short_bio TEXT NOT NULL,
      full_bio TEXT NOT NULL,
      vision TEXT NOT NULL,
      mission TEXT NOT NULL,
      counselling_approach TEXT NOT NULL,
      quote TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS course_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL DEFAULT '',
      short_description TEXT NOT NULL DEFAULT '',
      details TEXT NOT NULL DEFAULT '',
      eligibility_note TEXT NOT NULL DEFAULT '',
      duration TEXT NOT NULL DEFAULT '',
      icon_name TEXT NOT NULL DEFAULT 'GraduationCap',
      image_url TEXT NOT NULL DEFAULT '',
      is_popular INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (category_id) REFERENCES course_categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      photo_url TEXT NOT NULL DEFAULT '',
      course_or_achievement TEXT NOT NULL DEFAULT '',
      college_name TEXT NOT NULL DEFAULT '',
      achievement_details TEXT NOT NULL DEFAULT '',
      academic_year TEXT NOT NULL DEFAULT '2026–27',
      is_demo INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS teachers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      photo_url TEXT NOT NULL DEFAULT '',
      qualification TEXT NOT NULL DEFAULT '',
      specialization TEXT NOT NULL DEFAULT '',
      short_intro TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_name TEXT NOT NULL,
      photo_url TEXT NOT NULL DEFAULT '',
      course TEXT NOT NULL DEFAULT '',
      college_name TEXT NOT NULL DEFAULT '',
      academic_year TEXT NOT NULL DEFAULT '2026–27',
      achievement_highlight TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS branches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'operational',
      address TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      timings TEXT NOT NULL DEFAULT 'Mon – Sat, 10:00 AM – 6:30 PM',
      maps_url TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      is_main INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_name TEXT NOT NULL,
      mobile_number TEXT NOT NULL,
      interested_course TEXT NOT NULL,
      preferred_branch TEXT NOT NULL,
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedInitialData();
}

function seedInitialData(): void {
  const settingsRow = db.prepare('SELECT id FROM website_settings WHERE id = 1').get();
  if (!settingsRow) {
    db.prepare(`
      INSERT INTO website_settings (
        id, site_title, site_tagline, logo_url,
        footer_about, footer_address, footer_copyright,
        call_number, whatsapp_number, whatsapp_default_message, contact_email,
        social_facebook, social_instagram, social_youtube, social_linkedin,
        promo_banner_enabled, promo_banner_text,
        nav_links_json, home_sections_json, why_choose_json
      ) VALUES (
        1, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?,
        ?, ?, ?
      )
    `).run(
      'ACADEMIC PLUS',
      'Your Gateway to a Medical Career.',
      '/assets/brand/logo.png',
      'Academic Plus is a dedicated medical and higher education admission counselling organization led by Dr. Ajay Singh Amera, supporting students across Bhilwara, Udaipur, and upcoming Ahmedabad with transparent, rule-compliant guidance.',
      '5-R-40, RC Vyas, Near Mother Terassa School, Choti Puliya Road, Bhilwara, Rajasthan',
      '© 2026 Academic Plus. All rights reserved.',
      '9413669776',
      '919413669776',
      'Hello Academic Plus, I would like admission counselling information for 2026-27.',
      'info@academicplus.in',
      '',
      '',
      '',
      '',
      1,
      'Admission Counselling Open 2026–27 for Medical, Nursing, Pharmacy, Paramedical & Higher Education Programs',
      JSON.stringify(DEFAULT_NAV_LINKS),
      JSON.stringify(DEFAULT_HOME_SECTIONS),
      JSON.stringify(DEFAULT_WHY_CHOOSE)
    );
  }

  const bannerCount = db.prepare('SELECT COUNT(*) as c FROM banners').get() as { c: number };
  if (bannerCount.c === 0) {
    db.prepare(`
      INSERT INTO banners (
        badge_text, headline, subheadline, description,
        primary_cta_label, primary_cta_link,
        secondary_cta_label, secondary_cta_link,
        image_url, is_active, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
    `).run(
      'Admission Open 2026–27',
      'Your Gateway to a Medical Career.',
      'Medical & Higher Education Admission Counselling',
      'Under the visionary leadership of Dr. Ajay Singh Amera, Academic Plus guides aspiring students and families through MBBS, Nursing, Pharmacy, Paramedical, and Higher Education admissions with clarity, accuracy, and dedicated personal counselling.',
      'Explore Courses',
      '/courses',
      'Contact Us',
      '/contact',
      '/assets/brand/director.png'
    );
  }

  const directorRow = db.prepare('SELECT id FROM director_profile WHERE id = 1').get();
  if (!directorRow) {
    db.prepare(`
      INSERT INTO director_profile (
        id, name, designation, organization, photo_url,
        short_bio, full_bio, vision, mission, counselling_approach, quote
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Dr. Ajay Singh Amera',
      'Director',
      'Academic Plus',
      '/assets/brand/director.png',
      'Leading Academic Plus with a student-first ethos, Dr. Ajay Singh Amera mentors aspiring medical, healthcare, and higher education students across Rajasthan and Gujarat with ethical, structured admission counselling.',
      'Dr. Ajay Singh Amera founded Academic Plus to bring structured, honest, and student-centric counselling to families navigating medical, allied healthcare, and professional higher education admissions. With deep familiarity with national and state counselling procedures, college recognition norms, and academic career pathways, he personally oversees mentoring frameworks at our Bhilwara and Udaipur centres while preparing for our upcoming expansion in Ahmedabad.',
      'To be Rajasthan and Gujarat’s most trusted educational counselling institution—empowering students and parents to make informed, merit-aligned decisions for lifelong medical and professional careers.',
      'To deliver accurate, transparent, and personalized admission guidance across Medical, Nursing, Pharmacy, Paramedical, and Higher Education courses strictly aligned with applicable regulatory and institutional eligibility norms.',
      'Our counselling begins with listening carefully to each student’s academic profile, exam scores, eligibility criteria, and family priorities. We map verified institutional options, clarify NEET and university regulatory rules, assist with registration and documentation, and stay beside every student from choice filling to campus onboarding.',
      'Dream big—with the right guidance, transparent planning, and steady mentorship, every deserving student can build a bright future.'
    );
  }

  const categoryCount = db.prepare('SELECT COUNT(*) as c FROM course_categories').get() as { c: number };
  if (categoryCount.c === 0) {
    const insertCat = db.prepare(
      'INSERT INTO course_categories (name, slug, description, display_order) VALUES (?, ?, ?, ?)'
    );
    const categoriesSeed = [
      {
        name: 'Higher Education',
        slug: 'higher-education',
        description: 'Undergraduate medical, dental, AYUSH, physiotherapy, and naturopathy degree programmes.',
        order: 1,
      },
      {
        name: 'Nursing',
        slug: 'nursing',
        description: 'Recognized diploma, undergraduate, and postgraduate nursing pathways for clinical healthcare careers.',
        order: 2,
      },
      {
        name: 'Pharmacy',
        slug: 'pharmacy',
        description: 'Pharmaceutical sciences programmes preparing licensed pharmacists and research professionals.',
        order: 3,
      },
      {
        name: 'Paramedical',
        slug: 'paramedical',
        description: 'Job-oriented allied healthcare specialisations in diagnostics, imaging, cardiology, and emergency care.',
        order: 4,
      },
      {
        name: 'Other Courses',
        slug: 'other-courses',
        description: 'Integrated law, postgraduate management, and doctoral research programmes.',
        order: 5,
      },
    ];

    const catIds: Record<string, number> = {};
    for (const cat of categoriesSeed) {
      const info = insertCat.run(cat.name, cat.slug, cat.description, cat.order);
      catIds[cat.slug] = Number(info.lastInsertRowid);
    }

    const insertCourse = db.prepare(`
      INSERT INTO courses (
        category_id, name, short_name, short_description, details,
        eligibility_note, duration, icon_name, image_url, is_popular, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const coursesSeed = [
      // Higher Education
      {
        cat: 'higher-education',
        name: 'MBBS',
        short: 'MBBS',
        desc: 'Bachelor of Medicine and Bachelor of Surgery — the premier clinical medical degree.',
        details:
          'Comprehensive 4.5-year academic curriculum followed by 1 year of compulsory rotating medical internship. We guide candidates through All India Quota (MCC), state counselling rounds, and recognized government, private, and deemed medical colleges.',
        eligibility:
          'Requires 10+2 with Physics, Chemistry & Biology and a valid NEET-UG qualifying score as per NMC regulations.',
        duration: '5.5 Years (incl. Internship)',
        icon: 'Stethoscope',
        popular: 1,
        order: 1,
      },
      {
        cat: 'higher-education',
        name: 'BDS',
        short: 'BDS',
        desc: 'Bachelor of Dental Surgery focusing on oral healthcare, orthodontics, and dental surgery.',
        details:
          'Structured dental degree combining preclinical sciences, clinical postings, and a 1-year internship at recognized dental colleges across India.',
        eligibility:
          'Requires 10+2 (PCB) and valid NEET-UG qualification according to Dental Council of India (DCI) norms.',
        duration: '5 Years (incl. Internship)',
        icon: 'HeartPulse',
        popular: 1,
        order: 2,
      },
      {
        cat: 'higher-education',
        name: 'BHMS',
        short: 'BHMS',
        desc: 'Bachelor of Homeopathic Medicine and Surgery for holistic clinical practice.',
        details:
          'Undergraduate AYUSH medical degree covering anatomy, physiology, homeopathic materia medica, clinical case-taking, and a 1-year compulsory internship.',
        eligibility:
          'Requires 10+2 (PCB) and valid NEET-UG qualification as per NCH / AACCC & state AYUSH counselling rules.',
        duration: '5.5 Years (incl. Internship)',
        icon: 'Activity',
        popular: 0,
        order: 3,
      },
      {
        cat: 'higher-education',
        name: 'BAMS',
        short: 'BAMS',
        desc: 'Bachelor of Ayurvedic Medicine and Surgery blending traditional Ayurveda and modern diagnostics.',
        details:
          'Recognized AYUSH degree training graduates in Ayurvedic clinical medicine, surgery, preventive healthcare, and hospital internship.',
        eligibility:
          'Requires 10+2 (PCB) and valid NEET-UG qualification per NCISM and AYUSH counselling rules.',
        duration: '5.5 Years (incl. Internship)',
        icon: 'Leaf',
        popular: 1,
        order: 4,
      },
      {
        cat: 'higher-education',
        name: 'BPT',
        short: 'BPT',
        desc: 'Bachelor of Physiotherapy for musculoskeletal, neurological, and sports rehabilitation.',
        details:
          'Clinical undergraduate programme training physiotherapists for hospitals, orthopaedic centres, sports medicine clinics, and independent rehabilitation practices.',
        eligibility:
          'Requires 10+2 with Physics, Chemistry & Biology; admission follows respective state or university entrance/merit norms.',
        duration: '4.5 Years (incl. Internship)',
        icon: 'UserCheck',
        popular: 0,
        order: 5,
      },
      {
        cat: 'higher-education',
        name: 'BNYS',
        short: 'BNYS',
        desc: 'Bachelor of Naturopathy and Yogic Sciences focusing on preventive and natural healthcare.',
        details:
          'Integrative medical programme covering naturopathic therapies, therapeutic yoga, clinical nutrition, and holistic wellness hospital training.',
        eligibility:
          'Requires 10+2 with PCB; admission follows applicable state, AYUSH, or university eligibility guidelines.',
        duration: '5.5 Years (incl. Internship)',
        icon: 'Sparkles',
        popular: 0,
        order: 6,
      },

      // Nursing
      {
        cat: 'nursing',
        name: 'ANM',
        short: 'ANM',
        desc: 'Auxiliary Nurse Midwifery diploma focused on community health and maternal care.',
        details:
          'Foundational nursing diploma preparing healthcare workers for primary health centres, community clinics, and maternity care facilities.',
        eligibility:
          'Requires 10+2 pass from a recognized board meeting INC and state nursing council age and stream criteria.',
        duration: '2 Years',
        icon: 'HeartHandshake',
        popular: 0,
        order: 7,
      },
      {
        cat: 'nursing',
        name: 'GNM',
        short: 'GNM',
        desc: 'General Nursing and Midwifery diploma for hospital ward and clinical nursing roles.',
        details:
          'Practice-intensive nursing diploma covering medical-surgical nursing, paediatric care, midwifery, and supervised hospital clinical rotations.',
        eligibility:
          'Requires 10+2 with English (minimum marks per INC / State Nursing Council rules).',
        duration: '3 Years',
        icon: 'ShieldPlus',
        popular: 0,
        order: 8,
      },
      {
        cat: 'nursing',
        name: 'B.Sc Nursing',
        short: 'B.Sc Nursing',
        desc: 'Four-year undergraduate nursing degree with high demand in hospitals in India and abroad.',
        details:
          'Comprehensive bachelor’s degree in clinical nursing science, anatomy, pharmacology, community health, and nursing management with extensive hospital training.',
        eligibility:
          'Requires 10+2 with Physics, Chemistry, Biology & English and applicable state/university entrance test (e.g., RUHS / INC norms).',
        duration: '4 Years',
        icon: 'Cross',
        popular: 1,
        order: 9,
      },
      {
        cat: 'nursing',
        name: 'M.Sc Nursing',
        short: 'M.Sc Nursing',
        desc: 'Postgraduate specialization in clinical nursing, nursing education, and hospital administration.',
        details:
          'Advanced degree offering specializations such as Medical-Surgical, Paediatric, Psychiatric, OBG, and Community Health Nursing.',
        eligibility:
          'Requires B.Sc Nursing / Post Basic B.Sc Nursing, valid RN/RM registration, and minimum clinical experience per INC rules.',
        duration: '2 Years',
        icon: 'Award',
        popular: 0,
        order: 10,
      },

      // Pharmacy
      {
        cat: 'pharmacy',
        name: 'D.Pharmacy',
        short: 'D.Pharm',
        desc: 'Diploma in Pharmacy for retail pharmacy licensing, hospital dispensaries, and pharmaceutical sales.',
        details:
          'Career-focused PCI-aligned diploma covering pharmaceutics, pharmacology, hospital pharmacy practice, and mandatory practical training.',
        eligibility:
          'Requires 10+2 with Physics, Chemistry and Biology or Mathematics as per Pharmacy Council of India (PCI) norms.',
        duration: '2 Years',
        icon: 'Pill',
        popular: 0,
        order: 11,
      },
      {
        cat: 'pharmacy',
        name: 'B.Pharmacy',
        short: 'B.Pharm',
        desc: 'Bachelor of Pharmacy opening doors to pharmaceutical manufacturing, R&D, and clinical pharmacy.',
        details:
          'Four-year undergraduate degree spanning medicinal chemistry, drug formulation, quality assurance, regulatory affairs, and industrial pharmacy.',
        eligibility:
          'Requires 10+2 with PCM or PCB and applicable state/university admission criteria under PCI regulations.',
        duration: '4 Years',
        icon: 'FlaskConical',
        popular: 1,
        order: 12,
      },
      {
        cat: 'pharmacy',
        name: 'M.Pharmacy',
        short: 'M.Pharm',
        desc: 'Postgraduate research and specialization in pharmaceutics, pharmacology, and quality assurance.',
        details:
          'Specialized master’s degree geared toward pharmaceutical R&D, clinical trials, regulatory compliance, and academic teaching careers.',
        eligibility:
          'Requires B.Pharmacy from a PCI-approved institution; GPAT or university entrance rules apply per college.',
        duration: '2 Years',
        icon: 'Microscope',
        popular: 0,
        order: 13,
      },

      // Paramedical
      {
        cat: 'paramedical',
        name: 'Medical Laboratory Technology (DMLT)',
        short: 'DMLT',
        desc: 'Diagnostic pathology training in clinical biochemistry, microbiology, and haematology.',
        details:
          'Hands-on paramedical programme preparing laboratory technologists to operate modern diagnostic equipment and run clinical pathology workflows.',
        eligibility:
          'Requires 10+2 (Science stream preferred/required per respective state paramedical council & university norms).',
        duration: '2 Years',
        icon: 'TestTube2',
        popular: 1,
        order: 14,
      },
      {
        cat: 'paramedical',
        name: 'Radiology Technician (DRT)',
        short: 'DRT',
        desc: 'Medical imaging training covering X-ray, CT scan, MRI assistance, and radiation safety.',
        details:
          'Specialized diploma training students in diagnostic imaging operations, patient positioning, and hospital radiology department protocols.',
        eligibility:
          'Requires 10+2 (Science / PCB / PCM as prescribed by the state paramedical council or university).',
        duration: '2 Years',
        icon: 'ScanLine',
        popular: 0,
        order: 15,
      },
      {
        cat: 'paramedical',
        name: 'Cardiac Care',
        short: 'Cardiac Care',
        desc: 'Allied cardiology training in ECG, echocardiography assistance, and cardiac monitoring.',
        details:
          'Focused programme equipping healthcare technicians to support cardiologists in ICU, diagnostic cardiology labs, and cardiac care units.',
        eligibility:
          'Requires 10+2 with Science (PCB) subject to respective university or institution admission guidelines.',
        duration: '2–3 Years',
        icon: 'HeartPulse',
        popular: 0,
        order: 16,
      },
      {
        cat: 'paramedical',
        name: 'Cath Lab',
        short: 'Cath Lab',
        desc: 'Technical training in cardiac catheterization laboratory procedures and sterile instrumentation.',
        details:
          'Specialized allied-health curriculum training technicians to assist interventional cardiology teams during angiography and angioplasty workflows.',
        eligibility:
          'Requires 10+2 with Science stream per applicable paramedical institute or university eligibility rules.',
        duration: '2–3 Years',
        icon: 'Activity',
        popular: 0,
        order: 17,
      },
      {
        cat: 'paramedical',
        name: 'Emergency and Trauma',
        short: 'Emergency & Trauma',
        desc: 'Critical care and rapid-response training for emergency departments and trauma units.',
        details:
          'Prepares emergency medical technicians in triage support, trauma stabilization, life-support equipment handling, and ambulance/ER workflows.',
        eligibility:
          'Requires 10+2 (Science stream preferred/required per respective paramedical council and institution norms).',
        duration: '2–3 Years',
        icon: 'Ambulance',
        popular: 0,
        order: 18,
      },

      // Other Courses
      {
        cat: 'other-courses',
        name: 'BA + LLB',
        short: 'BA + LLB',
        desc: 'Five-year integrated undergraduate law degree combining humanities and legal studies.',
        details:
          'Bar Council of India (BCI) compliant integrated degree preparing graduates for litigation, corporate law, judicial services, and legal advisory.',
        eligibility:
          'Requires 10+2 from a recognized board; CLAT or university entrance/merit rules apply per institution.',
        duration: '5 Years',
        icon: 'Scale',
        popular: 0,
        order: 19,
      },
      {
        cat: 'other-courses',
        name: 'MBA',
        short: 'MBA',
        desc: 'Master of Business Administration including Healthcare & Hospital Management specialisations.',
        details:
          'Two-year postgraduate management programme covering finance, marketing, HR, operations, and hospital/healthcare administration.',
        eligibility:
          'Requires a recognized bachelor’s degree (minimum marks and CAT/CMAT/MAT/university entrance rules apply per college).',
        duration: '2 Years',
        icon: 'Briefcase',
        popular: 0,
        order: 20,
      },
      {
        cat: 'other-courses',
        name: 'PhD',
        short: 'PhD',
        desc: 'Doctoral research guidance across healthcare, life sciences, management, and humanities.',
        details:
          'Counselling support for identifying UGC-recognized universities, entrance test preparation timelines, and research proposal pathways.',
        eligibility:
          'Requires a relevant postgraduate degree with minimum qualifying marks and UGC-NET / university PhD entrance qualification per UGC norms.',
        duration: '3–5 Years',
        icon: 'BookOpen',
        popular: 0,
        order: 21,
      },
    ];

    for (const c of coursesSeed) {
      insertCourse.run(
        catIds[c.cat],
        c.name,
        c.short,
        c.desc,
        c.details,
        c.eligibility,
        c.duration,
        c.icon,
        '',
        c.popular,
        c.order
      );
    }
  }

  // Students: clearly identified sample showcase entries until real student profiles & photos are uploaded via Admin
  const studentCount = db.prepare('SELECT COUNT(*) as c FROM students').get() as { c: number };
  if (studentCount.c === 0) {
    const insertStudent = db.prepare(`
      INSERT INTO students (
        name, photo_url, course_or_achievement, college_name,
        achievement_details, academic_year, is_demo, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, 1, ?)
    `);
    const demoStudents = [
      {
        name: 'Sample Student Profile 01',
        course: 'MBBS Counselling Pathway',
        college: 'Update College Name in Admin Panel',
        details:
          'Sample showcase entry demonstrating the Academic Plus student carousel. Replace with genuine student photograph, name, college, and admission details from the Admin Dashboard.',
        year: '2026–27',
        order: 1,
      },
      {
        name: 'Sample Student Profile 02',
        course: 'B.Sc Nursing Admission Guidance',
        college: 'Update College Name in Admin Panel',
        details:
          'Sample showcase entry illustrating how nursing and healthcare student stories appear across desktop and mobile horizontal sliders.',
        year: '2026–27',
        order: 2,
      },
      {
        name: 'Sample Student Profile 03',
        course: 'B.Pharmacy Career Counselling',
        college: 'Update College Name in Admin Panel',
        details:
          'Sample showcase entry. Administrators can upload verified student photographs, edit descriptions, and reorder cards anytime.',
        year: '2026–27',
        order: 3,
      },
      {
        name: 'Sample Student Profile 04',
        course: 'Paramedical (DMLT / DRT) Pathway',
        college: 'Update College Name in Admin Panel',
        details:
          'Sample showcase entry reserved for verified Academic Plus student stories once supplied and approved for publication.',
        year: '2026–27',
        order: 4,
      },
    ];
    for (const s of demoStudents) {
      insertStudent.run(s.name, '', s.course, s.college, s.details, s.year, s.order);
    }
  }

  // IMPORTANT: Teachers table intentionally seeded with 0 rows so the Homepage Teacher section is completely hidden by default.
  // IMPORTANT: Results table intentionally seeded with 0 rows so no fabricated student results appear (honest empty state).

  const branchCount = db.prepare('SELECT COUNT(*) as c FROM branches').get() as { c: number };
  if (branchCount.c === 0) {
    const insertBranch = db.prepare(`
      INSERT INTO branches (
        name, city, status, address, phone, email, timings, maps_url, image_url, description, is_main, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertBranch.run(
      'Bhilwara – Main Branch',
      'Bhilwara, Rajasthan',
      'operational',
      '5-R-40, RC Vyas, Near Mother Terassa School, Choti Puliya Road, Bhilwara, Rajasthan',
      '9413669776',
      'info@academicplus.in',
      'Mon – Sat, 10:00 AM – 6:30 PM',
      'https://www.google.com/maps/search/?api=1&query=5-R-40+RC+Vyas+Near+Mother+Terassa+School+Choti+Puliya+Road+Bhilwara+Rajasthan',
      '',
      'Our flagship head office and main counselling centre in Bhilwara, offering direct one-on-one admission consultations with Dr. Ajay Singh Amera and our senior counselling team.',
      1,
      1
    );
    insertBranch.run(
      'Udaipur Branch',
      'Udaipur, Rajasthan',
      'operational',
      'Operational Centre — Address to be updated via Admin Panel, Udaipur, Rajasthan',
      '9413669776',
      'info@academicplus.in',
      'Mon – Sat, 10:00 AM – 6:30 PM',
      'https://www.google.com/maps/search/?api=1&query=Udaipur+Rajasthan',
      '',
      'Serving students and families across the Mewar region with full in-person counselling for Medical, Nursing, Pharmacy, Paramedical, and Higher Education programmes.',
      0,
      2
    );
    insertBranch.run(
      'Ahmedabad Branch',
      'Ahmedabad, Gujarat',
      'coming_soon',
      'Opening Soon in Ahmedabad, Gujarat',
      '9413669776',
      'info@academicplus.in',
      'Launching Soon — Prior Appointments via Bhilwara Head Office',
      'https://www.google.com/maps/search/?api=1&query=Ahmedabad+Gujarat',
      '',
      'Expanding Academic Plus’s trusted medical and higher education counselling footprint to Gujarat. Pre-counselling enquiries for Ahmedabad students are already open via WhatsApp and phone.',
      0,
      3
    );
  }
}

export function getWebsiteSettings(): WebsiteSettings {
  const row = db.prepare('SELECT * FROM website_settings WHERE id = 1').get() as Record<string, unknown>;
  let navLinks = DEFAULT_NAV_LINKS;
  let homeSections = DEFAULT_HOME_SECTIONS;
  let whyChoose = DEFAULT_WHY_CHOOSE;
  try {
    navLinks = JSON.parse(String(row.nav_links_json || '[]'));
  } catch {
    navLinks = DEFAULT_NAV_LINKS;
  }
  try {
    homeSections = { ...DEFAULT_HOME_SECTIONS, ...JSON.parse(String(row.home_sections_json || '{}')) };
  } catch {
    homeSections = DEFAULT_HOME_SECTIONS;
  }
  try {
    whyChoose = JSON.parse(String(row.why_choose_json || '[]'));
  } catch {
    whyChoose = DEFAULT_WHY_CHOOSE;
  }

  return {
    id: Number(row.id),
    site_title: String(row.site_title),
    site_tagline: String(row.site_tagline),
    logo_url: String(row.logo_url),
    footer_about: String(row.footer_about),
    footer_address: String(row.footer_address),
    footer_copyright: String(row.footer_copyright),
    call_number: String(row.call_number),
    whatsapp_number: String(row.whatsapp_number),
    whatsapp_default_message: String(row.whatsapp_default_message),
    contact_email: String(row.contact_email),
    social_facebook: String(row.social_facebook || ''),
    social_instagram: String(row.social_instagram || ''),
    social_youtube: String(row.social_youtube || ''),
    social_linkedin: String(row.social_linkedin || ''),
    promo_banner_enabled: Boolean(row.promo_banner_enabled),
    promo_banner_text: String(row.promo_banner_text || ''),
    nav_links: navLinks,
    home_sections: homeSections,
    why_choose: whyChoose,
    updated_at: String(row.updated_at),
  };
}

export function getPublicSiteData(): PublicSiteData {
  const settings = getWebsiteSettings();
  const bannersRaw = db
    .prepare('SELECT * FROM banners ORDER BY display_order ASC, id ASC')
    .all() as Record<string, unknown>[];
  const banners: HeroBanner[] = bannersRaw.map((b) => ({
    id: Number(b.id),
    badge_text: String(b.badge_text || ''),
    headline: String(b.headline || ''),
    subheadline: String(b.subheadline || ''),
    description: String(b.description || ''),
    primary_cta_label: String(b.primary_cta_label || ''),
    primary_cta_link: String(b.primary_cta_link || '/courses'),
    secondary_cta_label: String(b.secondary_cta_label || ''),
    secondary_cta_link: String(b.secondary_cta_link || '/contact'),
    image_url: String(b.image_url || ''),
    is_active: Boolean(b.is_active),
    display_order: Number(b.display_order || 1),
  }));

  const directorRow = db.prepare('SELECT * FROM director_profile WHERE id = 1').get() as Record<string, unknown>;
  const director: DirectorProfile = {
    id: Number(directorRow.id),
    name: String(directorRow.name),
    designation: String(directorRow.designation),
    organization: String(directorRow.organization),
    photo_url: String(directorRow.photo_url),
    short_bio: String(directorRow.short_bio),
    full_bio: String(directorRow.full_bio),
    vision: String(directorRow.vision),
    mission: String(directorRow.mission),
    counselling_approach: String(directorRow.counselling_approach),
    quote: String(directorRow.quote),
    updated_at: String(directorRow.updated_at),
  };

  const categories = db
    .prepare('SELECT * FROM course_categories ORDER BY display_order ASC, id ASC')
    .all() as CourseCategory[];

  const coursesRaw = db
    .prepare(`
      SELECT c.*, cat.name as category_name, cat.slug as category_slug
      FROM courses c
      JOIN course_categories cat ON c.category_id = cat.id
      ORDER BY cat.display_order ASC, c.display_order ASC, c.id ASC
    `)
    .all() as Record<string, unknown>[];
  const courses: CourseItem[] = coursesRaw.map((c) => ({
    id: Number(c.id),
    category_id: Number(c.category_id),
    category_name: String(c.category_name || ''),
    category_slug: String(c.category_slug || ''),
    name: String(c.name),
    short_name: String(c.short_name || c.name),
    short_description: String(c.short_description || ''),
    details: String(c.details || ''),
    eligibility_note: String(c.eligibility_note || ''),
    duration: String(c.duration || ''),
    icon_name: String(c.icon_name || 'GraduationCap'),
    image_url: String(c.image_url || ''),
    is_popular: Boolean(c.is_popular),
    display_order: Number(c.display_order || 1),
  }));

  const studentsRaw = db
    .prepare('SELECT * FROM students ORDER BY display_order ASC, id ASC')
    .all() as Record<string, unknown>[];
  const students: StudentProfile[] = studentsRaw.map((s) => ({
    id: Number(s.id),
    name: String(s.name),
    photo_url: String(s.photo_url || ''),
    course_or_achievement: String(s.course_or_achievement || ''),
    college_name: String(s.college_name || ''),
    achievement_details: String(s.achievement_details || ''),
    academic_year: String(s.academic_year || ''),
    is_demo: Boolean(s.is_demo),
    display_order: Number(s.display_order || 1),
  }));

  const teachers = db
    .prepare('SELECT * FROM teachers ORDER BY display_order ASC, id ASC')
    .all() as TeacherProfile[];

  const results = db
    .prepare('SELECT * FROM results ORDER BY display_order ASC, id DESC')
    .all() as ResultItem[];

  const branchesRaw = db
    .prepare('SELECT * FROM branches ORDER BY display_order ASC, id ASC')
    .all() as Record<string, unknown>[];
  const branches: BranchItem[] = branchesRaw.map((b) => ({
    id: Number(b.id),
    name: String(b.name),
    city: String(b.city),
    status: b.status === 'coming_soon' ? 'coming_soon' : 'operational',
    address: String(b.address || ''),
    phone: String(b.phone || ''),
    email: String(b.email || ''),
    timings: String(b.timings || ''),
    maps_url: String(b.maps_url || ''),
    image_url: String(b.image_url || ''),
    description: String(b.description || ''),
    is_main: Boolean(b.is_main),
    display_order: Number(b.display_order || 1),
  }));

  return {
    settings,
    banners,
    director,
    categories,
    courses,
    students,
    teachers,
    results,
    branches,
  };
}

export function getRecentEnquiries(limit = 50): EnquiryItem[] {
  return db
    .prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT ?')
    .all(limit) as EnquiryItem[];
}
