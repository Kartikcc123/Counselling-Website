import { Binary, MongoClient, type Collection, type Db, type Document } from 'mongodb';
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
} from '../src/types/site.js';

export interface CounterDoc {
  _id: string;
  seq: number;
}

export interface AdminUserDoc {
  id: number;
  email: string;
  username: string;
  full_name: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
}

export interface AdminSessionDoc {
  token: string;
  admin_id: number;
  is_env_admin: boolean;
  env_email: string | null;
  expires_at: string;
  expires_at_date: Date;
  created_at: string;
}

export interface UploadedMediaDoc {
  filename: string;
  content_type: string;
  size: number;
  data: Binary;
  created_at: string;
}

export const COLLECTIONS = {
  counters: 'counters',
  adminUsers: 'admin_users',
  adminSessions: 'admin_sessions',
  uploadedMedia: 'uploaded_media',
  websiteSettings: 'website_settings',
  banners: 'banners',
  directorProfile: 'director_profile',
  courseCategories: 'course_categories',
  courses: 'courses',
  students: 'students',
  teachers: 'teachers',
  results: 'results',
  branches: 'branches',
  enquiries: 'enquiries',
} as const;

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

let client: MongoClient | null = null;
let database: Db | null = null;
let connectPromise: Promise<Db> | null = null;

function getMongoConfig(): { uri: string; dbName: string } {
  const uri = (process.env.MONGODB_URI || '').trim();
  const dbName = (process.env.MONGODB_DB || 'counselling_website').trim() || 'counselling_website';
  if (!uri) {
    throw new Error(
      'MONGODB_URI is not set. Please configure MONGODB_URI in your .env file or hosting environment.'
    );
  }
  return { uri, dbName };
}

export async function connectToDatabase(): Promise<Db> {
  if (database) {
    return database;
  }
  if (!connectPromise) {
    connectPromise = (async () => {
      const { uri, dbName } = getMongoConfig();
      const nextClient = new MongoClient(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000,
      });
      await nextClient.connect();
      client = nextClient;
      database = nextClient.db(dbName);
      return database;
    })().catch((err) => {
      connectPromise = null;
      throw err;
    });
  }
  return connectPromise;
}

export function getDb(): Db {
  if (!database) {
    throw new Error('MongoDB is not connected yet. Call initDatabase() before querying.');
  }
  return database;
}

export function getCollection<T extends Document = Document>(name: string): Collection<T> {
  return getDb().collection<T>(name);
}

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    database = null;
    connectPromise = null;
  }
}

