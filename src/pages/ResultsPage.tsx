import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Calendar, GraduationCap, ShieldCheck } from 'lucide-react';
import { usePageMeta, useSiteData } from '../context/SiteContext';

export function ResultsPage() {
  const { data } = useSiteData();
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedCourse, setSelectedCourse] = useState('all');

  const settings = data?.settings;
  const results = data?.results || [];

  usePageMeta(
    `Results & Achievements — ${settings?.site_title || 'Academic Plus'}`,
    'Verified student admissions, college placements, and course-wise achievements at Academic Plus.'
  );

  const years = useMemo(() => {
    const set = new Set<string>();
    results.forEach((r) => {
      if (r.academic_year) set.add(r.academic_year);
    });
    return Array.from(set).sort().reverse();
  }, [results]);

  const courses = useMemo(() => {
    const set = new Set<string>();
    results.forEach((r) => {
      if (r.course) set.add(r.course);
    });
    return Array.from(set).sort();
  }, [results]);

  const filtered = useMemo(() => {
    return results.filter((r) => {
      if (selectedYear !== 'all' && r.academic_year !== selectedYear) return false;
      if (selectedCourse !== 'all' && r.course !== selectedCourse) return false;
      return true;
    });
  }, [results, selectedYear, selectedCourse]);

  if (!data) return null;

  return (
    <div>
      {/* Navy Page Header */}
      <section className="bg-[#101D36] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-bold text-[#F5B400]">Verified Admissions & Placements</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl text-balance">
            Results & Achievements
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Celebrating genuine Academic Plus student admissions, college placements, and course-wise milestones across academic sessions.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {results.length === 0 ? (
            /* Honest, dignified empty state — zero fabricated stats or student names */
            <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="bg-[#101D36] px-8 py-6 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F5B400] text-[#101D36]">
                    <Award className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-extrabold">
                      Official Results Gallery — Ready for 2026–27 Publications
                    </h2>
                    <p className="text-xs text-slate-300">
                      Committed to 100% authentic, verified student admission records
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-8 sm:p-10">
                <p className="text-base leading-relaxed text-slate-700">
                  Academic Plus does not display fabricated admission numbers, synthetic student profiles, or unverified placement statistics. Verified student admission achievements, course-wise results, college allotments, and celebration photographs will be published here directly by our academic office once confirmed.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-[#F8F9FC] p-4">
                    <GraduationCap className="h-5 w-5 text-[#101D36]" />
                    <p className="mt-2 text-sm font-bold text-[#101D36]">Course-Wise Results</p>
                    <p className="mt-1 text-xs text-slate-600">
                      Filterable across MBBS, Nursing, Pharmacy, Paramedical & Higher Education.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-[#F8F9FC] p-4">
                    <Calendar className="h-5 w-5 text-[#101D36]" />
                    <p className="mt-2 text-sm font-bold text-[#101D36]">Year-Wise Archives</p>
                    <p className="mt-1 text-xs text-slate-600">
                      Organized cleanly by academic admission session for parent transparency.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-[#F8F9FC] p-4">
                    <ShieldCheck className="h-5 w-5 text-[#101D36]" />
                    <p className="mt-2 text-sm font-bold text-[#101D36]">Verified Records Only</p>
                    <p className="mt-1 text-xs text-slate-600">
                      Every published record is entered and verified directly by Academic Plus.
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-6">
                  <Link
                    to="/courses"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#F5B400] px-5 py-2.5 text-sm font-extrabold text-[#101D36] hover:bg-[#FFC526]"
                  >
                    Explore Admission Courses
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#101D36] px-5 py-2.5 text-sm font-bold text-[#101D36] hover:bg-[#101D36] hover:text-white"
                  >
                    Talk to a Counsellor
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div>
              {/* Filter Bar */}
              <div className="mb-8 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedYear('all')}
                    className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                      selectedYear === 'all'
                        ? 'bg-[#101D36] text-[#F5B400]'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    All Years
                  </button>
                  {years.map((year) => (
                    <button
                      key={year}
                      type="button"
                      onClick={() => setSelectedYear(year)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-bold tabular-nums transition-colors ${
                        selectedYear === year
                          ? 'bg-[#101D36] text-[#F5B400]'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {year}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="result-course-filter" className="text-xs font-semibold text-slate-600">
                    Course:
                  </label>
                  <select
                    id="result-course-filter"
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-[#F8F9FC] px-3 py-2 text-xs font-semibold text-[#101D36] focus:border-[#101D36] focus:outline-none"
                  >
                    <option value="all">All Courses</option>
                    {courses.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Achievement Cards & Gallery */}
              {filtered.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                  <p className="text-sm font-semibold text-slate-600">
                    No results match the selected filters.
                  </p>
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#101D36]">
                        {item.photo_url ? (
                          <img
                            src={item.photo_url}
                            alt={item.student_name}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
                            <Award className="h-10 w-10 text-[#F5B400]" />
                            <p className="mt-2 font-display text-sm font-bold text-white">
                              {item.course}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-6">
                        <p className="text-xs font-bold text-slate-500 tabular-nums">
                          {item.course}
                          {item.academic_year ? ` · ${item.academic_year}` : ''}
                        </p>
                        <h3 className="mt-1.5 font-display text-xl font-bold text-[#101D36]">
                          {item.student_name}
                        </h3>
                        {item.college_name && (
                          <p className="mt-1 text-sm font-semibold text-[#101D36]">
                            {item.college_name}
                          </p>
                        )}
                        {item.achievement_highlight && (
                          <p className="mt-2 text-sm font-semibold text-[#b88600]">
                            {item.achievement_highlight}
                          </p>
                        )}
                        {item.description && (
                          <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
