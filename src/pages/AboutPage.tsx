import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Eye, ShieldCheck, Target } from 'lucide-react';
import { usePageMeta, useSiteData } from '../context/SiteContext';

export function AboutPage() {
  const { data } = useSiteData();
  const settings = data?.settings;
  const director = data?.director;

  usePageMeta(
    `About Us — ${settings?.site_title || 'Academic Plus'}`,
    'Learn about Academic Plus, our vision, mission, counselling methodology, and Director Dr. Ajay Singh Amera.'
  );

  if (!data || !settings || !director) return null;

  const approachSteps = [
    {
      num: '01.',
      title: 'Academic & Eligibility Assessment',
      text: 'We evaluate 10+2 stream scores, NEET-UG/entrance performance, and regulatory eligibility criteria so families understand realistic, compliant admission options from day one.',
    },
    {
      num: '02.',
      title: 'College & Course Shortlisting',
      text: 'Students receive curated comparisons of recognized institutions, course durations, clinical training exposure, and transparent fee structures.',
    },
    {
      num: '03.',
      title: 'Counselling Registration & Choice Filling',
      text: 'Hands-on support through state and national counselling schedules, document verification checklists, and strategic preference ordering.',
    },
    {
      num: '04.',
      title: 'Admission Reporting & Continuity',
      text: 'Continued family assistance through seat allotment, college reporting, and academic transition across Rajasthan, Gujarat, and partner institutions.',
    },
  ];

  return (
    <div>
      {/* Navy Page Header */}
      <section className="bg-[#101D36] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-bold text-[#F5B400]">About Academic Plus</p>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl text-balance">
            Dedicated Medical & Higher Education Counselling Built on Trust
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Operating in Bhilwara and Udaipur, Rajasthan—and expanding soon to Ahmedabad, Gujarat—Academic Plus helps students navigate medical, nursing, pharmacy, paramedical, and university admissions with integrity.
          </p>
        </div>
      </section>

      {/* Director Profile Section */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F8F9FC]">
                <div className="flex justify-center bg-white px-6 pt-8">
                  <img
                    src={director.photo_url || '/assets/brand/director.png'}
                    alt={director.name}
                    referrerPolicy="no-referrer"
                    className="h-88 w-auto max-w-full object-contain sm:h-[420px]"
                  />
                </div>
                <div className="bg-[#101D36] px-6 py-5 text-white">
                  <p className="font-display text-xl font-extrabold text-[#F5B400]">
                    {director.name}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-200">
                    {director.designation}, {director.organization}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-sm font-bold text-[#101D36]">Director’s Introduction</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[#101D36]">
                {director.name}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-700">{director.full_bio}</p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {director.counselling_approach}
              </p>

              {director.quote && (
                <blockquote className="mt-6 rounded-xl border border-slate-200 bg-[#F8F9FC] p-6 text-base font-medium text-[#101D36] italic">
                  “{director.quote}”
                </blockquote>
              )}

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F5B400] px-5 py-3 text-sm font-extrabold text-[#101D36] hover:bg-[#FFC526]"
                >
                  Explore Courses
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#101D36] px-5 py-3 text-sm font-bold text-[#101D36] hover:bg-[#101D36] hover:text-white"
                >
                  Contact Our Team
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="border-t border-slate-200 bg-[#F8F9FC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#101D36] text-[#F5B400]">
                <Eye className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-extrabold text-[#101D36]">
                Our Vision
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">{director.vision}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F5B400] text-[#101D36]">
                <Target className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-extrabold text-[#101D36]">
                Our Mission
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">{director.mission}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Counselling Approach */}
      <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-sm font-bold text-[#101D36]">
              <Compass className="h-4 w-4 text-[#F5B400]" />
              How We Guide Students
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#101D36]">
              Our Structured Counselling Approach
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {approachSteps.map((step) => (
              <div
                key={step.num}
                className="rounded-xl border border-slate-200 bg-[#F8F9FC] p-6"
              >
                <p className="font-display text-lg font-extrabold text-[#101D36] tabular-nums">
                  {step.num}
                </p>
                <h3 className="mt-2 font-display text-lg font-bold text-[#101D36]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Students Choose Academic Plus */}
      <section className="bg-[#101D36] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold text-[#F5B400]">Student-First Commitment</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-white">
              Why Students & Parents Choose Academic Plus
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {settings.why_choose.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-white/12 bg-[#18294A] p-6"
              >
                <ShieldCheck className="h-5 w-5 text-[#F5B400]" />
                <h3 className="mt-3 font-display text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
