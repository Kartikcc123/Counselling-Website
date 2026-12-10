import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import { Binary } from 'mongodb';
import multer from 'multer';
import {
  authenticateAdmin,
  createSession,
  deleteSession,
  getEnvAdminConfig,
  hasAnyDbAdmin,
  hashPassword,
  requireAdmin,
  verifyPassword,
  type AuthedRequest,
} from './auth.js';
import {
  COLLECTIONS,
  getCollection,
  getMaxDisplayOrder,
  getNextSequence,
  getPublicSiteData,
  getRecentEnquiries,
  getWebsiteSettings,
  initDatabase,
  type AdminUserDoc,
  type UploadedMediaDoc,
} from './db.js';
import type {
  BranchItem,
  CourseCategory,
  CourseItem,
  DirectorProfile,
  EnquiryItem,
  HeroBanner,
  ResultItem,
  StudentProfile,
  TeacherProfile,
  WebsiteSettings,
} from '../src/types/site.js';

const app = express();
app.disable('x-powered-by');

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Lazy one-time MongoDB initialization for serverless environments (Vercel) and local server
let dbInitPromise: Promise<void> | null = null;
function ensureDbReady(): Promise<void> {
  if (!dbInitPromise) {
    dbInitPromise = initDatabase().catch((error) => {
      dbInitPromise = null;
      throw error;
    });
  }
  return dbInitPromise;
}

const requireDbReady: express.RequestHandler = async (_req, res, next) => {
  try {
    await ensureDbReady();
    next();
  } catch (error) {
    console.error('Database initialization error:', error);
    res.status(503).json({ error: 'Database connection unavailable. Please try again.' });
  }
};

app.use('/api', requireDbReady);
app.use('/uploads', requireDbReady);

const IMAGE_MIME_BY_EXT: Record<'.png' | '.jpg' | '.webp', string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};

// Serve uploaded media stored in MongoDB with safe headers and long-lived immutable caching
const serveUploadedMedia: express.RequestHandler = async (req, res) => {
  try {
    const filename = String(req.params.filename || '').trim();
    if (!/^[a-f0-9-]+\.(png|jpg|webp)$/i.test(filename)) {
      res.status(400).json({ error: 'Invalid media filename.' });
      return;
    }

    const media = await getCollection<UploadedMediaDoc>(COLLECTIONS.uploadedMedia).findOne({
      filename,
    });
    if (!media || !media.data) {
      res.status(404).json({ error: 'Image not found.' });
      return;
    }

    const buffer = Buffer.from(media.data.buffer);
    res.setHeader('Content-Type', media.content_type || 'application/octet-stream');
    res.setHeader('Content-Length', String(buffer.length));
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(buffer);
  } catch (error) {
    console.error('Serve uploaded media error:', error);
    res.status(500).json({ error: 'Unable to load image.' });
  }
};

app.get('/uploads/:filename', serveUploadedMedia);
app.get('/api/uploads/:filename', serveUploadedMedia);

function sanitizeUrl(value: unknown): string {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  if (raw.startsWith('/')) return raw;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return raw;
    }
  } catch {
    return '';
  }
  return '';
}

function cleanText(value: unknown, maxLen = 2000): string {
  return String(value ?? '').trim().slice(0, maxLen);
}

function parsePositiveId(raw: unknown): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

// Validate magic bytes for PNG, JPEG, or WEBP
function detectImageExtension(buffer: Buffer): '.png' | '.jpg' | '.webp' | null {
  if (buffer.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return '.png';
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

// Keep upload size under 4 MB to stay within Vercel's 4.5 MB serverless body limit
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 },
});

// ======================== PUBLIC API ========================

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: 'connected', timestamp: new Date().toISOString() });
});

app.get('/api/site-data', async (_req, res) => {
  try {
    const data = await getPublicSiteData();
    res.json(data);
  } catch (error) {
    console.error('Error loading site data:', error);
    res.status(500).json({ error: 'Unable to load website content.' });
  }
});

