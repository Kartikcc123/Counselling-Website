import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from 'lucide-react';
import { usePageMeta, useSiteData } from '../context/SiteContext';

export function BranchesPage() {
  const { data } = useSiteData();
  const settings = data?.settings;
  const branches = data?.branches || [];

  usePageMeta(
    `Branches — ${settings?.site_title || 'Academic Plus'}`,
    'Visit Academic Plus counselling branches in Bhilwara and Udaipur, Rajasthan, plus our upcoming Ahmedabad, Gujarat branch.'
  );

  if (!data) return null;

  const operationalBranches = branches.filter((b) => b.status === 'operational');
  const upcomingBranches = branches.filter((b) => b.status === 'coming_soon');

  return (
    <div>
      {/* Navy Page Header */}
      <section className="bg-[#101D36] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-bold text-[#F5B400]">Regional Presence</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl text-balance">
            Our Counselling Branches
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Meet our counsellors in person at our operational offices in Bhilwara and Udaipur, Rajasthan, as we prepare to launch our upcoming branch in Ahmedabad, Gujarat.
          </p>
        </div>
      </section>

      {/* Operational Branches */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="font-display text-2xl font-extrabold text-[#101D36] sm:text-3xl">
              Operational Branches
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Walk-in and appointment-based medical and higher education counselling centres.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {operationalBranches.map((branch) => (
              <article
                key={branch.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <div>
                  {branch.image_url ? (
                    <div className="aspect-[16/8] w-full overflow-hidden bg-[#101D36]">
                      <img
                        src={branch.image_url}
                        alt={branch.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-[#101D36] px-6 py-4 text-white">
                      <div className="flex items-center gap-2.5">
                        <Building2 className="h-5 w-5 text-[#F5B400]" />
                        <span className="font-display text-sm font-bold">
                          {branch.is_main ? 'Head Office · Main Branch' : 'Regional Branch'}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#F5B400]">Operational</span>
                    </div>
                  )}

                  <div className="p-6 sm:p-8">
                    <div className="flex items-center justify-between gap-3 text-xs font-bold">
                      <span className="text-emerald-700">Operational Centre</span>
                      <span className="text-slate-500">{branch.city}</span>
                    </div>

                    <h3 className="mt-2 font-display text-2xl font-extrabold text-[#101D36]">
                      {branch.name}
                    </h3>

                    {branch.description && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {branch.description}
                      </p>
                    )}

                    <dl className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
                      <div className="flex items-start gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#101D36]" />
                        <div>
                          <dt className="sr-only">Address</dt>
                          <dd className="text-slate-700">{branch.address}</dd>
                        </div>
                      </div>

                      {branch.phone && (
                        <div className="flex items-center gap-3">
                          <Phone className="h-4 w-4 shrink-0 text-[#101D36]" />
                          <dd>
                            <a
                              href={`tel:${branch.phone.replace(/[^\d+]/g, '')}`}
                              className="font-bold text-[#101D36] tabular-nums hover:text-[#d99f00]"
                            >
                              +91 {branch.phone}
                            </a>
                          </dd>
                        </div>
                      )}

                      {branch.email && (
                        <div className="flex items-center gap-3">
                          <Mail className="h-4 w-4 shrink-0 text-[#101D36]" />
                          <dd>
                            <a
                              href={`mailto:${branch.email}`}
                              className="text-slate-700 hover:text-[#101D36]"
                            >
                              {branch.email}
                            </a>
                          </dd>
                        </div>
                      )}

                      {branch.timings && (
                        <div className="flex items-center gap-3">
                          <Clock className="h-4 w-4 shrink-0 text-[#101D36]" />
                          <dd className="text-slate-600">{branch.timings}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 bg-[#F8F9FC] px-6 py-4 sm:px-8">
                  <Link
                    to={`/contact?branch=${encodeURIComponent(branch.name)}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#F5B400] px-4 py-2.5 text-xs font-extrabold text-[#101D36] hover:bg-[#FFC526]"
                  >
                    Book Counselling
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {branch.maps_url && (
                    <a
                      href={branch.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#101D36] hover:border-[#101D36]"
                    >
                      Open in Google Maps
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming / Coming Soon Branches (Ahmedabad) */}
      {upcomingBranches.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h2 className="font-display text-2xl font-extrabold text-[#101D36] sm:text-3xl">
                Upcoming Expansion
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Bringing Academic Plus counselling closer to students across Gujarat.
              </p>
            </div>

            <div className="space-y-6">
              {upcomingBranches.map((branch) => (
                <article
                  key={branch.id}
                  className="overflow-hidden rounded-2xl border border-[#F5B400]/40 bg-[#101D36] text-white"
                >
                  <div className="grid items-center gap-8 p-8 sm:p-10 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                      <div className="inline-flex items-center gap-2 bg-[#F5B400] px-3.5 py-1 text-xs font-extrabold tracking-wide text-[#101D36] uppercase">
                        <Sparkles className="h-3.5 w-3.5" />
                        Coming Soon · Gujarat
                      </div>

                      <h3 className="mt-4 font-display text-3xl font-extrabold text-white sm:text-4xl">
                        {branch.name}
                      </h3>
                      <p className="mt-1 text-base font-semibold text-[#F5B400]">{branch.city}</p>
                      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
                        {branch.description}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-slate-300">
                        <span className="inline-flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-[#F5B400]" />
                          {branch.address}
                        </span>
                        {branch.phone && (
                          <a
                            href={`tel:${branch.phone.replace(/[^\d+]/g, '')}`}
                            className="inline-flex items-center gap-2 font-bold text-white tabular-nums hover:text-[#F5B400]"
                          >
                            <Phone className="h-4 w-4 text-[#F5B400]" />
                            Pre-Launch Desk: +91 {branch.phone}
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
                      <Link
                        to={`/contact?branch=${encodeURIComponent(branch.name)}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F5B400] px-6 py-3.5 text-sm font-extrabold text-[#101D36] hover:bg-[#FFC526] lg:w-auto"
                      >
                        Register Ahmedabad Enquiry
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      {branch.maps_url && (
                        <a
                          href={branch.maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/25 px-5 py-2.5 text-xs font-bold text-white hover:border-[#F5B400] hover:text-[#F5B400] lg:w-auto"
                        >
                          View City on Google Maps
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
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
