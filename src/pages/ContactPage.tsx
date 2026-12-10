import { useSearchParams } from 'react-router-dom';
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { buildWhatsAppUrl, usePageMeta, useSiteData } from '../context/SiteContext';

export function ContactPage() {
  const { data } = useSiteData();
  const [searchParams] = useSearchParams();
  const defaultCourse = searchParams.get('course') || '';
  const defaultBranch = searchParams.get('branch') || '';

  const settings = data?.settings;
  const branches = data?.branches || [];

  usePageMeta(
    `Contact Us — ${settings?.site_title || 'Academic Plus'}`,
    'Contact Academic Plus for 2026–27 medical, nursing, pharmacy, paramedical, and higher education admission counselling via WhatsApp, phone, or branch visit.'
  );

  if (!data || !settings) return null;

  const callHref = `tel:${settings.call_number.replace(/[^\d+]/g, '')}`;
  const waHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    settings.whatsapp_default_message || 'Hello Academic Plus, I need admission counselling.'
  );

  return (
    <div>
      {/* Navy Page Header */}
      <section className="bg-[#101D36] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-bold text-[#F5B400]">Direct Counselling Desk</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl text-balance">
            Contact Academic Plus
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Submit your admission enquiry to connect immediately on WhatsApp, call our counselling helpline directly, or visit our operational centres in Bhilwara and Udaipur.
          </p>
        </div>
      </section>

      {/* Contact Form & Direct Info */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            {/* Enquiry Form */}
            <div className="lg:col-span-7">
              <EnquiryForm defaultCourse={defaultCourse} defaultBranch={defaultBranch} />
            </div>

            {/* Direct Contact Cards */}
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <p className="text-xs font-bold text-slate-500">Direct Call Helpline</p>
                <a
                  href={callHref}
                  className="mt-2 flex items-center gap-3 font-display text-2xl font-extrabold text-[#101D36] tabular-nums hover:text-[#d99f00]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#101D36] text-[#F5B400]">
                    <Phone className="h-5 w-5" />
                  </span>
                  +91 {settings.call_number}
                </a>
                <p className="mt-3 text-xs text-slate-600">
                  Direct phone consultation for students and parents seeking 2026–27 admission clarity.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <p className="text-xs font-bold text-slate-500">Instant WhatsApp Desk</p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1ebe5d]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp Now
                </a>
                {settings.contact_email && (
                  <div className="mt-4 flex items-center gap-2.5 border-t border-slate-100 pt-4 text-sm text-slate-700">
                    <Mail className="h-4 w-4 text-[#101D36]" />
                    <a href={`mailto:${settings.contact_email}`} className="hover:text-[#101D36]">
                      {settings.contact_email}
                    </a>
                  </div>
                )}
              </div>

              {/* Branch Locations & Maps */}
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-[#101D36]">
                  Branch Locations & Google Maps
                </h2>
                <div className="mt-4 divide-y divide-slate-100">
                  {branches.map((branch) => (
                    <div key={branch.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-[#101D36]">
                          {branch.name}
                        </h3>
                        <span
                          className={`text-xs font-bold ${
                            branch.status === 'operational'
                              ? 'text-emerald-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {branch.status === 'operational' ? 'Operational' : 'Coming Soon'}
                        </span>
                      </div>
                      <p className="mt-1.5 flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#101D36]" />
                        <span>{branch.address}</span>
                      </p>
                      {branch.timings && (
                        <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                          <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{branch.timings}</span>
                        </p>
                      )}
                      {branch.maps_url && (
                        <a
                          href={branch.maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#101D36] hover:text-[#d99f00]"
                        >
                          Google Maps Location
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