app.post('/api/enquiries', async (req, res) => {
  try {
    const studentName = cleanText(req.body?.student_name, 120);
    const mobileNumber = cleanText(req.body?.mobile_number, 25);
    const interestedCourse = cleanText(req.body?.interested_course, 140);
    const preferredBranch = cleanText(req.body?.preferred_branch, 120);
    const message = cleanText(req.body?.message, 1000);

    const digitsOnly = mobileNumber.replace(/\D/g, '');
    if (studentName.length < 2) {
      res.status(400).json({ error: 'Please enter the student name.' });
      return;
    }
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (!interestedCourse) {
      res.status(400).json({ error: 'Please select an interested course.' });
      return;
    }
    if (!preferredBranch) {
      res.status(400).json({ error: 'Please select a preferred branch.' });
      return;
    }

    const id = await getNextSequence(COLLECTIONS.enquiries);
    await getCollection<EnquiryItem>(COLLECTIONS.enquiries).insertOne({
      id,
      student_name: studentName,
      mobile_number: mobileNumber,
      interested_course: interestedCourse,
      preferred_branch: preferredBranch,
      message,
      status: 'new',
      created_at: new Date().toISOString(),
    });

    const settings = await getCollection<WebsiteSettings>(COLLECTIONS.websiteSettings).findOne(
      { id: 1 },
      { projection: { whatsapp_number: 1 } }
    );

    res.status(201).json({
      id,
      whatsapp_number: settings?.whatsapp_number || '919413669776',
    });
  } catch (error) {
    console.error('Error creating enquiry:', error);
    res.status(500).json({ error: 'Unable to save enquiry. Please try again.' });
  }
});

// ======================== ADMIN AUTH API ========================

app.get('/api/admin/auth/status', async (_req, res) => {
  try {
    const envConfigured = Boolean(getEnvAdminConfig());
    const dbAdminExists = await hasAnyDbAdmin();
    res.json({
      needsSetup: !envConfigured && !dbAdminExists,
      envConfigured,
    });
  } catch (error) {
    console.error('Auth status error:', error);
    res.status(500).json({ error: 'Unable to check authentication status.' });
  }
});

