import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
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
} from './server/auth.ts';
import { db, getPublicSiteData, getRecentEnquiries, initDatabase } from './server/db.ts';

initDatabase();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Static uploaded media with safe headers
app.use(
  '/uploads',
  express.static(uploadsDir, {
    maxAge: '7d',
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  })
);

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

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// ======================== PUBLIC API ========================

app.get('/api/site-data', (_req, res) => {
  try {
    res.json(getPublicSiteData());
  } catch (error) {
    console.error('Error loading site data:', error);
    res.status(500).json({ error: 'Unable to load website content.' });
  }
});

app.post('/api/enquiries', (req, res) => {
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

    const result = db
      .prepare(
        `INSERT INTO enquiries (student_name, mobile_number, interested_course, preferred_branch, message, status)
         VALUES (?, ?, ?, ?, ?, 'new')`
      )
      .run(studentName, mobileNumber, interestedCourse, preferredBranch, message);

    const settings = db
      .prepare('SELECT whatsapp_number FROM website_settings WHERE id = 1')
      .get() as { whatsapp_number: string };

    res.status(201).json({
      id: Number(result.lastInsertRowid),
      whatsapp_number: settings?.whatsapp_number || '919413669776',
    });
  } catch (error) {
    console.error('Error creating enquiry:', error);
    res.status(500).json({ error: 'Unable to save enquiry. Please try again.' });
  }
});

// ======================== ADMIN AUTH API ========================

app.get('/api/admin/auth/status', (_req, res) => {
  const envConfigured = Boolean(getEnvAdminConfig());
  const dbAdminExists = hasAnyDbAdmin();
  res.json({
    needsSetup: !envConfigured && !dbAdminExists,
    envConfigured,
  });
});

