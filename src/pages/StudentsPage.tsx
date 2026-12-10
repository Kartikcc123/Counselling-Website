import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, Info } from 'lucide-react';
import { StudentCarousel } from '../components/StudentCarousel';
import { usePageMeta, useSiteData } from '../context/SiteContext';

export function StudentsPage() {
  const { data } = useSiteData();
  const settings = data?.settings;
  const students = data?.students || [];
  const hasDemoOnly = students.length > 0 && students.every((s) => s.is_demo);

  usePageMeta(
    `Students Showcase — ${settings?.site_title || 'Academic Plus'}`,
    'Explore Academic Plus student showcase stories, courses, college placements, and counselling journeys.'
  );

  if (!data) return null;

  return (
    <div>
      {/* Navy Page Header */}
      <section className="bg-[#101D36] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-bold text-[#F5B400]">Student Showcase</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl text-balance">
            Our Students & Academic Journeys
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Browse student profiles, course pathways, and counselling highlights across medical, nursing, pharmacy, paramedical, and higher education programmes.
          </p>
        </div>
      </section>

      {/* Horizontal Sliding Showcase Carousel */}
      <section className="bg-[#F8F9FC] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {hasDemoOnly && (
            <div className="mb-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <p>
                <strong className="font-bold">Demo Showcase Mode:</strong> The cards below are clearly marked sample placeholders demonstrating the interactive student slider. Genuine Academic Plus student photographs, colleges, and stories can be uploaded and reordered anytime via the Admin Dashboard.
              </p>
            </div>
          )}

          <div className="mb-6">
            <h2 className="font-display text-2xl font-extrabold text-[#101D36]">
              Featured Student Carousel
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Swipe on mobile or use the navigation arrows to explore student stories.
            </p>
          </div>

          <StudentCarousel students={students} autoPlayMs={4500} />
        </div>
      </section>

      {/* Complete Student Directory Grid */}
      {students.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-[#101D36]">
                  All Student Profiles
                </h2>
                <p className="mt-1 text-sm text-slate-600 tabular-nums">
                  {students.length} {students.length === 1 ? 'profile' : 'profiles'} listed
                </p>
              </div>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-lg bg-[#F5B400] px-4 py-2.5 text-sm font-extrabold text-[#101D36] hover:bg-[#FFC526]"
              >
                Begin Your Counselling
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {students.map((student) => (
                <article
                  key={student.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-[#F8F9FC]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#101D36]">
                    {student.photo_url ? (
                      <img
                        src={student.photo_url}
                        alt={student.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center px-4 text-center">
                        <GraduationCap className="h-9 w-9 text-[#F5B400]" />
                        <span className="mt-2 text-xs font-medium text-slate-300">
                          {student.is_demo ? 'Sample Placeholder' : student.name}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-semibold text-slate-500">
                      {student.course_or_achievement}
                      {student.academic_year ? ` · ${student.academic_year}` : ''}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-[#101D36]">
                      {student.name}
                    </h3>
                    {student.college_name && (
                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        {student.college_name}
                      </p>
                    )}
                    {student.achievement_details && (
                      <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">
                        {student.achievement_details}
                      </p>
                    )}
                    {student.is_demo && (
                      <p className="mt-3 text-[11px] font-semibold text-amber-700">
                        Sample placeholder
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