app.post('/api/admin/auth/setup', async (req, res) => {
  try {
    if (getEnvAdminConfig() || (await hasAnyDbAdmin())) {
      res.status(403).json({ error: 'Administrator account is already configured. Please sign in.' });
      return;
    }

    const email = cleanText(req.body?.email, 160).toLowerCase();
    const username = cleanText(req.body?.username, 80).toLowerCase() || email.split('@')[0];
    const fullName = cleanText(req.body?.full_name, 120) || 'Dr. Ajay Singh Amera';
    const password = String(req.body?.password || '');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid administrator email address.' });
      return;
    }
    if (username.length < 3) {
      res.status(400).json({ error: 'Username must be at least 3 characters.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const hash = hashPassword(password);
    const id = await getNextSequence(COLLECTIONS.adminUsers);
    const now = new Date().toISOString();

    await getCollection<AdminUserDoc>(COLLECTIONS.adminUsers).insertOne({
      id,
      email,
      username,
      full_name: fullName,
      password_hash: hash,
      created_at: now,
      updated_at: now,
    });

    const admin = {
      id,
      email,
      username,
      full_name: fullName,
      isEnvAdmin: false,
    };
    const token = await createSession(admin);
    res.status(201).json({ token, admin });
  } catch (error) {
    console.error('Admin setup error:', error);
    res.status(500).json({ error: 'Unable to complete administrator setup.' });
  }
});

app.post('/api/admin/auth/login', async (req, res) => {
  try {
    const identifier = cleanText(req.body?.identifier || req.body?.email, 160);
    const password = String(req.body?.password || '');

    if (!identifier || !password) {
      res.status(400).json({ error: 'Please enter both username/email and password.' });
      return;
    }

    const admin = await authenticateAdmin(identifier, password);
    if (!admin) {
      res.status(401).json({ error: 'Invalid email/username or password.' });
      return;
    }

    const token = await createSession(admin);
    res.json({ token, admin });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Unable to sign in. Please try again.' });
  }
});

app.get('/api/admin/auth/me', requireAdmin, (req: AuthedRequest, res) => {
  res.json({ admin: req.admin });
});

app.post('/api/admin/auth/logout', requireAdmin, async (req: AuthedRequest, res) => {
  try {
    if (req.sessionToken) {
      await deleteSession(req.sessionToken);
    }
    res.json({ ok: true });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Unable to sign out.' });
  }
});

app.post('/api/admin/auth/change-password', requireAdmin, async (req: AuthedRequest, res) => {
  try {
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');

    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters long.' });
      return;
    }

    if (req.admin?.isEnvAdmin) {
      res.status(400).json({
        error:
          'This account is configured via environment variables (ADMIN_PASSWORD). Update the secret in your hosting environment to change it.',
      });
      return;
    }

    const adminUsersCol = getCollection<AdminUserDoc>(COLLECTIONS.adminUsers);
    const row = await adminUsersCol.findOne({ id: req.admin?.id });

    if (!row || !verifyPassword(currentPassword, String(row.password_hash))) {
      res.status(400).json({ error: 'Current password is incorrect.' });
      return;
    }

    const newHash = hashPassword(newPassword);
    await adminUsersCol.updateOne(
      { id: req.admin?.id },
      { $set: { password_hash: newHash, updated_at: new Date().toISOString() } }
    );

    res.json({ ok: true, message: 'Password updated successfully.' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Unable to update password.' });
  }
});

// ======================== PROTECTED ADMIN CMS API ========================

app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
  try {
    const [students, teachers, courses, results, branches, enquiries, newEnquiries, recentEnquiries] =
      await Promise.all([
        getCollection(COLLECTIONS.students).countDocuments(),
        getCollection(COLLECTIONS.teachers).countDocuments(),
        getCollection(COLLECTIONS.courses).countDocuments(),
        getCollection(COLLECTIONS.results).countDocuments(),
        getCollection(COLLECTIONS.branches).countDocuments(),
        getCollection(COLLECTIONS.enquiries).countDocuments(),
        getCollection(COLLECTIONS.enquiries).countDocuments({ status: 'new' }),
        getRecentEnquiries(50),
      ]);

    res.json({
      counts: { students, teachers, courses, results, branches, enquiries, newEnquiries },
      recentEnquiries,
    });
  } catch (error) {
    console.error('Overview error:', error);
    res.status(500).json({ error: 'Unable to fetch overview metrics.' });
  }
});

app.post('/api/admin/upload', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      res.status(400).json({ error: 'No image file provided.' });
      return;
    }

    const ext = detectImageExtension(req.file.buffer);
    if (!ext) {
      res.status(400).json({ error: 'Only valid PNG, JPG, or WEBP images up to 4MB are allowed.' });
      return;
    }

    const filename = `${crypto.randomUUID()}${ext}`;
    await getCollection<UploadedMediaDoc>(COLLECTIONS.uploadedMedia).insertOne({
      filename,
      content_type: IMAGE_MIME_BY_EXT[ext],
      size: req.file.buffer.length,
      data: new Binary(req.file.buffer),
      created_at: new Date().toISOString(),
    });

    res.status(201).json({ url: `/uploads/${filename}` });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Image upload failed.' });
  }
});

