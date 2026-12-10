import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Info, Search, ShieldCheck, X } from 'lucide-react';
import { CourseIcon } from '../components/CourseIcon';
import { usePageMeta, useSiteData } from '../context/SiteContext';
import type { CourseItem } from '../types/site';

export function CoursesPage() {
  const { data } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedSlug, setSelectedSlug] = useState<string>(searchParams.get('category') || 'all');
  const [query, setQuery] = useState('');
  const [activeCourse, setActiveCourse] = useState<CourseItem | null>(null);

  const settings = data?.settings;
  usePageMeta(
    `Courses — ${settings?.site_title || 'Academic Plus'}`,
    'Explore MBBS, BDS, BAMS, BHMS, BPT, BNYS, Nursing, Pharmacy, Paramedical, BA+LLB, MBA, and PhD admission counselling courses at Academic Plus.'
  );

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) {
      setSelectedSlug(paramCat);
    }
  }, [searchParams]);

  const categories = data?.categories || [];
  const courses = data?.courses || [];

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .filter((cat) => selectedSlug === 'all' || cat.slug === selectedSlug)
      .map((cat) => ({
        category: cat,
        items: courses.filter((c) => {
          if (c.category_id !== cat.id) return false;
          if (!q) return true;
          return (
            c.name.toLowerCase().includes(q) ||
            c.short_description.toLowerCase().includes(q) ||
            c.details.toLowerCase().includes(q) ||
            cat.name.toLowerCase().includes(q)
          );
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, courses, selectedSlug, query]);

  const handleCategoryChange = (slug: string) => {
    setSelectedSlug(slug);
    if (slug === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams, { replace: true });
  };

  if (!data) return null;

  return (
    <div>
      {/* Page Header */}
      <section className="bg-[#101D36] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-bold text-[#F5B400]">Admission Open 2026–27</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl text-balance">
            Courses & Counselling Programmes
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Explore Higher Education, Nursing, Pharmacy, Paramedical, and Professional Degree programmes with transparent eligibility guidance.
          </p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Course categories">
            <button
              type="button"
              role="tab"
              aria-selected={selectedSlug === 'all'}
              onClick={() => handleCategoryChange('all')}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors sm:text-sm ${
                selectedSlug === 'all'
                  ? 'bg-[#101D36] text-[#F5B400]'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Courses ({courses.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedSlug === cat.slug}
                onClick={() => handleCategoryChange(cat.slug)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors sm:text-sm ${
                  selectedSlug === cat.slug
                    ? 'bg-[#101D36] text-[#F5B400]'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search MBBS, Nursing, DMLT..."
              aria-label="Search courses"
              className="w-full rounded-lg border border-slate-300 bg-[#F8F9FC] py-2 pr-4 pl-10 text-sm text-[#111111] placeholder:text-slate-400 focus:border-[#101D36] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Courses List by Category */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Accurate Eligibility Compliance Banner */}
          <div className="mb-10 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#101D36]" />
            <div className="text-sm text-slate-700">
              <strong className="font-bold text-[#101D36]">Eligibility & Regulatory Accuracy:</strong>{' '}
              Admissions to MBBS, BDS, BAMS, BHMS, and other regulated courses require valid NEET-UG qualification and compliance with NMC, DCI, NCISM, NCH, INC, PCI, or respective university eligibility norms. Academic Plus provides transparent counselling and does not make guaranteed-admission claims.
            </div>
          </div>

          {filteredCategories.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
              <h2 className="font-display text-xl font-bold text-[#101D36]">
                No matching courses found
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Try clearing your search keyword or viewing all categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  handleCategoryChange('all');
                }}
                className="mt-4 rounded-lg bg-[#101D36] px-4 py-2 text-sm font-bold text-white"
              >
                Show All Courses
              </button>
            </div>
          ) : (
            <div className="space-y-14">
              {filteredCategories.map(({ category, items }) => (
                <div key={category.id}>
                  <div className="mb-6 flex flex-col justify-between gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
                    <div>
                      <h2 className="font-display text-2xl font-extrabold text-[#101D36] sm:text-3xl">
                        {category.name}
                      </h2>
                      {category.description && (
                        <p className="mt-1 text-sm text-slate-600">{category.description}</p>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      {items.length} {items.length === 1 ? 'Programme' : 'Programmes'}
                    </span>
                  </div>

                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {items.map((course) => (
                      <article
                        key={course.id}
                        className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        <div>
                          {course.image_url ? (
                            <div className="aspect-[16/9] w-full overflow-hidden bg-[#101D36]">
                              <img
                                src={course.image_url}
                                alt={course.name}
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ) : null}

                          <div className="p-6">
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#101D36] text-[#F5B400]">
                                <CourseIcon name={course.icon_name} className="h-5 w-5" />
                              </div>
                              {course.duration && (
                                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                                  {course.duration}
                                </span>
                              )}
                            </div>

                            <h3 className="mt-4 font-display text-xl font-bold text-[#101D36]">
                              {course.name}
                            </h3>

                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                              {course.short_description}
                            </p>

                            {course.eligibility_note && (
                              <p className="mt-3 rounded-lg bg-[#F8F9FC] p-3 text-xs leading-relaxed text-slate-600">
                                <span className="font-bold text-[#101D36]">Eligibility: </span>
                                {course.eligibility_note}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
                          <button
                            type="button"
                            onClick={() => setActiveCourse(course)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#101D36] hover:text-[#d99f00]"
                          >
                            <Info className="h-3.5 w-3.5" />
                            Course Details
                          </button>

                          <Link
                            to={`/contact?course=${encodeURIComponent(course.name)}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5B400] px-4 py-2 text-xs font-extrabold text-[#101D36] transition-colors hover:bg-[#FFC526]"
                          >
                            Enquire Now
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Course Details Modal */}
      {activeCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1324]/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
          onClick={() => setActiveCourse(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 bg-[#101D36] p-6 text-white">
              <div>
                <p className="text-xs font-bold text-[#F5B400]">
                  {activeCourse.category_name}
                  {activeCourse.duration ? ` · ${activeCourse.duration}` : ''}
                </p>
                <h2 id="course-modal-title" className="mt-1 font-display text-2xl font-extrabold">
                  {activeCourse.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveCourse(null)}
                aria-label="Close course details"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-white hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {activeCourse.image_url && (
                <img
                  src={activeCourse.image_url}
                  alt={activeCourse.name}
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full rounded-xl object-cover"
                />
              )}

              <div>
                <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                  Programme Overview
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {activeCourse.details || activeCourse.short_description}
                </p>
              </div>

              {activeCourse.eligibility_note && (
                <div className="rounded-xl border border-slate-200 bg-[#F8F9FC] p-4">
                  <h3 className="text-xs font-bold tracking-wide text-[#101D36] uppercase">
                    Eligibility & Admission Rules
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                    {activeCourse.eligibility_note}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setActiveCourse(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>
                <Link
                  to={`/contact?course=${encodeURIComponent(activeCourse.name)}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F5B400] px-5 py-2.5 text-sm font-extrabold text-[#101D36] hover:bg-[#FFC526]"
                >
                  Enquire About {activeCourse.short_name || activeCourse.name}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
