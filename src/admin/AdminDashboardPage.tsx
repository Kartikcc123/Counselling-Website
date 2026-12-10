import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Phone,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { usePageMeta, useSiteData } from '../context/SiteContext';
import type { AdminOverviewData } from '../types/site';
import {
  HomepageModule,
  OverviewModule,
  ResultsModule,
  StudentsModule,
  TeachersModule,
} from './modules/AdminModulesPrimary';
import {
  BranchesModule,
  ContactModule,
  CoursesModule,
  DirectorModule,
  SettingsModule,
} from './modules/AdminModulesSecondary';

type AdminTab =
  | 'overview'
  | 'homepage'
  | 'students'
  | 'teachers'
  | 'results'
  | 'director'
  | 'courses'
  | 'branches'
  | 'contact'
  | 'settings';

const NAV_ITEMS: { id: AdminTab; label: string; Icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Website Overview', Icon: LayoutDashboard },
  { id: 'homepage', label: 'Homepage', Icon: Home },
  { id: 'students', label: 'Students', Icon: GraduationCap },
  { id: 'teachers', label: 'Teachers / Faculty', Icon: Users },
  { id: 'results', label: 'Results', Icon: Award },
  { id: 'director', label: 'Director Profile', Icon: UserCheck },
  { id: 'courses', label: 'Courses', Icon: BookOpen },
  { id: 'branches', label: 'Branches', Icon: Building2 },
  { id: 'contact', label: 'Contact & Social', Icon: Phone },
  { id: 'settings', label: 'General Settings', Icon: Settings },
];

export function AdminDashboardPage() {
  const { isAuthenticated, admin, logout, authFetch } = useAdminAuth();
  const { data: siteData, refresh: refreshSiteData } = useSiteData();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  usePageMeta('Admin Dashboard — Academic Plus', 'Academic Plus CMS Administrator Dashboard');

  const notify = useCallback((text: string, type: 'success' | 'error' = 'success') => {
    setToast({ text, type });
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  const loadOverview = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await authFetch('/api/admin/overview');
      if (res.ok) {
        setOverview((await res.json()) as AdminOverviewData);
      }
    } catch {
      // ignore transient error
    }
  }, [isAuthenticated, authFetch]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleDataChanged = useCallback(async () => {
    await Promise.all([refreshSiteData(), loadOverview()]);
  }, [refreshSiteData, loadOverview]);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!siteData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9FC]">
        <p className="text-sm font-medium text-slate-600">Loading dashboard data...</p>
      </div>
    );
  }

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[#F8F9FC] text-[#111111]">
      {/* Desktop Navy Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#101D36] text-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
          <img
            src={siteData.settings.logo_url || '/assets/brand/logo.png'}
            alt="Academic Plus"
            referrerPolicy="no-referrer"
            className="h-9 w-9 rounded-full bg-white object-contain p-0.5"
          />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-extrabold">
              <span className="text-[#F5B400]">ACADEMIC</span> PLUS
            </p>
            <p className="text-[11px] text-slate-400">Admin CMS</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin Modules">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#F5B400] text-[#101D36]'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="truncate text-xs font-semibold text-white">{admin?.full_name}</p>
          <p className="truncate text-[11px] text-slate-400">{admin?.email}</p>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-xs font-bold text-slate-200 hover:border-[#F5B400] hover:text-[#F5B400]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0A1324]/70"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative flex w-64 flex-col bg-[#101D36] text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
              <span className="font-display text-sm font-extrabold">
                <span className="text-[#F5B400]">ACADEMIC</span> PLUS
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded p-1 text-slate-300 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {NAV_ITEMS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActiveTab(id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-xs font-bold ${
                    activeTab === id
                      ? 'bg-[#F5B400] text-[#101D36]'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
            <div className="border-t border-white/10 p-4">
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-xs font-bold text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#101D36] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="hidden text-slate-400 sm:inline">Admin</span>
              <span className="hidden text-slate-300 sm:inline">/</span>
              <h1 className="font-display font-bold text-[#101D36]">{currentNav.label}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-[#101D36] hover:bg-slate-50"
            >
              View Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-5xl">
            {toast && (
              <div
                role="status"
                className={`mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${
                  toast.type === 'error'
                    ? 'border-red-200 bg-red-50 text-red-700'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{toast.text}</span>
              </div>
            )}

            {activeTab === 'overview' && (
              <OverviewModule
                overview={overview}
                siteData={siteData}
                onRefreshOverview={loadOverview}
                notify={notify}
              />
            )}
            {activeTab === 'homepage' && (
              <HomepageModule siteData={siteData} onChanged={handleDataChanged} notify={notify} />
            )}
            {activeTab === 'students' && (
              <StudentsModule siteData={siteData} onChanged={handleDataChanged} notify={notify} />
            )}
            {activeTab === 'teachers' && (
              <TeachersModule siteData={siteData} onChanged={handleDataChanged} notify={notify} />
            )}
            {activeTab === 'results' && (
              <ResultsModule siteData={siteData} onChanged={handleDataChanged} notify={notify} />
            )}
            {activeTab === 'director' && (
              <DirectorModule siteData={siteData} onChanged={handleDataChanged} notify={notify} />
            )}
            {activeTab === 'courses' && (
              <CoursesModule siteData={siteData} onChanged={handleDataChanged} notify={notify} />
            )}
            {activeTab === 'branches' && (
              <BranchesModule siteData={siteData} onChanged={handleDataChanged} notify={notify} />
            )}
            {activeTab === 'contact' && (
              <ContactModule siteData={siteData} onChanged={handleDataChanged} notify={notify} />
            )}
            {activeTab === 'settings' && (
              <SettingsModule siteData={siteData} onChanged={handleDataChanged} notify={notify} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