app.post('/api/admin/auth/setup', (req, res) => {
  try {
    if (getEnvAdminConfig() || hasAnyDbAdmin()) {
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
    const info = db
      .prepare(
        `INSERT INTO admin_users (email, username, full_name, password_hash)
         VALUES (?, ?, ?, ?)`
      )
      .run(email, username, fullName, hash);

    const admin = {
      id: Number(info.lastInsertRowid),
      email,
      username,
      full_name: fullName,
      isEnvAdmin: false,
    };
    const token = createSession(admin);
    res.status(201).json({ token, admin });
  } catch (error) {
    console.error('Admin setup error:', error);
    res.status(500).json({ error: 'Unable to complete administrator setup.' });
  }
});

app.post('/api/admin/auth/login', (req, res) => {
  try {
    const identifier = cleanText(req.body?.identifier || req.body?.email, 160);
    const password = String(req.body?.password || '');

    if (!identifier || !password) {
      res.status(400).json({ error: 'Please enter both username/email and password.' });
      return;
    }

    const admin = authenticateAdmin(identifier, password);
    if (!admin) {
      res.status(401).json({ error: 'Invalid email/username or password.' });
      return;
    }

    const token = createSession(admin);
    res.json({ token, admin });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Unable to sign in. Please try again.' });
  }
});

app.get('/api/admin/auth/me', requireAdmin, (req: AuthedRequest, res) => {
  res.json({ admin: req.admin });
});

app.post('/api/admin/auth/logout', requireAdmin, (req: AuthedRequest, res) => {
  if (req.sessionToken) {
    deleteSession(req.sessionToken);
  }
  res.json({ ok: true });
});

app.post('/api/admin/auth/change-password', requireAdmin, (req: AuthedRequest, res) => {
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

    const row = db
      .prepare('SELECT * FROM admin_users WHERE id = ? LIMIT 1')
      .get(req.admin?.id) as Record<string, unknown> | undefined;

    if (!row || !verifyPassword(currentPassword, String(row.password_hash))) {
      res.status(400).json({ error: 'Current password is incorrect.' });
      return;
    }

    const newHash = hashPassword(newPassword);
    db.prepare(
      `UPDATE admin_users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(newHash, req.admin?.id);

    res.json({ ok: true, message: 'Password updated successfully.' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Unable to update password.' });
  }
});

// ======================== PROTECTED ADMIN CMS API ========================

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  try {
    const students = (db.prepare('SELECT COUNT(*) as c FROM students').get() as { c: number }).c;
    const teachers = (db.prepare('SELECT COUNT(*) as c FROM teachers').get() as { c: number }).c;
    const courses = (db.prepare('SELECT COUNT(*) as c FROM courses').get() as { c: number }).c;
    const results = (db.prepare('SELECT COUNT(*) as c FROM results').get() as { c: number }).c;
    const branches = (db.prepare('SELECT COUNT(*) as c FROM branches').get() as { c: number }).c;
    const enquiries = (db.prepare('SELECT COUNT(*) as c FROM enquiries').get() as { c: number }).c;
    const newEnquiries = (
      db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE status = 'new'").get() as { c: number }
    ).c;

    res.json({
      counts: { students, teachers, courses, results, branches, enquiries, newEnquiries },
      recentEnquiries: getRecentEnquiries(50),
    });
  } catch (error) {
    console.error('Overview error:', error);
    res.status(500).json({ error: 'Unable to fetch overview metrics.' });
  }
});

app.post('/api/admin/upload', requireAdmin, upload.single('image'), (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      res.status(400).json({ error: 'No image file provided.' });
      return;
    }

    const ext = detectImageExtension(req.file.buffer);
    if (!ext) {
      res.status(400).json({ error: 'Only valid PNG, JPG, or WEBP images up to 5MB are allowed.' });
      return;
    }

    const filename = `${crypto.randomUUID()}${ext}`;
    const targetPath = path.resolve(uploadsDir, filename);
    if (!targetPath.startsWith(uploadsDir + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(targetPath, req.file.buffer);
    res.status(201).json({ url: `/uploads/${filename}` });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Image upload failed.' });
  }
});

// General & Contact Settings + Homepage Sections
app.put('/api/admin/settings', requireAdmin, (req, res) => {
  try {
    const b = req.body || {};
    const current = getPublicSiteData().settings;

    const siteTitle = cleanText(b.site_title ?? current.site_title, 120) || 'ACADEMIC PLUS';
    const siteTagline = cleanText(b.site_tagline ?? current.site_tagline, 200);
    const logoUrl = sanitizeUrl(b.logo_url ?? current.logo_url) || '/assets/brand/logo.png';
    const footerAbout = cleanText(b.footer_about ?? current.footer_about, 1000);
    const footerAddress = cleanText(b.footer_address ?? current.footer_address, 400);
    const footerCopyright = cleanText(b.footer_copyright ?? current.footer_copyright, 200);
    const callNumber = cleanText(b.call_number ?? current.call_number, 30);
    const whatsappNumber = cleanText(b.whatsapp_number ?? current.whatsapp_number, 30).replace(/[^\d+]/g, '');
    const whatsappDefaultMessage = cleanText(
      b.whatsapp_default_message ?? current.whatsapp_default_message,
      500
    );
    const contactEmail = cleanText(b.contact_email ?? current.contact_email, 160);
    const socialFacebook = sanitizeUrl(b.social_facebook ?? current.social_facebook);
    const socialInstagram = sanitizeUrl(b.social_instagram ?? current.social_instagram);
    const socialYoutube = sanitizeUrl(b.social_youtube ?? current.social_youtube);
    const socialLinkedin = sanitizeUrl(b.social_linkedin ?? current.social_linkedin);
    const promoEnabled = b.promo_banner_enabled !== undefined ? (b.promo_banner_enabled ? 1 : 0) : current.promo_banner_enabled ? 1 : 0;
    const promoText = cleanText(b.promo_banner_text ?? current.promo_banner_text, 300);
    const navLinks = Array.isArray(b.nav_links) ? b.nav_links : current.nav_links;
    const homeSections = b.home_sections ? { ...current.home_sections, ...b.home_sections } : current.home_sections;
    const whyChoose = Array.isArray(b.why_choose) ? b.why_choose : current.why_choose;

    db.prepare(`
      UPDATE website_settings SET
        site_title = ?, site_tagline = ?, logo_url = ?,
        footer_about = ?, footer_address = ?, footer_copyright = ?,
        call_number = ?, whatsapp_number = ?, whatsapp_default_message = ?, contact_email = ?,
        social_facebook = ?, social_instagram = ?, social_youtube = ?, social_linkedin = ?,
        promo_banner_enabled = ?, promo_banner_text = ?,
        nav_links_json = ?, home_sections_json = ?, why_choose_json = ?,
        updated_at = datetime('now')
      WHERE id = 1
    `).run(
      siteTitle,
      siteTagline,
      logoUrl,
      footerAbout,
      footerAddress,
      footerCopyright,
      callNumber,
      whatsappNumber,
      whatsappDefaultMessage,
      contactEmail,
      socialFacebook,
      socialInstagram,
      socialYoutube,
      socialLinkedin,
      promoEnabled,
      promoText,
      JSON.stringify(navLinks),
      JSON.stringify(homeSections),
      JSON.stringify(whyChoose)
    );

    res.json(getPublicSiteData().settings);
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Failed to save website settings.' });
  }
});

// Banners CRUD
app.post('/api/admin/banners', requireAdmin, (req, res) => {
  try {
    const b = req.body || {};
    const headline = cleanText(b.headline, 200);
    if (!headline) {
      res.status(400).json({ error: 'Headline is required.' });
      return;
    }
    const maxOrder = (db.prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM banners').get() as { m: number }).m;
    const info = db
      .prepare(`
        INSERT INTO banners (
          badge_text, headline, subheadline, description,
          primary_cta_label, primary_cta_link, secondary_cta_label, secondary_cta_link,
          image_url, is_active, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        cleanText(b.badge_text, 100),
        headline,
        cleanText(b.subheadline, 200),
        cleanText(b.description, 800),
        cleanText(b.primary_cta_label || 'Explore Courses', 60),
        sanitizeUrl(b.primary_cta_link || '/courses') || '/courses',
        cleanText(b.secondary_cta_label || 'Contact Us', 60),
        sanitizeUrl(b.secondary_cta_link || '/contact') || '/contact',
        sanitizeUrl(b.image_url),
        b.is_active === false ? 0 : 1,
        Number(b.display_order || maxOrder + 1)
      );
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  } catch (error) {
    console.error('Create banner error:', error);
    res.status(500).json({ error: 'Failed to create banner.' });
  }
});

app.put('/api/admin/banners/:id', requireAdmin, (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const headline = cleanText(b.headline, 200);
    if (!headline) {
      res.status(400).json({ error: 'Headline is required.' });
      return;
    }
    db.prepare(`
      UPDATE banners SET
        badge_text = ?, headline = ?, subheadline = ?, description = ?,
        primary_cta_label = ?, primary_cta_link = ?, secondary_cta_label = ?, secondary_cta_link = ?,
        image_url = ?, is_active = ?, display_order = ?
      WHERE id = ?
    `).run(
      cleanText(b.badge_text, 100),
      headline,
      cleanText(b.subheadline, 200),
      cleanText(b.description, 800),
      cleanText(b.primary_cta_label || 'Explore Courses', 60),
      sanitizeUrl(b.primary_cta_link || '/courses') || '/courses',
      cleanText(b.secondary_cta_label || 'Contact Us', 60),
      sanitizeUrl(b.secondary_cta_link || '/contact') || '/contact',
      sanitizeUrl(b.image_url),
      b.is_active === false ? 0 : 1,
      Number(b.display_order || 1),
      id
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('Update banner error:', error);
    res.status(500).json({ error: 'Failed to update banner.' });
  }
});

app.delete('/api/admin/banners/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM banners WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Director Profile
app.put('/api/admin/director', requireAdmin, (req, res) => {
  try {
    const b = req.body || {};
    const name = cleanText(b.name, 140);
    if (!name) {
      res.status(400).json({ error: 'Director name is required.' });
      return;
    }
    db.prepare(`
      UPDATE director_profile SET
        name = ?, designation = ?, organization = ?, photo_url = ?,
        short_bio = ?, full_bio = ?, vision = ?, mission = ?,
        counselling_approach = ?, quote = ?, updated_at = datetime('now')
      WHERE id = 1
    `).run(
      name,
      cleanText(b.designation || 'Director', 120),
      cleanText(b.organization || 'Academic Plus', 120),
      sanitizeUrl(b.photo_url) || '/assets/brand/director.png',
      cleanText(b.short_bio, 800),
      cleanText(b.full_bio, 3000),
      cleanText(b.vision, 1000),
      cleanText(b.mission, 1000),
      cleanText(b.counselling_approach, 1500),
      cleanText(b.quote, 500)
    );
    res.json(getPublicSiteData().director);
  } catch (error) {
    console.error('Update director error:', error);
    res.status(500).json({ error: 'Failed to update director profile.' });
  }
});

// Course Categories CRUD
app.post('/api/admin/categories', requireAdmin, (req, res) => {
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
    const maxOrder = (
      db.prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM course_categories').get() as { m: number }
    ).m;
    const info = db
      .prepare('INSERT INTO course_categories (name, slug, description, display_order) VALUES (?, ?, ?, ?)')
      .run(name, slug, cleanText(req.body?.description, 500), maxOrder + 1);
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create course category. Slug may already exist.' });
  }
});

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  try {
    const id = Number(req.params.id);
    const name = cleanText(req.body?.name, 100);
    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    db.prepare(
      'UPDATE course_categories SET name = ?, description = ?, display_order = ? WHERE id = ?'
    ).run(name, cleanText(req.body?.description, 500), Number(req.body?.display_order || 1), id);
    res.json({ ok: true });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Failed to update course category.' });
  }
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM course_categories WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Courses CRUD
app.post('/api/admin/courses', requireAdmin, (req, res) => {
  try {
    const b = req.body || {};
    const name = cleanText(b.name, 160);
    const categoryId = Number(b.category_id);
    if (!name || !categoryId) {
      res.status(400).json({ error: 'Course name and category are required.' });
      return;
    }
    const maxOrder = (
      db.prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM courses').get() as { m: number }
    ).m;
    const info = db
      .prepare(`
        INSERT INTO courses (
          category_id, name, short_name, short_description, details,
          eligibility_note, duration, icon_name, image_url, is_popular, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        categoryId,
        name,
        cleanText(b.short_name || name, 80),
        cleanText(b.short_description, 400),
        cleanText(b.details, 2000),
        cleanText(b.eligibility_note, 600),
        cleanText(b.duration, 80),
        cleanText(b.icon_name || 'GraduationCap', 60),
        sanitizeUrl(b.image_url),
        b.is_popular ? 1 : 0,
        Number(b.display_order || maxOrder + 1)
      );
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ error: 'Failed to create course.' });
  }
});

app.put('/api/admin/courses/:id', requireAdmin, (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const name = cleanText(b.name, 160);
    const categoryId = Number(b.category_id);
    if (!name || !categoryId) {
      res.status(400).json({ error: 'Course name and category are required.' });
      return;
    }
    db.prepare(`
      UPDATE courses SET
        category_id = ?, name = ?, short_name = ?, short_description = ?, details = ?,
        eligibility_note = ?, duration = ?, icon_name = ?, image_url = ?, is_popular = ?, display_order = ?
      WHERE id = ?
    `).run(
      categoryId,
      name,
      cleanText(b.short_name || name, 80),
      cleanText(b.short_description, 400),
      cleanText(b.details, 2000),
      cleanText(b.eligibility_note, 600),
      cleanText(b.duration, 80),
      cleanText(b.icon_name || 'GraduationCap', 60),
      sanitizeUrl(b.image_url),
      b.is_popular ? 1 : 0,
      Number(b.display_order || 1),
      id
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ error: 'Failed to update course.' });
  }
});

app.delete('/api/admin/courses/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM courses WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Students CRUD + Reorder
app.post('/api/admin/students', requireAdmin, (req, res) => {
  try {
    const b = req.body || {};
    const name = cleanText(b.name, 140);
    if (!name) {
      res.status(400).json({ error: 'Student name is required.' });
      return;
    }
    const maxOrder = (
      db.prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM students').get() as { m: number }
    ).m;
    const info = db
      .prepare(`
        INSERT INTO students (
          name, photo_url, course_or_achievement, college_name,
          achievement_details, academic_year, is_demo, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        name,
        sanitizeUrl(b.photo_url),
        cleanText(b.course_or_achievement, 160),
        cleanText(b.college_name, 180),
        cleanText(b.achievement_details, 800),
        cleanText(b.academic_year || '2026–27', 40),
        b.is_demo ? 1 : 0,
        Number(b.display_order || maxOrder + 1)
      );
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({ error: 'Failed to add student profile.' });
  }
});

app.put('/api/admin/students/reorder', requireAdmin, (req, res) => {
  try {
    const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : [];
    const stmt = db.prepare('UPDATE students SET display_order = ? WHERE id = ?');
    const tx = db.transaction((ids: unknown[]) => {
      ids.forEach((rawId, idx) => {
        stmt.run(idx + 1, Number(rawId));
      });
    });
    tx(orderedIds);
    res.json({ ok: true });
  } catch (error) {
    console.error('Reorder students error:', error);
    res.status(500).json({ error: 'Failed to reorder students.' });
  }
});

app.put('/api/admin/students/:id', requireAdmin, (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const name = cleanText(b.name, 140);
    if (!name) {
      res.status(400).json({ error: 'Student name is required.' });
      return;
    }
    db.prepare(`
      UPDATE students SET
        name = ?, photo_url = ?, course_or_achievement = ?, college_name = ?,
        achievement_details = ?, academic_year = ?, is_demo = ?, display_order = ?
      WHERE id = ?
    `).run(
      name,
      sanitizeUrl(b.photo_url),
      cleanText(b.course_or_achievement, 160),
      cleanText(b.college_name, 180),
      cleanText(b.achievement_details, 800),
      cleanText(b.academic_year || '2026–27', 40),
      b.is_demo ? 1 : 0,
      Number(b.display_order || 1),
      id
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ error: 'Failed to update student profile.' });
  }
});

