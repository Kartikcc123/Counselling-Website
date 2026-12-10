import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
  Youtube,
} from 'lucide-react';
import { buildWhatsAppUrl, useSiteData } from '../context/SiteContext';

function WhatsAppIcon({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.01 3.2C8.94 3.2 3.2 8.94 3.2 16.01c0 2.26.59 4.46 1.71 6.4L3.1 28.9l6.65-1.74a12.76 12.76 0 0 0 6.26 1.63h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.64-3.75-9.05A12.72 12.72 0 0 0 16.01 3.2Zm0 23.42h-.01c-1.91 0-3.79-.51-5.43-1.49l-.39-.23-3.95 1.04 1.05-3.85-.25-.4a10.57 10.57 0 0 1-1.63-5.68c0-5.86 4.77-10.63 10.63-10.63 2.84 0 5.51 1.11 7.51 3.12a10.56 10.56 0 0 1 3.11 7.52c0 5.86-4.77 10.6-10.64 10.6Zm5.83-7.96c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.78-2.21-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.15 3.09 1.3 3.3.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z" />
    </svg>
  );
}

export function PublicLayout() {
  const { data, loading, error, refresh } = useSiteData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#101D36] text-white">
        <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#F5B400] border-t-transparent" />
        <p className="mt-4 text-sm font-medium text-slate-300">Loading Academic Plus...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FC] px-6 text-center">
        <h1 className="text-2xl font-bold text-[#101D36]">Unable to Load Website Content</h1>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          {error || 'We encountered an unexpected error loading Academic Plus.'}
        </p>
        <button
          type="button"
          onClick={() => void refresh()}
          className="mt-5 rounded-lg bg-[#101D36] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#18294A]"
        >
          Try Again
        </button>
      </div>
    );
  }

  const { settings, branches } = data;
  const enabledNav = settings.nav_links.filter((l) => l.enabled);
  const callHref = `tel:${settings.call_number.replace(/[^\d+]/g, '')}`;
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    settings.whatsapp_default_message || 'Hello Academic Plus, I would like admission counselling information.'
  );

  const socials = [
    { name: 'Facebook', url: settings.social_facebook, Icon: Facebook },
    { name: 'Instagram', url: settings.social_instagram, Icon: Instagram },
    { name: 'YouTube', url: settings.social_youtube, Icon: Youtube },
    { name: 'LinkedIn', url: settings.social_linkedin, Icon: Linkedin },
  ].filter((s) => Boolean(s.url));

  const titleWords = settings.site_title.trim().split(/\s+/);
  const firstWord = titleWords[0] || 'ACADEMIC';
  const restWords = titleWords.slice(1).join(' ') || 'PLUS';

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FC] text-[#111111]">
      {/* Non-sticky optional announcement bar */}
      {settings.promo_banner_enabled && settings.promo_banner_text && (
        <div className="bg-[#F5B400] px-4 py-2 text-center text-xs font-semibold text-[#101D36] sm:text-sm">
          <div className="mx-auto max-w-7xl truncate">{settings.promo_banner_text}</div>
        </div>
      )}

      {/* Clean Single-Row 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#101D36] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:h-[72px] lg:px-8">
          {/* Zone 1: Brand Mark */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5B400]"
          >
            <img
              src={settings.logo_url || '/assets/brand/logo.png'}
              alt={settings.site_title}
              referrerPolicy="no-referrer"
              className="h-10 w-10 shrink-0 rounded-full bg-white object-contain p-0.5"
            />
            <span className="font-display text-lg font-extrabold tracking-tight sm:text-xl">
              <span className="text-[#F5B400]">{firstWord}</span>{' '}
              <span className="text-white">{restWords}</span>
            </span>
          </Link>

          {/* Zone 2: Clean Text Navigation Links */}
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary Navigation">
            {enabledNav.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#F5B400] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5 after:bg-[#F5B400]'
                      : 'text-slate-200 hover:text-[#F5B400]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-3">
            <Link
              to="/contact"
              className="hidden rounded-lg bg-[#F5B400] px-4 py-2 text-sm font-bold text-[#101D36] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FFC526] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:inline-flex"
            >
              Enquire Now
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-white hover:bg-white/10 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="border-t border-white/10 bg-[#0A1324] px-4 pt-3 pb-5 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
              {enabledNav.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                      isActive ? 'bg-[#F5B400] text-[#101D36]' : 'text-slate-200 hover:bg-white/10'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/contact"
                className="mt-2 rounded-lg bg-[#F5B400] px-4 py-2.5 text-center text-sm font-bold text-[#101D36]"
              >
                Enquire Now
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Professional Navy Footer */}
      <footer className="border-t border-white/10 bg-[#101D36] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand Column */}
            <div>
              <Link to="/" className="inline-flex items-center gap-3">
                <img
                  src={settings.logo_url || '/assets/brand/logo.png'}
                  alt={settings.site_title}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-full bg-white object-contain p-0.5"
                />
                <div>
                  <p className="font-display text-lg font-extrabold tracking-tight text-white">
                    <span className="text-[#F5B400]">{firstWord}</span> {restWords}
                  </p>
                  <p className="text-xs text-slate-300">{settings.site_tagline}</p>
                </div>
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">{settings.footer_about}</p>
              {socials.length > 0 && (
                <div className="mt-5 flex items-center gap-3">
                  {socials.map(({ name, url, Icon }) => (
                    <a
                      key={name}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={name}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-200 transition-colors hover:border-[#F5B400] hover:bg-[#F5B400] hover:text-[#101D36]"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-display text-sm font-bold text-white">Quick Links</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {enabledNav.map((item) => (
                  <li key={item.path}>
                    <Link to={item.path} className="text-slate-300 transition-colors hover:text-[#F5B400]">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Branches Overview */}
            <div>
              <h3 className="font-display text-sm font-bold text-white">Our Branches</h3>
              <ul className="mt-4 space-y-3 text-sm">
                {branches.map((branch) => (
                  <li key={branch.id}>
                    <Link to="/branches" className="group block">
                      <span className="font-semibold text-white group-hover:text-[#F5B400]">
                        {branch.name}
                      </span>
                      <span className="ml-2 text-xs text-slate-400">
                        {branch.status === 'operational' ? 'Operational' : 'Coming Soon'}
                      </span>
                      <p className="mt-0.5 text-xs text-slate-400">{branch.city}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="font-display text-sm font-bold text-white">Head Office & Contact</h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B400]" />
                  <span>{settings.footer_address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#F5B400]" />
                  <a href={callHref} className="font-semibold text-white tabular-nums hover:text-[#F5B400]">
                    +91 {settings.call_number}
                  </a>
                </li>
                {settings.contact_email && (
                  <li className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#F5B400]" />
                    <a
                      href={`mailto:${settings.contact_email}`}
                      className="text-slate-200 hover:text-[#F5B400]"
                    >
                      {settings.contact_email}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
            <p>{settings.footer_copyright}</p>
            <p>
              All admissions are subject to applicable NEET, NMC, INC, PCI, and university eligibility regulations.
            </p>
          </div>
        </div>
      </footer>

      {/* Compulsory Fixed Bottom-Right WhatsApp & Call Floating Buttons */}
      <div
        className="fixed right-4 bottom-5 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6"
        aria-label="Direct Contact Actions"
      >
        <a
          href={callHref}
          aria-label={`Call Academic Plus on ${settings.call_number}`}
          title={`Call ${settings.call_number}`}
          className="animate-call-attention group flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#F5B400] bg-[#101D36] text-[#F5B400] shadow-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B400] sm:h-13 sm:w-13"
        >
          <Phone className="h-5 w-5" />
        </a>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Academic Plus on WhatsApp"
          title="WhatsApp Academic Plus"
          className="animate-wa-pulse flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] sm:h-14 sm:w-14"
        >
          <WhatsAppIcon className="h-7 w-7" />
        </a>
      </div>
    </div>
  );
}