export async function getNextSequence(sequenceName: string): Promise<number> {
  const counters = getCollection<CounterDoc>(COLLECTIONS.counters);
  const result = await counters.findOneAndUpdate(
    { _id: sequenceName },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  return Number(result?.seq ?? 1);
}

export async function getMaxDisplayOrder(collectionName: string): Promise<number> {
  const doc = await getCollection(collectionName)
    .find({}, { projection: { display_order: 1 } })
    .sort({ display_order: -1 })
    .limit(1)
    .next();
  return Number(doc?.display_order ?? 0);
}

async function ensureIndexes(): Promise<void> {
  await Promise.all([
    getCollection<AdminUserDoc>(COLLECTIONS.adminUsers).createIndex({ id: 1 }, { unique: true }),
    getCollection<AdminUserDoc>(COLLECTIONS.adminUsers).createIndex({ email: 1 }, { unique: true }),
    getCollection<AdminUserDoc>(COLLECTIONS.adminUsers).createIndex({ username: 1 }, { unique: true }),

    getCollection<AdminSessionDoc>(COLLECTIONS.adminSessions).createIndex({ token: 1 }, { unique: true }),
    getCollection<AdminSessionDoc>(COLLECTIONS.adminSessions).createIndex(
      { expires_at_date: 1 },
      { expireAfterSeconds: 0 }
    ),

    getCollection<WebsiteSettings>(COLLECTIONS.websiteSettings).createIndex({ id: 1 }, { unique: true }),
    getCollection<HeroBanner>(COLLECTIONS.banners).createIndex({ id: 1 }, { unique: true }),
    getCollection<DirectorProfile>(COLLECTIONS.directorProfile).createIndex({ id: 1 }, { unique: true }),

    getCollection<CourseCategory>(COLLECTIONS.courseCategories).createIndex({ id: 1 }, { unique: true }),
    getCollection<CourseCategory>(COLLECTIONS.courseCategories).createIndex({ slug: 1 }, { unique: true }),

    getCollection<CourseItem>(COLLECTIONS.courses).createIndex({ id: 1 }, { unique: true }),
    getCollection<CourseItem>(COLLECTIONS.courses).createIndex({ category_id: 1 }),

    getCollection<StudentProfile>(COLLECTIONS.students).createIndex({ id: 1 }, { unique: true }),
    getCollection<TeacherProfile>(COLLECTIONS.teachers).createIndex({ id: 1 }, { unique: true }),
    getCollection<ResultItem>(COLLECTIONS.results).createIndex({ id: 1 }, { unique: true }),
    getCollection<BranchItem>(COLLECTIONS.branches).createIndex({ id: 1 }, { unique: true }),

    getCollection<EnquiryItem>(COLLECTIONS.enquiries).createIndex({ id: 1 }, { unique: true }),
    getCollection<EnquiryItem>(COLLECTIONS.enquiries).createIndex({ status: 1 }),
    getCollection<UploadedMediaDoc>(COLLECTIONS.uploadedMedia).createIndex(
      { filename: 1 },
      { unique: true }
    ),
  ]);
}

export async function initDatabase(): Promise<void> {
  await connectToDatabase();
  await ensureIndexes();
  await seedInitialData();
}

async function seedInitialData(): Promise<void> {
  const now = new Date().toISOString();

  const settingsCol = getCollection<WebsiteSettings>(COLLECTIONS.websiteSettings);
  await settingsCol.updateOne(
    { id: 1 },
    {
      $setOnInsert: {
        id: 1,
        site_title: 'ACADEMIC PLUS',
        site_tagline: 'Your Gateway to a Medical Career.',
        logo_url: '/assets/brand/logo.png',
        footer_about:
          'Academic Plus is a dedicated medical and higher education admission counselling organization led by Dr. Ajay Singh Amera, supporting students across Bhilwara, Udaipur, and upcoming Ahmedabad with transparent, rule-compliant guidance.',
        footer_address:
          '5-R-40, RC Vyas, Near Mother Terassa School, Choti Puliya Road, Bhilwara, Rajasthan',
        footer_copyright: '© 2026 Academic Plus. All rights reserved.',
        call_number: '9413669776',
        whatsapp_number: '919413669776',
        whatsapp_default_message:
          'Hello Academic Plus, I would like admission counselling information for 2026-27.',
        contact_email: 'info@academicplus.in',
        social_facebook: '',
        social_instagram: '',
        social_youtube: '',
        social_linkedin: '',
        promo_banner_enabled: true,
        promo_banner_text:
          'Admission Counselling Open 2026–27 for Medical, Nursing, Pharmacy, Paramedical & Higher Education Programs',
        nav_links: DEFAULT_NAV_LINKS,
        home_sections: DEFAULT_HOME_SECTIONS,
        why_choose: DEFAULT_WHY_CHOOSE,
        updated_at: now,
      },
    },
    { upsert: true }
  );

  const bannersCol = getCollection<HeroBanner>(COLLECTIONS.banners);
  if ((await bannersCol.countDocuments()) === 0) {
    const id = await getNextSequence(COLLECTIONS.banners);
    await bannersCol.insertOne({
      id,
      badge_text: 'Admission Open 2026–27',
      headline: 'Your Gateway to a Medical Career.',
      subheadline: 'Medical & Higher Education Admission Counselling',
      description:
        'Under the visionary leadership of Dr. Ajay Singh Amera, Academic Plus guides aspiring students and families through MBBS, Nursing, Pharmacy, Paramedical, and Higher Education admissions with clarity, accuracy, and dedicated personal counselling.',
      primary_cta_label: 'Explore Courses',
      primary_cta_link: '/courses',
      secondary_cta_label: 'Contact Us',
      secondary_cta_link: '/contact',
      image_url: '/assets/brand/director.png',
      is_active: true,
      display_order: 1,
    });
  }

  const directorCol = getCollection<DirectorProfile>(COLLECTIONS.directorProfile);
  await directorCol.updateOne(
    { id: 1 },
    {
      $setOnInsert: {
        id: 1,
        name: 'Dr. Ajay Singh Amera',
        designation: 'Director',
        organization: 'Academic Plus',
        photo_url: '/assets/brand/director.png',
        short_bio:
          'Leading Academic Plus with a student-first ethos, Dr. Ajay Singh Amera mentors aspiring medical, healthcare, and higher education students across Rajasthan and Gujarat with ethical, structured admission counselling.',
        full_bio:
          'Dr. Ajay Singh Amera founded Academic Plus to bring structured, honest, and student-centric counselling to families navigating medical, allied healthcare, and professional higher education admissions. With deep familiarity with national and state counselling procedures, college recognition norms, and academic career pathways, he personally oversees mentoring frameworks at our Bhilwara and Udaipur centres while preparing for our upcoming expansion in Ahmedabad.',
        vision:
          'To be Rajasthan and Gujarat’s most trusted educational counselling institution—empowering students and parents to make informed, merit-aligned decisions for lifelong medical and professional careers.',
        mission:
          'To deliver accurate, transparent, and personalized admission guidance across Medical, Nursing, Pharmacy, Paramedical, and Higher Education courses strictly aligned with applicable regulatory and institutional eligibility norms.',
        counselling_approach:
          'Our counselling begins with listening carefully to each student’s academic profile, exam scores, eligibility criteria, and family priorities. We map verified institutional options, clarify NEET and university regulatory rules, assist with registration and documentation, and stay beside every student from choice filling to campus onboarding.',
        quote:
          'Dream big—with the right guidance, transparent planning, and steady mentorship, every deserving student can build a bright future.',
        updated_at: now,
      },
    },
    { upsert: true }
  );

  const categoriesCol = getCollection<CourseCategory>(COLLECTIONS.courseCategories);
  const coursesCol = getCollection<CourseItem>(COLLECTIONS.courses);
  if ((await categoriesCol.countDocuments()) === 0) {
    const categoriesSeed = [
      {
        name: 'Higher Education',
        slug: 'higher-education',
        description:
          'Undergraduate medical, dental, AYUSH, physiotherapy, and naturopathy degree programmes.',
        order: 1,
      },
      {
        name: 'Nursing',
        slug: 'nursing',
        description:
          'Recognized diploma, undergraduate, and postgraduate nursing pathways for clinical healthcare careers.',
        order: 2,
      },
      {
        name: 'Pharmacy',
        slug: 'pharmacy',
        description:
          'Pharmaceutical sciences programmes preparing licensed pharmacists and research professionals.',
        order: 3,
      },
      {
        name: 'Paramedical',
        slug: 'paramedical',
        description:
          'Job-oriented allied healthcare specialisations in diagnostics, imaging, cardiology, and emergency care.',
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
      const id = await getNextSequence(COLLECTIONS.courseCategories);
      await categoriesCol.insertOne({
        id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        display_order: cat.order,
      });
      catIds[cat.slug] = id;
    }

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
        popular: true,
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
        popular: true,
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
        popular: false,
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
        popular: true,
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
        popular: false,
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
        popular: false,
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
        popular: false,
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
        popular: false,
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
        popular: true,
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
        popular: false,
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
        popular: false,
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
        popular: true,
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
        popular: false,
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
        popular: true,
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
        popular: false,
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
        popular: false,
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
        popular: false,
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
        popular: false,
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
        popular: false,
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
        popular: false,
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
        popular: false,
        order: 21,
      },
    ];

    for (const c of coursesSeed) {
      const id = await getNextSequence(COLLECTIONS.courses);
      await coursesCol.insertOne({
        id,
        category_id: catIds[c.cat],
        name: c.name,
        short_name: c.short,
        short_description: c.desc,
        details: c.details,
        eligibility_note: c.eligibility,
        duration: c.duration,
        icon_name: c.icon,
        image_url: '',
        is_popular: c.popular,
        display_order: c.order,
      });
    }
  }

  // Students: clearly identified sample showcase entries until real student profiles & photos are uploaded via Admin
  const studentsCol = getCollection<StudentProfile>(COLLECTIONS.students);
  if ((await studentsCol.countDocuments()) === 0) {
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
      const id = await getNextSequence(COLLECTIONS.students);
      await studentsCol.insertOne({
        id,
        name: s.name,
        photo_url: '',
        course_or_achievement: s.course,
        college_name: s.college,
        achievement_details: s.details,
        academic_year: s.year,
        is_demo: true,
        display_order: s.order,
      });
    }
  }

  // IMPORTANT: Teachers collection intentionally seeded with 0 documents so the Homepage Teacher section is completely hidden by default.
  // IMPORTANT: Results collection intentionally seeded with 0 documents so no fabricated student results appear (honest empty state).

  const branchesCol = getCollection<BranchItem>(COLLECTIONS.branches);
  if ((await branchesCol.countDocuments()) === 0) {
    const branchesSeed: Omit<BranchItem, 'id'>[] = [
      {
        name: 'Bhilwara – Main Branch',
        city: 'Bhilwara, Rajasthan',
        status: 'operational',
        address:
          '5-R-40, RC Vyas, Near Mother Terassa School, Choti Puliya Road, Bhilwara, Rajasthan',
        phone: '9413669776',
        email: 'info@academicplus.in',
        timings: 'Mon – Sat, 10:00 AM – 6:30 PM',
        maps_url:
          'https://www.google.com/maps/search/?api=1&query=5-R-40+RC+Vyas+Near+Mother+Terassa+School+Choti+Puliya+Road+Bhilwara+Rajasthan',
        image_url: '',
        description:
          'Our flagship head office and main counselling centre in Bhilwara, offering direct one-on-one admission consultations with Dr. Ajay Singh Amera and our senior counselling team.',
        is_main: true,
        display_order: 1,
      },
      {
        name: 'Udaipur Branch',
        city: 'Udaipur, Rajasthan',
        status: 'operational',
        address: 'Operational Centre — Address to be updated via Admin Panel, Udaipur, Rajasthan',
        phone: '9413669776',
        email: 'info@academicplus.in',
        timings: 'Mon – Sat, 10:00 AM – 6:30 PM',
        maps_url: 'https://www.google.com/maps/search/?api=1&query=Udaipur+Rajasthan',
        image_url: '',
        description:
          'Serving students and families across the Mewar region with full in-person counselling for Medical, Nursing, Pharmacy, Paramedical, and Higher Education programmes.',
        is_main: false,
        display_order: 2,
      },
      {
        name: 'Ahmedabad Branch',
        city: 'Ahmedabad, Gujarat',
        status: 'coming_soon',
        address: 'Opening Soon in Ahmedabad, Gujarat',
        phone: '9413669776',
        email: 'info@academicplus.in',
        timings: 'Launching Soon — Prior Appointments via Bhilwara Head Office',
        maps_url: 'https://www.google.com/maps/search/?api=1&query=Ahmedabad+Gujarat',
        image_url: '',
        description:
          'Expanding Academic Plus’s trusted medical and higher education counselling footprint to Gujarat. Pre-counselling enquiries for Ahmedabad students are already open via WhatsApp and phone.',
        is_main: false,
        display_order: 3,
      },
    ];

    for (const branch of branchesSeed) {
      const id = await getNextSequence(COLLECTIONS.branches);
      await branchesCol.insertOne({ id, ...branch });
    }
  }
}