app.delete('/api/admin/students/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM students WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Teachers CRUD (dynamically shows/hides Homepage teacher section)
app.post('/api/admin/teachers', requireAdmin, (req, res) => {
  try {
    const b = req.body || {};
    const name = cleanText(b.name, 140);
    if (!name) {
      res.status(400).json({ error: 'Teacher name is required.' });
      return;
    }
    const maxOrder = (
      db.prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM teachers').get() as { m: number }
    ).m;
    const info = db
      .prepare(`
        INSERT INTO teachers (name, photo_url, qualification, specialization, short_intro, display_order)
        VALUES (?, ?, ?, ?, ?, ?)
      `)
      .run(
        name,
        sanitizeUrl(b.photo_url),
        cleanText(b.qualification, 160),
        cleanText(b.specialization, 160),
        cleanText(b.short_intro, 800),
        Number(b.display_order || maxOrder + 1)
      );
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  } catch (error) {
    console.error('Create teacher error:', error);
    res.status(500).json({ error: 'Failed to add teacher profile.' });
  }
});

app.put('/api/admin/teachers/:id', requireAdmin, (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const name = cleanText(b.name, 140);
    if (!name) {
      res.status(400).json({ error: 'Teacher name is required.' });
      return;
    }
    db.prepare(`
      UPDATE teachers SET
        name = ?, photo_url = ?, qualification = ?, specialization = ?, short_intro = ?, display_order = ?
      WHERE id = ?
    `).run(
      name,
      sanitizeUrl(b.photo_url),
      cleanText(b.qualification, 160),
      cleanText(b.specialization, 160),
      cleanText(b.short_intro, 800),
      Number(b.display_order || 1),
      id
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('Update teacher error:', error);
    res.status(500).json({ error: 'Failed to update teacher profile.' });
  }
});

app.delete('/api/admin/teachers/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM teachers WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Results CRUD
app.post('/api/admin/results', requireAdmin, (req, res) => {
  try {
    const b = req.body || {};
    const studentName = cleanText(b.student_name, 140);
    if (!studentName) {
      res.status(400).json({ error: 'Student name is required.' });
      return;
    }
    const maxOrder = (
      db.prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM results').get() as { m: number }
    ).m;
    const info = db
      .prepare(`
        INSERT INTO results (
          student_name, photo_url, course, college_name,
          academic_year, achievement_highlight, description, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        studentName,
        sanitizeUrl(b.photo_url),
        cleanText(b.course, 140),
        cleanText(b.college_name, 180),
        cleanText(b.academic_year || '2026–27', 40),
        cleanText(b.achievement_highlight, 180),
        cleanText(b.description, 800),
        Number(b.display_order || maxOrder + 1)
      );
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  } catch (error) {
    console.error('Create result error:', error);
    res.status(500).json({ error: 'Failed to add result.' });
  }
});

app.put('/api/admin/results/:id', requireAdmin, (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const studentName = cleanText(b.student_name, 140);
    if (!studentName) {
      res.status(400).json({ error: 'Student name is required.' });
      return;
    }
    db.prepare(`
      UPDATE results SET
        student_name = ?, photo_url = ?, course = ?, college_name = ?,
        academic_year = ?, achievement_highlight = ?, description = ?, display_order = ?
      WHERE id = ?
    `).run(
      studentName,
      sanitizeUrl(b.photo_url),
      cleanText(b.course, 140),
      cleanText(b.college_name, 180),
      cleanText(b.academic_year || '2026–27', 40),
      cleanText(b.achievement_highlight, 180),
      cleanText(b.description, 800),
      Number(b.display_order || 1),
      id
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('Update result error:', error);
    res.status(500).json({ error: 'Failed to update result.' });
  }
});

app.delete('/api/admin/results/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM results WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Branches CRUD
app.post('/api/admin/branches', requireAdmin, (req, res) => {
  try {
    const b = req.body || {};
    const name = cleanText(b.name, 140);
    const city = cleanText(b.city, 120);
    if (!name || !city) {
      res.status(400).json({ error: 'Branch name and city are required.' });
      return;
    }
    const maxOrder = (
      db.prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM branches').get() as { m: number }
    ).m;
    const status = b.status === 'coming_soon' ? 'coming_soon' : 'operational';
    const info = db
      .prepare(`
        INSERT INTO branches (
          name, city, status, address, phone, email, timings, maps_url, image_url, description, is_main, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        name,
        city,
        status,
        cleanText(b.address, 400),
        cleanText(b.phone, 30),
        cleanText(b.email, 160),
        cleanText(b.timings, 160),
        sanitizeUrl(b.maps_url),
        sanitizeUrl(b.image_url),
        cleanText(b.description, 800),
        b.is_main ? 1 : 0,
        Number(b.display_order || maxOrder + 1)
      );
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  } catch (error) {
    console.error('Create branch error:', error);
    res.status(500).json({ error: 'Failed to create branch.' });
  }
});

app.put('/api/admin/branches/:id', requireAdmin, (req, res) => {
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
    db.prepare(`
      UPDATE branches SET
        name = ?, city = ?, status = ?, address = ?, phone = ?, email = ?,
        timings = ?, maps_url = ?, image_url = ?, description = ?, is_main = ?, display_order = ?
      WHERE id = ?
    `).run(
      name,
      city,
      status,
      cleanText(b.address, 400),
      cleanText(b.phone, 30),
      cleanText(b.email, 160),
      cleanText(b.timings, 160),
      sanitizeUrl(b.maps_url),
      sanitizeUrl(b.image_url),
      cleanText(b.description, 800),
      b.is_main ? 1 : 0,
      Number(b.display_order || 1),
      id
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('Update branch error:', error);
    res.status(500).json({ error: 'Failed to update branch.' });
  }
});

app.delete('/api/admin/branches/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM branches WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Enquiries status update & delete
app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const status = ['new', 'contacted', 'closed'].includes(req.body?.status) ? req.body.status : 'contacted';
  db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').run(status, id);
  res.json({ ok: true });
});

app.delete('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM enquiries WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ======================== VITE / STATIC FRONTEND ========================

async function startServer(): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Academic Plus server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