// General & Contact Settings + Homepage Sections
app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  try {
    const b = req.body || {};
    const current = await getWebsiteSettings();

    const siteTitle = cleanText(b.site_title ?? current.site_title, 120) || 'ACADEMIC PLUS';
    const siteTagline = cleanText(b.site_tagline ?? current.site_tagline, 200);
    const logoUrl = sanitizeUrl(b.logo_url ?? current.logo_url) || '/assets/brand/logo.png';
    const footerAbout = cleanText(b.footer_about ?? current.footer_about, 1000);
    const footerAddress = cleanText(b.footer_address ?? current.footer_address, 400);
    const footerCopyright = cleanText(b.footer_copyright ?? current.footer_copyright, 200);
    const callNumber = cleanText(b.call_number ?? current.call_number, 30);
    const whatsappNumber = cleanText(b.whatsapp_number ?? current.whatsapp_number, 30).replace(
      /[^\d+]/g,
      ''
    );
    const whatsappDefaultMessage = cleanText(
      b.whatsapp_default_message ?? current.whatsapp_default_message,
      500
    );
    const contactEmail = cleanText(b.contact_email ?? current.contact_email, 160);
    const socialFacebook = sanitizeUrl(b.social_facebook ?? current.social_facebook);
    const socialInstagram = sanitizeUrl(b.social_instagram ?? current.social_instagram);
    const socialYoutube = sanitizeUrl(b.social_youtube ?? current.social_youtube);
    const socialLinkedin = sanitizeUrl(b.social_linkedin ?? current.social_linkedin);
    const promoEnabled =
      b.promo_banner_enabled !== undefined
        ? Boolean(b.promo_banner_enabled)
        : current.promo_banner_enabled;
    const promoText = cleanText(b.promo_banner_text ?? current.promo_banner_text, 300);
    const navLinks = Array.isArray(b.nav_links) ? b.nav_links : current.nav_links;
    const homeSections = b.home_sections
      ? { ...current.home_sections, ...b.home_sections }
      : current.home_sections;
    const whyChoose = Array.isArray(b.why_choose) ? b.why_choose : current.why_choose;

    await getCollection<WebsiteSettings>(COLLECTIONS.websiteSettings).updateOne(
      { id: 1 },
      {
        $set: {
          site_title: siteTitle,
          site_tagline: siteTagline,
          logo_url: logoUrl,
          footer_about: footerAbout,
          footer_address: footerAddress,
          footer_copyright: footerCopyright,
          call_number: callNumber,
          whatsapp_number: whatsappNumber,
          whatsapp_default_message: whatsappDefaultMessage,
          contact_email: contactEmail,
          social_facebook: socialFacebook,
          social_instagram: socialInstagram,
          social_youtube: socialYoutube,
          social_linkedin: socialLinkedin,
          promo_banner_enabled: promoEnabled,
          promo_banner_text: promoText,
          nav_links: navLinks,
          home_sections: homeSections,
          why_choose: whyChoose,
          updated_at: new Date().toISOString(),
        },
      }
    );

    const updated = await getWebsiteSettings();
    res.json(updated);
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Failed to save website settings.' });
  }
});

// Banners CRUD
app.post('/api/admin/banners', requireAdmin, async (req, res) => {
  try {
    const b = req.body || {};
    const headline = cleanText(b.headline, 200);
    if (!headline) {
      res.status(400).json({ error: 'Headline is required.' });
      return;
    }
    const maxOrder = await getMaxDisplayOrder(COLLECTIONS.banners);
    const id = await getNextSequence(COLLECTIONS.banners);
    await getCollection<HeroBanner>(COLLECTIONS.banners).insertOne({
      id,
      badge_text: cleanText(b.badge_text, 100),
      headline,
      subheadline: cleanText(b.subheadline, 200),
      description: cleanText(b.description, 800),
      primary_cta_label: cleanText(b.primary_cta_label || 'Explore Courses', 60),
      primary_cta_link: sanitizeUrl(b.primary_cta_link || '/courses') || '/courses',
      secondary_cta_label: cleanText(b.secondary_cta_label || 'Contact Us', 60),
      secondary_cta_link: sanitizeUrl(b.secondary_cta_link || '/contact') || '/contact',
      image_url: sanitizeUrl(b.image_url),
      is_active: b.is_active !== false,
      display_order: Number(b.display_order || maxOrder + 1),
    });
    res.status(201).json({ id });
  } catch (error) {
    console.error('Create banner error:', error);
    res.status(500).json({ error: 'Failed to create banner.' });
  }
});

app.put('/api/admin/banners/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const headline = cleanText(b.headline, 200);
    if (!headline) {
      res.status(400).json({ error: 'Headline is required.' });
      return;
    }
    await getCollection<HeroBanner>(COLLECTIONS.banners).updateOne(
      { id },
      {
        $set: {
          badge_text: cleanText(b.badge_text, 100),
          headline,
          subheadline: cleanText(b.subheadline, 200),
          description: cleanText(b.description, 800),
          primary_cta_label: cleanText(b.primary_cta_label || 'Explore Courses', 60),
          primary_cta_link: sanitizeUrl(b.primary_cta_link || '/courses') || '/courses',
          secondary_cta_label: cleanText(b.secondary_cta_label || 'Contact Us', 60),
          secondary_cta_link: sanitizeUrl(b.secondary_cta_link || '/contact') || '/contact',
          image_url: sanitizeUrl(b.image_url),
          is_active: b.is_active !== false,
          display_order: Number(b.display_order || 1),
        },
      }
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('Update banner error:', error);
    res.status(500).json({ error: 'Failed to update banner.' });
  }
});