export async function getWebsiteSettings(): Promise<WebsiteSettings> {
  const row = await getCollection<WebsiteSettings>(COLLECTIONS.websiteSettings).findOne(
    { id: 1 },
    { projection: { _id: 0 } }
  );

  if (!row) {
    throw new Error('Website settings record not found.');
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
    nav_links: Array.isArray(row.nav_links) ? row.nav_links : DEFAULT_NAV_LINKS,
    home_sections: { ...DEFAULT_HOME_SECTIONS, ...(row.home_sections || {}) },
    why_choose: Array.isArray(row.why_choose) ? row.why_choose : DEFAULT_WHY_CHOOSE,
    updated_at: String(row.updated_at || ''),
  };
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const [
    settings,
    bannersRaw,
    directorRow,
    categoriesRaw,
    coursesRaw,
    studentsRaw,
    teachersRaw,
    resultsRaw,
    branchesRaw,
  ] = await Promise.all([
    getWebsiteSettings(),
    getCollection<HeroBanner>(COLLECTIONS.banners)
      .find({}, { projection: { _id: 0 } })
      .sort({ display_order: 1, id: 1 })
      .toArray(),
    getCollection<DirectorProfile>(COLLECTIONS.directorProfile).findOne(
      { id: 1 },
      { projection: { _id: 0 } }
    ),
    getCollection<CourseCategory>(COLLECTIONS.courseCategories)
      .find({}, { projection: { _id: 0 } })
      .sort({ display_order: 1, id: 1 })
      .toArray(),
    getCollection<CourseItem>(COLLECTIONS.courses)
      .find({}, { projection: { _id: 0 } })
      .sort({ display_order: 1, id: 1 })
      .toArray(),
    getCollection<StudentProfile>(COLLECTIONS.students)
      .find({}, { projection: { _id: 0 } })
      .sort({ display_order: 1, id: 1 })
      .toArray(),
    getCollection<TeacherProfile>(COLLECTIONS.teachers)
      .find({}, { projection: { _id: 0 } })
      .sort({ display_order: 1, id: 1 })
      .toArray(),
    getCollection<ResultItem>(COLLECTIONS.results)
      .find({}, { projection: { _id: 0 } })
      .sort({ display_order: 1, id: -1 })
      .toArray(),
    getCollection<BranchItem>(COLLECTIONS.branches)
      .find({}, { projection: { _id: 0 } })
      .sort({ display_order: 1, id: 1 })
      .toArray(),
  ]);

  if (!directorRow) {
    throw new Error('Director profile record not found.');
  }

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
    updated_at: String(directorRow.updated_at || ''),
  };

  const categories: CourseCategory[] = categoriesRaw.map((cat) => ({
    id: Number(cat.id),
    name: String(cat.name),
    slug: String(cat.slug),
    description: String(cat.description || ''),
    display_order: Number(cat.display_order || 1),
  }));

  const categoryById = new Map<number, CourseCategory>(categories.map((cat) => [cat.id, cat]));

  const courses: CourseItem[] = coursesRaw
    .filter((c) => categoryById.has(Number(c.category_id)))
    .map((c) => {
      const cat = categoryById.get(Number(c.category_id))!;
      return {
        id: Number(c.id),
        category_id: Number(c.category_id),
        category_name: cat.name,
        category_slug: cat.slug,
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
      };
    })
    .sort((a, b) => {
      const catA = categoryById.get(a.category_id)?.display_order ?? 0;
      const catB = categoryById.get(b.category_id)?.display_order ?? 0;
      if (catA !== catB) return catA - catB;
      if (a.display_order !== b.display_order) return a.display_order - b.display_order;
      return a.id - b.id;
    });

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

  const teachers: TeacherProfile[] = teachersRaw.map((t) => ({
    id: Number(t.id),
    name: String(t.name),
    photo_url: String(t.photo_url || ''),
    qualification: String(t.qualification || ''),
    specialization: String(t.specialization || ''),
    short_intro: String(t.short_intro || ''),
    display_order: Number(t.display_order || 1),
  }));

  const results: ResultItem[] = resultsRaw.map((r) => ({
    id: Number(r.id),
    student_name: String(r.student_name),
    photo_url: String(r.photo_url || ''),
    course: String(r.course || ''),
    college_name: String(r.college_name || ''),
    academic_year: String(r.academic_year || ''),
    achievement_highlight: String(r.achievement_highlight || ''),
    description: String(r.description || ''),
    display_order: Number(r.display_order || 1),
  }));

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

export async function getRecentEnquiries(limit = 50): Promise<EnquiryItem[]> {
  const rows = await getCollection<EnquiryItem>(COLLECTIONS.enquiries)
    .find({}, { projection: { _id: 0 } })
    .sort({ id: -1 })
    .limit(limit)
    .toArray();

  return rows.map((e) => ({
    id: Number(e.id),
    student_name: String(e.student_name),
    mobile_number: String(e.mobile_number),
    interested_course: String(e.interested_course),
    preferred_branch: String(e.preferred_branch),
    message: String(e.message || ''),
    status: e.status === 'contacted' || e.status === 'closed' ? e.status : 'new',
    created_at: String(e.created_at || ''),
  }));
}
