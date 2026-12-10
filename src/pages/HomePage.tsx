import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { CourseIcon } from '../components/CourseIcon';
import { EnquiryForm } from '../components/EnquiryForm';
import { StudentCarousel } from '../components/StudentCarousel';
import { buildWhatsAppUrl, usePageMeta, useSiteData } from '../context/SiteContext';

export function HomePage() {
  const { data } = useSiteData();
  const [bannerIdx, setBannerIdx] = useState(0);

  const settings = data?.settings;
  const activeBanners = (data?.banners || []).filter((b) => b.is_active);
  const currentBanner = activeBanners[bannerIdx] || activeBanners[0];

  usePageMeta(
    `${settings?.site_title || 'Academic Plus'} — ${settings?.site_tagline || 'Your Gateway to a Medical Career.'}`,
    'Academic Plus offers medical, nursing, pharmacy, paramedical, and higher education admission counselling led by Dr. Ajay Singh Amera in Bhilwara, Udaipur, and Ahmedabad.'
  );

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const t = window.setInterval(() => {
      setBannerIdx((prev) => (prev + 1) % activeBanners.length);
    }, 6500);
    return () => window.clearInterval(t);
  }, [activeBanners.length]);

  if (!data || !settings) return null;

  const { director, categories, courses, students, teachers, results, branches } = data;
  const sec = settings.home_sections;
  const popularCourses = courses.filter((c) => c.is_popular).slice(0, 6);
  const displayCourses = popularCourses.length > 0 ? popularCourses : courses.slice(0, 6);

  return (
    <div>
      {/* 1. HERO BANNER — Bold Poster-Inspired Deep Navy & Vibrant Yellow */}
      {sec.hero && currentBanner && (
        <section className="relative overflow-hidden bg-[#101D36] text-white">
          {/* Geometric yellow & navy poster corner accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 h-56 w-56 translate-x-24 -translate-y-24 rotate-45 bg-[#F5B400]/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 -translate-x-36 translate-y-36 rounded-full bg-[#F5B400]/8"
          />

          <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-14 sm:px-6 lg:px-8 lg:pt-16 lg:pb-20">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Copy Column */}
              <div className="lg:col-span-7">
                {currentBanner.badge_text && (
                  <div className="mb-5 inline-block bg-[#F5B400] px-4 py-1.5 font-display text-xs font-extrabold tracking-wide text-[#101D36] uppercase sm:text-sm">
                    {currentBanner.badge_text}
                  </div>
                )}

                <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.08] font-extrabold tracking-tight text-white text-balance">
                  {currentBanner.headline}
                </h1>

                {currentBanner.subheadline && (
                  <p className="mt-4 font-display text-lg font-bold text-[#F5B400] sm:text-xl">
                    {currentBanner.subheadline}
                  </p>
                )}

                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                  {currentBanner.description}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to={currentBanner.primary_cta_link || '/courses'}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#F5B400] px-6 py-3.5 text-sm font-extrabold text-[#101D36] whitespace-nowrap transition-colors hover:bg-[#FFC526] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {currentBanner.primary_cta_label || 'Explore Courses'}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to={currentBanner.secondary_cta_link || '/contact'}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/5 px-6 py-3.5 text-sm font-bold text-white whitespace-nowrap transition-colors hover:border-[#F5B400] hover:text-[#F5B400]"
                  >
                    {currentBanner.secondary_cta_label || 'Contact Us'}
                  </Link>
                </div>

                {/* Direct Contact Bar in Hero */}
                <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/15 pt-6 text-sm">
                  <a
                    href={`tel:${settings.call_number.replace(/[^\d+]/g, '')}`}
                    className="inline-flex items-center gap-2 font-bold text-white tabular-nums hover:text-[#F5B400]"
                  >
                    <Phone className="h-4 w-4 text-[#F5B400]" />
                    Counselling Desk: +91 {settings.call_number}
                  </a>
                  <span className="text-slate-300">
                    Bhilwara · Udaipur · Ahmedabad (Coming Soon)
                  </span>
                </div>

                {activeBanners.length > 1 && (
                  <div className="mt-6 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setBannerIdx((prev) => (prev - 1 + activeBanners.length) % activeBanners.length)
                      }
                      aria-label="Previous banner"
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-white/20 text-white hover:border-[#F5B400] hover:text-[#F5B400]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="text-xs font-medium text-slate-300 tabular-nums">
                      {bannerIdx + 1} / {activeBanners.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setBannerIdx((prev) => (prev + 1) % activeBanners.length)}
                      aria-label="Next banner"
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-white/20 text-white hover:border-[#F5B400] hover:text-[#F5B400]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Right Focal Visual Column */}
              <div className="lg:col-span-5">
                <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-white/15 bg-white text-[#101D36] shadow-2xl">
                  <div className="flex items-center justify-between bg-[#F5B400] px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={settings.logo_url || '/assets/brand/logo.png'}
                        alt={settings.site_title}
                        referrerPolicy="no-referrer"
                        className="h-9 w-9 rounded-full bg-white object-contain p-0.5"
                      />
                      <span className="font-display text-sm font-extrabold tracking-tight text-[#101D36]">
                        {settings.site_title}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#101D36] tabular-nums">2026–27</span>
                  </div>

                  <div className="flex items-end justify-center bg-white px-6 pt-5">
                    <img
                      src={currentBanner.image_url || director.photo_url || '/assets/brand/director.png'}
                      alt={director.name}
                      referrerPolicy="no-referrer"
                      className="h-72 w-auto max-w-full object-contain sm:h-80"
                    />
                  </div>

                  <div className="border-t border-slate-200 bg-[#F8F9FC] px-6 py-4">
                    <p className="text-xs font-semibold text-slate-500">Under the Leadership of</p>
                    <p className="mt-0.5 font-display text-lg font-extrabold text-[#101D36]">
                      {director.name}
                    </p>
                    <p className="text-xs font-medium text-slate-600">
                      {director.designation}, {director.organization}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width Category Strip below Hero Split */}
            <div className="mt-12 grid gap-3 border-t border-white/15 pt-8 sm:grid-cols-2 lg:grid-cols-5">
              {categories.slice(0, 5).map((cat) => {
                const count = courses.filter((c) => c.category_id === cat.id).length;
                return (
                  <Link
                    key={cat.id}
                    to={`/courses?category=${encodeURIComponent(cat.slug)}`}
                    className="group flex items-center justify-between rounded-lg border border-white/12 bg-white/5 px-4 py-3.5 transition-colors hover:border-[#F5B400] hover:bg-white/10"
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-white group-hover:text-[#F5B400]">
                        {cat.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-300 tabular-nums">
                        {count} {count === 1 ? 'Course' : 'Courses'}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#F5B400] transition-transform group-hover:translate-x-0.5" />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 2. DIRECTOR INTRODUCTION SECTION */}
      {sec.director && (
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F8F9FC]">
                  <div className="flex justify-center bg-white px-6 pt-8">
                    <img
                      src={director.photo_url || '/assets/brand/director.png'}
                      alt={director.name}
                      referrerPolicy="no-referrer"
                      className="h-80 w-auto max-w-full object-contain sm:h-96"
                    />
                  </div>
                  <div className="bg-[#101D36] px-6 py-4 text-white">
                    <p className="font-display text-lg font-bold text-[#F5B400]">{director.name}</p>
                    <p className="text-sm text-slate-200">
                      {director.designation} · {director.organization}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <p className="text-sm font-bold text-[#101D36]">Leadership & Mentorship</p>
                <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#101D36] sm:text-4xl text-balance">
                  Guided by {director.name}
                </h2>
                <p className="mt-5 text-base leading-relaxed text-slate-700">{director.short_bio}</p>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  {director.counselling_approach}
                </p>

                {director.quote && (
                  <blockquote className="mt-6 rounded-xl border border-slate-200 bg-[#F8F9FC] p-5 text-sm font-medium text-[#101D36] italic">
                    “{director.quote}”
                  </blockquote>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#101D36] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#18294A]"
                  >
                    Read Full Profile & Vision
                    <ArrowRight className="h-4 w-4 text-[#F5B400]" />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#101D36] hover:text-[#d99f00]"
                  >
                    Book a Counselling Session
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. POPULAR COURSES SECTION */}
      {sec.courses && (
        <section className="border-t border-slate-200 bg-[#F8F9FC] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-bold text-[#101D36]">Admission Pathways</p>
                <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#101D36] sm:text-4xl">
                  Popular Courses
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
                  Structured counselling across Medical, Nursing, Pharmacy, Paramedical, and Higher Education programmes in line with applicable NEET and university rules.
                </p>
              </div>
              <Link
                to="/courses"
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#101D36] px-4 py-2.5 text-sm font-bold text-[#101D36] transition-colors hover:bg-[#101D36] hover:text-white"
              >
                Explore All {courses.length} Courses
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayCourses.map((course) => (
                <article
                  key={course.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#101D36] text-[#F5B400]">
                        <CourseIcon name={course.icon_name} className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-semibold text-slate-500">
                        {course.category_name} · {course.duration}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-xl font-bold text-[#101D36]">
                      {course.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {course.short_description}
                    </p>
                    {course.eligibility_note && (
                      <p className="mt-3 text-xs leading-relaxed text-slate-500">
                        <strong className="font-semibold text-[#101D36]">Eligibility:</strong>{' '}
                        {course.eligibility_note}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    <Link
                      to={`/courses?category=${encodeURIComponent(course.category_slug || '')}`}
                      className="text-xs font-bold text-slate-600 hover:text-[#101D36]"
                    >
                      Course Details
                    </Link>
                    <Link
                      to={`/contact?course=${encodeURIComponent(course.name)}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5B400] px-3.5 py-2 text-xs font-extrabold text-[#101D36] transition-colors hover:bg-[#FFC526]"
                    >
                      Enquire Now
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. WHY CHOOSE ACADEMIC PLUS — Bold Navy Editorial Section */}
      {sec.whyChoose && settings.why_choose.length > 0 && (
        <section className="bg-[#101D36] py-16 text-white sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-sm font-bold text-[#F5B400]">Why Academic Plus</p>
                <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl text-balance">
                  Right Guidance. Bright Future.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Choosing a medical or healthcare college shapes an entire career. Our counselling methodology prioritizes factual accuracy, verified institutional options, and complete family support.
                </p>
                <div className="mt-7">
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#F5B400] px-5 py-3 text-sm font-extrabold text-[#101D36] hover:bg-[#FFC526]"
                  >
                    Speak With a Counsellor
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
                {settings.why_choose.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-white/12 bg-[#18294A] p-6"
                  >
                    <p className="font-display text-sm font-extrabold text-[#F5B400] tabular-nums">
                      0{idx + 1}.
                    </p>
                    <h3 className="mt-2 font-display text-lg font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. SPECIAL DYNAMIC TEACHER / FACULTY SECTION
          COMPLETELY HIDDEN WHEN teachers.length === 0 (zero wrapper, zero blank space) */}
      {sec.teachers && teachers.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-bold text-[#101D36]">Faculty & Academic Mentors</p>
              <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#101D36] sm:text-4xl">
                Our Teachers & Faculty
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Meet the subject specialists and academic mentors guiding students at Academic Plus.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {teachers.map((teacher) => (
                <article
                  key={teacher.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-[#F8F9FC]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#101D36]">
                    {teacher.photo_url ? (
                      <img
                        src={teacher.photo_url}
                        alt={teacher.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#F5B400]">
                        <Users className="h-12 w-12" />
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-semibold text-slate-500">
                      {teacher.qualification}
                      {teacher.specialization ? ` · ${teacher.specialization}` : ''}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-[#101D36]">
                      {teacher.name}
                    </h3>
                    {teacher.short_intro && (
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                        {teacher.short_intro}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. STUDENT SUCCESS STORIES — HORIZONTAL SLIDER */}
      {sec.students && (
        <section className="border-t border-slate-200 bg-[#F8F9FC] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-bold text-[#101D36]">Student Showcase</p>
                <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#101D36] sm:text-4xl">
                  Student Success Stories
                </h2>
              </div>
              <Link
                to="/students"
                className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#101D36] hover:text-[#d99f00]"
              >
                View Student Showcase
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <StudentCarousel students={students} />
          </div>
        </section>
      )}

      {/* 7. RESULTS & ACHIEVEMENTS PREVIEW */}
      {sec.results && (
        <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-bold text-[#101D36]">Verified Admissions</p>
                <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#101D36] sm:text-4xl">
                  Results & Achievements
                </h2>
              </div>
              <Link
                to="/results"
                className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#101D36] hover:text-[#d99f00]"
              >
                Open Results Page
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {results.length === 0 ? (
              <div className="mt-8 rounded-xl border border-slate-200 bg-[#F8F9FC] p-8 sm:p-10">
                <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                  <div className="max-w-2xl">
                    <div className="flex items-center gap-2.5 text-[#101D36]">
                      <Award className="h-6 w-6 text-[#F5B400]" />
                      <h3 className="font-display text-xl font-bold">
                        Official 2026–27 Admissions Gallery Ready
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      Academic Plus publishes only genuine, verified student admissions and college placements. Verified records and photographs will be displayed here as they are published by our office.
                    </p>
                  </div>
                  <Link
                    to="/results"
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#101D36] px-5 py-3 text-sm font-bold text-white hover:bg-[#18294A]"
                  >
                    Visit Results & Achievements
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {results.slice(0, 3).map((res) => (
                  <article
                    key={res.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-[#F8F9FC]"
                  >
                    {res.photo_url && (
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#101D36]">
                        <img
                          src={res.photo_url}
                          alt={res.student_name}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <p className="text-xs font-semibold text-slate-500 tabular-nums">
                        {res.course} · {res.academic_year}
                      </p>
                      <h3 className="mt-1.5 font-display text-lg font-bold text-[#101D36]">
                        {res.student_name}
                      </h3>
                      {res.college_name && (
                        <p className="mt-1 text-sm font-semibold text-slate-700">
                          {res.college_name}
                        </p>
                      )}
                      {res.achievement_highlight && (
                        <p className="mt-2 text-sm text-slate-600">{res.achievement_highlight}</p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 8. OUR BRANCHES SECTION */}
      {sec.branches && (
        <section className="border-t border-slate-200 bg-[#F8F9FC] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-bold text-[#101D36]">Presence Across Rajasthan & Gujarat</p>
                <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#101D36] sm:text-4xl">
                  Our Branches
                </h2>
              </div>
              <Link
                to="/branches"
                className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#101D36] hover:text-[#d99f00]"
              >
                All Branch Details & Maps
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {branches.map((branch) => {
                const isComingSoon = branch.status === 'coming_soon';
                return (
                  <article
                    key={branch.id}
                    className={`flex flex-col justify-between rounded-xl border p-6 ${
                      isComingSoon
                        ? 'border-[#F5B400]/50 bg-[#101D36] text-white'
                        : 'border-slate-200 bg-white text-[#111111]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span className={isComingSoon ? 'text-[#F5B400]' : 'text-emerald-700'}>
                          {isComingSoon ? 'Coming Soon' : 'Operational Branch'}
                        </span>
                        <Building2
                          className={`h-4 w-4 ${isComingSoon ? 'text-[#F5B400]' : 'text-[#101D36]'}`}
                        />
                      </div>

                      <h3
                        className={`mt-3 font-display text-xl font-bold ${
                          isComingSoon ? 'text-white' : 'text-[#101D36]'
                        }`}
                      >
                        {branch.name}
                      </h3>
                      <p
                        className={`mt-1 text-sm font-medium ${
                          isComingSoon ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {branch.city}
                      </p>

                      <p
                        className={`mt-4 flex items-start gap-2 text-sm leading-relaxed ${
                          isComingSoon ? 'text-slate-200' : 'text-slate-600'
                        }`}
                      >
                        <MapPin
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            isComingSoon ? 'text-[#F5B400]' : 'text-[#101D36]'
                          }`}
                        />
                        <span>{branch.address}</span>
                      </p>
                    </div>

                    <div
                      className={`mt-6 flex items-center justify-between border-t pt-4 text-xs font-bold ${
                        isComingSoon ? 'border-white/15' : 'border-slate-100'
                      }`}
                    >
                      {branch.phone ? (
                        <a
                          href={`tel:${branch.phone.replace(/[^\d+]/g, '')}`}
                          className={`tabular-nums ${
                            isComingSoon
                              ? 'text-[#F5B400] hover:underline'
                              : 'text-[#101D36] hover:text-[#d99f00]'
                          }`}
                        >
                          Call: {branch.phone}
                        </a>
                      ) : (
                        <span />
                      )}
                      <Link
                        to="/branches"
                        className={
                          isComingSoon
                            ? 'text-white hover:text-[#F5B400]'
                            : 'text-[#101D36] hover:text-[#d99f00]'
                        }
                      >
                        View Branch
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 9. CONTACT & ENQUIRY SECTION */}
      {sec.contact && (
        <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-sm font-bold text-[#101D36]">Take the First Step</p>
                <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#101D36] sm:text-4xl text-balance">
                  Start Your 2026–27 Admission Counselling
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  Have questions about MBBS, Nursing, Pharmacy, Paramedical, or Higher Education admissions? Reach out to our counsellors directly for honest, step-by-step guidance.
                </p>

                <div className="mt-8 space-y-4">
                  <div className="rounded-xl border border-slate-200 bg-[#F8F9FC] p-5">
                    <p className="text-xs font-semibold text-slate-500">Direct Counselling Helpline</p>
                    <a
                      href={`tel:${settings.call_number.replace(/[^\d+]/g, '')}`}
                      className="mt-1 block font-display text-2xl font-extrabold text-[#101D36] tabular-nums hover:text-[#d99f00]"
                    >
                      +91 {settings.call_number}
                    </a>
                    <p className="mt-1 text-xs text-slate-600">
                      {director.name} · Bhilwara Main Office
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-[#F8F9FC] p-5">
                    <div className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#101D36]" />
                      <div>
                        <p className="text-sm font-bold text-[#101D36]">Transparent Guidance</p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          Every admission pathway is counselled strictly according to NEET, regulatory council, and respective university eligibility norms.
                        </p>
                      </div>
                    </div>
                  </div>

                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsapp_number,
                      settings.whatsapp_default_message
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 hover:text-emerald-800"
                  >
                    Message directly on WhatsApp
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <EnquiryForm compact />
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