app.delete('/api/admin/banners/:id', requireAdmin, async (req, res) => {
  try {
    await getCollection<HeroBanner>(COLLECTIONS.banners).deleteOne({ id: Number(req.params.id) });
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete banner error:', error);
    res.status(500).json({ error: 'Failed to delete banner.' });
  }
});

// Director Profile
app.put('/api/admin/director', requireAdmin, async (req, res) => {
  try {
    const b = req.body || {};
    const name = cleanText(b.name, 140);
    if (!name) {
      res.status(400).json({ error: 'Director name is required.' });
      return;
    }
    const directorCol = getCollection<DirectorProfile>(COLLECTIONS.directorProfile);
    await directorCol.updateOne(
      { id: 1 },
      {
        $set: {
          name,
          designation: cleanText(b.designation || 'Director', 120),
          organization: cleanText(b.organization || 'Academic Plus', 120),
          photo_url: sanitizeUrl(b.photo_url) || '/assets/brand/director.png',
          short_bio: cleanText(b.short_bio, 800),
          full_bio: cleanText(b.full_bio, 3000),
          vision: cleanText(b.vision, 1000),
          mission: cleanText(b.mission, 1000),
          counselling_approach: cleanText(b.counselling_approach, 1500),
          quote: cleanText(b.quote, 500),
          updated_at: new Date().toISOString(),
        },
      }
    );
    const updated = await directorCol.findOne({ id: 1 }, { projection: { _id: 0 } });
    res.json(updated);
  } catch (error) {
    console.error('Update director error:', error);
    res.status(500).json({ error: 'Failed to update director profile.' });
  }
});

// Course Categories CRUD
app.post('/api/admin/categories', requireAdmin, async (req, res) => {
  try {
    const name = cleanText(req.body?.name, 100);
    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const slug =
      cleanText(req.body?.slug, 100)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const maxOrder = await getMaxDisplayOrder(COLLECTIONS.courseCategories);
    const id = await getNextSequence(COLLECTIONS.courseCategories);
    await getCollection<CourseCategory>(COLLECTIONS.courseCategories).insertOne({
      id,
      name,
      slug,
      description: cleanText(req.body?.description, 500),
      display_order: maxOrder + 1,
    });
    res.status(201).json({ id });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create course category. Slug may already exist.' });
  }
});

app.put('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const name = cleanText(req.body?.name, 100);
    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    await getCollection<CourseCategory>(COLLECTIONS.courseCategories).updateOne(
      { id },
      {
        $set: {
          name,
          description: cleanText(req.body?.description, 500),
          display_order: Number(req.body?.display_order || 1),
        },
      }
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Failed to update course category.' });
  }
});

app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await Promise.all([
      getCollection<CourseCategory>(COLLECTIONS.courseCategories).deleteOne({ id }),
      getCollection<CourseItem>(COLLECTIONS.courses).deleteMany({ category_id: id }),
    ]);
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Failed to delete course category.' });
  }
});

// Courses CRUD
app.post('/api/admin/courses', requireAdmin, async (req, res) => {
  try {
    const b = req.body || {};
    const name = cleanText(b.name, 160);
    const categoryId = Number(b.category_id);
    if (!name || !categoryId) {
      res.status(400).json({ error: 'Course name and category are required.' });
      return;
    }
    const maxOrder = await getMaxDisplayOrder(COLLECTIONS.courses);
    const id = await getNextSequence(COLLECTIONS.courses);
    await getCollection<CourseItem>(COLLECTIONS.courses).insertOne({
      id,
      category_id: categoryId,
      name,
      short_name: cleanText(b.short_name || name, 80),
      short_description: cleanText(b.short_description, 400),
      details: cleanText(b.details, 2000),
      eligibility_note: cleanText(b.eligibility_note, 600),
      duration: cleanText(b.duration, 80),
      icon_name: cleanText(b.icon_name || 'GraduationCap', 60),
      image_url: sanitizeUrl(b.image_url),
      is_popular: Boolean(b.is_popular),
      display_order: Number(b.display_order || maxOrder + 1),
    });
    res.status(201).json({ id });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ error: 'Failed to create course.' });
  }
});

app.put('/api/admin/courses/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const name = cleanText(b.name, 160);
    const categoryId = Number(b.category_id);
    if (!name || !categoryId) {
      res.status(400).json({ error: 'Course name and category are required.' });
      return;
    }
    await getCollection<CourseItem>(COLLECTIONS.courses).updateOne(
      { id },
      {
        $set: {
          category_id: categoryId,
          name,
          short_name: cleanText(b.short_name || name, 80),
          short_description: cleanText(b.short_description, 400),
          details: cleanText(b.details, 2000),
          eligibility_note: cleanText(b.eligibility_note, 600),
          duration: cleanText(b.duration, 80),
          icon_name: cleanText(b.icon_name || 'GraduationCap', 60),
          image_url: sanitizeUrl(b.image_url),
          is_popular: Boolean(b.is_popular),
          display_order: Number(b.display_order || 1),
        },
      }
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ error: 'Failed to update course.' });
  }
});

app.delete('/api/admin/courses/:id', requireAdmin, async (req, res) => {
  try {
    await getCollection<CourseItem>(COLLECTIONS.courses).deleteOne({ id: Number(req.params.id) });
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ error: 'Failed to delete course.' });
  }
});

// Students CRUD + Reorder
app.post('/api/admin/students', requireAdmin, async (req, res) => {
  try {
    const b = req.body || {};
    const name = cleanText(b.name, 140);
    if (!name) {
      res.status(400).json({ error: 'Student name is required.' });
      return;
    }
    const maxOrder = await getMaxDisplayOrder(COLLECTIONS.students);
    const id = await getNextSequence(COLLECTIONS.students);
    await getCollection<StudentProfile>(COLLECTIONS.students).insertOne({
      id,
      name,
      photo_url: sanitizeUrl(b.photo_url),
      course_or_achievement: cleanText(b.course_or_achievement, 160),
      college_name: cleanText(b.college_name, 180),
      achievement_details: cleanText(b.achievement_details, 800),
      academic_year: cleanText(b.academic_year || '2026–27', 40),
      is_demo: Boolean(b.is_demo),
      display_order: Number(b.display_order || maxOrder + 1),
    });
    res.status(201).json({ id });
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({ error: 'Failed to add student profile.' });
  }
});

app.put('/api/admin/students/reorder', requireAdmin, async (req, res) => {
  try {
    const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : [];
    if (orderedIds.length > 0) {
      const ops = orderedIds.map((rawId: unknown, idx: number) => ({
        updateOne: {
          filter: { id: Number(rawId) },
          update: { $set: { display_order: idx + 1 } },
        },
      }));
      await getCollection<StudentProfile>(COLLECTIONS.students).bulkWrite(ops);
    }
    res.json({ ok: true });
  } catch (error) {
    console.error('Reorder students error:', error);
    res.status(500).json({ error: 'Failed to reorder students.' });
  }
});

app.put('/api/admin/students/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const name = cleanText(b.name, 140);
    if (!name) {
      res.status(400).json({ error: 'Student name is required.' });
      return;
    }
    await getCollection<StudentProfile>(COLLECTIONS.students).updateOne(
      { id },
      {
        $set: {
          name,
          photo_url: sanitizeUrl(b.photo_url),
          course_or_achievement: cleanText(b.course_or_achievement, 160),
          college_name: cleanText(b.college_name, 180),
          achievement_details: cleanText(b.achievement_details, 800),
          academic_year: cleanText(b.academic_year || '2026–27', 40),
          is_demo: Boolean(b.is_demo),
          display_order: Number(b.display_order || 1),
        },
      }
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ error: 'Failed to update student profile.' });
  }
});

app.delete('/api/admin/students/:id', requireAdmin, async (req, res) => {
  try {
    await getCollection<StudentProfile>(COLLECTIONS.students).deleteOne({
      id: Number(req.params.id),
    });
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ error: 'Failed to delete student profile.' });
  }
});

// Teachers CRUD (dynamically shows/hides Homepage teacher section)
app.post('/api/admin/teachers', requireAdmin, async (req, res) => {
  try {
    const b = req.body || {};
    const name = cleanText(b.name, 140);
    if (!name) {
      res.status(400).json({ error: 'Teacher name is required.' });
      return;
    }
    const maxOrder = await getMaxDisplayOrder(COLLECTIONS.teachers);
    const id = await getNextSequence(COLLECTIONS.teachers);
    await getCollection<TeacherProfile>(COLLECTIONS.teachers).insertOne({
      id,
      name,
      photo_url: sanitizeUrl(b.photo_url),
      qualification: cleanText(b.qualification, 160),
      specialization: cleanText(b.specialization, 160),
      short_intro: cleanText(b.short_intro, 800),
      display_order: Number(b.display_order || maxOrder + 1),
    });
    res.status(201).json({ id });
  } catch (error) {
    console.error('Create teacher error:', error);
    res.status(500).json({ error: 'Failed to add teacher profile.' });
  }
});

app.put('/api/admin/teachers/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const name = cleanText(b.name, 140);
    if (!name) {
      res.status(400).json({ error: 'Teacher name is required.' });
      return;
    }
    await getCollection<TeacherProfile>(COLLECTIONS.teachers).updateOne(
      { id },
      {
        $set: {
          name,
          photo_url: sanitizeUrl(b.photo_url),
          qualification: cleanText(b.qualification, 160),
          specialization: cleanText(b.specialization, 160),
          short_intro: cleanText(b.short_intro, 800),
          display_order: Number(b.display_order || 1),
        },
      }
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('Update teacher error:', error);
    res.status(500).json({ error: 'Failed to update teacher profile.' });
  }
});

app.delete('/api/admin/teachers/:id', requireAdmin, async (req, res) => {
  try {
    await getCollection<TeacherProfile>(COLLECTIONS.teachers).deleteOne({
      id: Number(req.params.id),
    });
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete teacher error:', error);
    res.status(500).json({ error: 'Failed to delete teacher profile.' });
  }
});

// Results CRUD
app.post('/api/admin/results', requireAdmin, async (req, res) => {
  try {
    const b = req.body || {};
    const studentName = cleanText(b.student_name, 140);
    if (!studentName) {
      res.status(400).json({ error: 'Student name is required.' });
      return;
    }
    const maxOrder = await getMaxDisplayOrder(COLLECTIONS.results);
    const id = await getNextSequence(COLLECTIONS.results);
    await getCollection<ResultItem>(COLLECTIONS.results).insertOne({
      id,
      student_name: studentName,
      photo_url: sanitizeUrl(b.photo_url),
      course: cleanText(b.course, 140),
      college_name: cleanText(b.college_name, 180),
      academic_year: cleanText(b.academic_year || '2026–27', 40),
      achievement_highlight: cleanText(b.achievement_highlight, 180),
      description: cleanText(b.description, 800),
      display_order: Number(b.display_order || maxOrder + 1),
    });
    res.status(201).json({ id });
  } catch (error) {
    console.error('Create result error:', error);
    res.status(500).json({ error: 'Failed to add result.' });
  }
});

app.put('/api/admin/results/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const studentName = cleanText(b.student_name, 140);
    if (!studentName) {
      res.status(400).json({ error: 'Student name is required.' });
      return;
    }
    await getCollection<ResultItem>(COLLECTIONS.results).updateOne(
      { id },
      {
        $set: {
          student_name: studentName,
          photo_url: sanitizeUrl(b.photo_url),
          course: cleanText(b.course, 140),
          college_name: cleanText(b.college_name, 180),
          academic_year: cleanText(b.academic_year || '2026–27', 40),
          achievement_highlight: cleanText(b.achievement_highlight, 180),
          description: cleanText(b.description, 800),
          display_order: Number(b.display_order || 1),
        },
      }
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('Update result error:', error);
    res.status(500).json({ error: 'Failed to update result.' });
  }
});

app.delete('/api/admin/results/:id', requireAdmin, async (req, res) => {
  try {
    await getCollection<ResultItem>(COLLECTIONS.results).deleteOne({ id: Number(req.params.id) });
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete result error:', error);
    res.status(500).json({ error: 'Failed to delete result.' });
  }
});

// Branches CRUD
app.post('/api/admin/branches', requireAdmin, async (req, res) => {
  try {
    const b = req.body || {};
    const name = cleanText(b.name, 140);
    const city = cleanText(b.city, 120);
    if (!name || !city) {
      res.status(400).json({ error: 'Branch name and city are required.' });
      return;
    }
    const maxOrder = await getMaxDisplayOrder(COLLECTIONS.branches);
    const id = await getNextSequence(COLLECTIONS.branches);
    const status = b.status === 'coming_soon' ? 'coming_soon' : 'operational';
    await getCollection<BranchItem>(COLLECTIONS.branches).insertOne({
      id,
      name,
      city,
      status,
      address: cleanText(b.address, 400),
      phone: cleanText(b.phone, 30),
      email: cleanText(b.email, 160),
      timings: cleanText(b.timings, 160),
      maps_url: sanitizeUrl(b.maps_url),
      image_url: sanitizeUrl(b.image_url),
      description: cleanText(b.description, 800),
      is_main: Boolean(b.is_main),
      display_order: Number(b.display_order || maxOrder + 1),
    });
    res.status(201).json({ id });
  } catch (error) {
    console.error('Create branch error:', error);
    res.status(500).json({ error: 'Failed to create branch.' });
  }
});

app.put('/api/admin/branches/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const name = cleanText(b.name, 140);
    const city = cleanText(b.city, 120);
    if (!name || !city) {
      res.status(400).json({ error: 'Branch name and city are required.' });
      return;
    }
    const status = b.status === 'coming_soon' ? 'coming_soon' : 'operational';
    await getCollection<BranchItem>(COLLECTIONS.branches).updateOne(
      { id },
      {
        $set: {
          name,
          city,
          status,
          address: cleanText(b.address, 400),
          phone: cleanText(b.phone, 30),
          email: cleanText(b.email, 160),
          timings: cleanText(b.timings, 160),
          maps_url: sanitizeUrl(b.maps_url),
          image_url: sanitizeUrl(b.image_url),
          description: cleanText(b.description, 800),
          is_main: Boolean(b.is_main),
          display_order: Number(b.display_order || 1),
        },
      }
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('Update branch error:', error);
    res.status(500).json({ error: 'Failed to update branch.' });
  }
});

app.delete('/api/admin/branches/:id', requireAdmin, async (req, res) => {
  try {
    await getCollection<BranchItem>(COLLECTIONS.branches).deleteOne({ id: Number(req.params.id) });
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete branch error:', error);
    res.status(500).json({ error: 'Failed to delete branch.' });
  }
});

// Enquiries status update & delete
app.patch('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid enquiry ID.' });
      return;
    }
    const status: EnquiryItem['status'] = ['new', 'contacted', 'closed'].includes(req.body?.status)
      ? req.body.status
      : 'contacted';
    await getCollection<EnquiryItem>(COLLECTIONS.enquiries).updateOne({ id }, { $set: { status } });
    res.json({ ok: true });
  } catch (error) {
    console.error('Update enquiry error:', error);
    res.status(500).json({ error: 'Failed to update enquiry status.' });
  }
});

app.delete('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid enquiry ID.' });
      return;
    }
    await getCollection<EnquiryItem>(COLLECTIONS.enquiries).deleteOne({ id });
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete enquiry error:', error);
    res.status(500).json({ error: 'Failed to delete enquiry.' });
  }
});

// Unknown API routes return clean JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Global Express JSON error handler (handles Multer size errors, malformed JSON, etc.)
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(413).json({ error: 'Image is too large. Maximum allowed size is 4MB.' });
        return;
      }
      res.status(400).json({ error: err.message || 'Invalid file upload.' });
      return;
    }
    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      res.status(400).json({ error: 'Invalid JSON payload.' });
      return;
    }
    console.error('Unhandled server error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
);

export default app;
