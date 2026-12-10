import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  Inbox,
  Pencil,
  Plus,
  Save,
  Trash2,
  Users,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type {
  AdminOverviewData,
  HeroBanner,
  HomeSectionsConfig,
  PublicSiteData,
  ResultItem,
  StudentProfile,
  TeacherProfile,
  WhyChooseItem,
} from '../../types/site';
import { ImageUploadField } from '../ImageUploadField';

interface ModuleProps {
  siteData: PublicSiteData;
  onChanged: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}

/* =========================== A. WEBSITE OVERVIEW =========================== */
export function OverviewModule({
  overview,
  siteData,
  onRefreshOverview,
  notify,
}: {
  overview: AdminOverviewData | null;
  siteData: PublicSiteData;
  onRefreshOverview: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}) {
  const { authFetch } = useAdminAuth();
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const counts = overview?.counts || {
    students: siteData.students.length,
    teachers: siteData.teachers.length,
    courses: siteData.courses.length,
    results: siteData.results.length,
    branches: siteData.branches.length,
    enquiries: 0,
    newEnquiries: 0,
  };

  const statCards = [
    { label: 'Total Students', value: counts.students, Icon: GraduationCap },
    {
      label: 'Total Teachers',
      value: counts.teachers,
      sub: counts.teachers > 0 ? 'Homepage section visible' : 'Homepage section auto-hidden',
      Icon: Users,
    },
    { label: 'Total Courses', value: counts.courses, Icon: GraduationCap },
    { label: 'Published Results', value: counts.results, Icon: Award },
    { label: 'Branches', value: counts.branches, Icon: Building2 },
    {
      label: 'Enquiries',
      value: counts.enquiries,
      sub: `${counts.newEnquiries} new`,
      Icon: Inbox,
    },
  ];

  const updateEnquiryStatus = async (id: number, status: 'new' | 'contacted' | 'closed') => {
    const res = await authFetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await onRefreshOverview();
      notify('Enquiry status updated.');
    } else {
      notify('Failed to update enquiry status.', 'error');
    }
  };

  const deleteEnquiry = async (id: number) => {
    const res = await authFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setConfirmDeleteId(null);
      await onRefreshOverview();
      notify('Enquiry deleted.');
    } else {
      notify('Failed to delete enquiry.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map(({ label, value, sub, Icon }) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">{label}</span>
              <Icon className="h-4 w-4 text-[#101D36]" />
            </div>
            <p className="mt-2 font-display text-3xl font-extrabold text-[#101D36] tabular-nums">
              {value}
            </p>
            {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
          </div>
        ))}
      </div>

      {/* Branches Quick Status */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-base font-bold text-[#101D36]">Branch Status Summary</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {siteData.branches.map((b) => (
            <div key={b.id} className="rounded-lg border border-slate-200 bg-[#F8F9FC] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-sm font-bold text-[#101D36]">{b.name}</p>
                <span
                  className={`text-xs font-bold ${
                    b.status === 'operational' ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {b.status === 'operational' ? 'Operational' : 'Coming Soon'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{b.address}</p>
              {b.phone && <p className="mt-1 text-xs font-semibold tabular-nums">{b.phone}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Recent Enquiries */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-base font-bold text-[#101D36]">Recent Enquiries</h2>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {overview?.recentEnquiries.length || 0} records
          </span>
        </div>

        {!overview || overview.recentEnquiries.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No student enquiries submitted yet. Enquiries submitted on the public Contact page will appear here immediately.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-[#F8F9FC] text-xs font-bold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Mobile</th>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Branch</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overview.recentEnquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#101D36]">{enq.student_name}</p>
                      {enq.message && (
                        <p className="max-w-xs truncate text-xs text-slate-500">{enq.message}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium tabular-nums">{enq.mobile_number}</td>
                    <td className="px-4 py-3 text-xs">{enq.interested_course}</td>
                    <td className="px-4 py-3 text-xs">{enq.preferred_branch}</td>
                    <td className="px-4 py-3">
                      <select
                        value={enq.status}
                        onChange={(e) =>
                          void updateEnquiryStatus(
                            enq.id,
                            e.target.value as 'new' | 'contacted' | 'closed'
                          )
                        }
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-[#101D36]"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {confirmDeleteId === enq.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void deleteEnquiry(enq.id)}
                            className="rounded bg-red-600 px-2 py-1 text-xs font-bold text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded border border-slate-300 px-2 py-1 text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(enq.id)}
                          aria-label="Delete enquiry"
                          className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================== B. HOMEPAGE MANAGEMENT =========================== */
export function HomepageModule({ siteData, onChanged, notify }: ModuleProps) {
  const { authFetch } = useAdminAuth();
  const [sections, setSections] = useState<HomeSectionsConfig>(siteData.settings.home_sections);
  const [whyChoose, setWhyChoose] = useState<WhyChooseItem[]>(siteData.settings.why_choose);
  const [editingBanner, setEditingBanner] = useState<Partial<HeroBanner> | null>(null);
  const [saving, setSaving] = useState(false);

  const sectionLabels: { key: keyof HomeSectionsConfig; label: string }[] = [
    { key: 'hero', label: 'Hero Banner' },
    { key: 'director', label: 'Director Introduction' },
    { key: 'courses', label: 'Popular Courses' },
    { key: 'whyChoose', label: 'Why Choose Academic Plus' },
    { key: 'teachers', label: 'Teachers / Faculty (auto-hides if 0 teachers)' },
    { key: 'students', label: 'Student Success Stories Slider' },
    { key: 'results', label: 'Results & Achievements Preview' },
    { key: 'branches', label: 'Our Branches' },
    { key: 'contact', label: 'Contact & Enquiry Section' },
  ];

  const saveHomepageConfig = async () => {
    setSaving(true);
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ home_sections: sections, why_choose: whyChoose }),
      });
      if (!res.ok) throw new Error('Failed to save homepage configuration.');
      await onChanged();
      notify('Homepage sections and highlights saved.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner) return;
    setSaving(true);
    try {
      const isEdit = Boolean(editingBanner.id);
      const res = await authFetch(
        isEdit ? `/api/admin/banners/${editingBanner.id}` : '/api/admin/banners',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editingBanner),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save banner.');
      setEditingBanner(null);
      await onChanged();
      notify(isEdit ? 'Hero banner updated.' : 'Hero banner added.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteBanner = async (id: number) => {
    const res = await authFetch(`/api/admin/banners/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onChanged();
      notify('Banner removed.');
    } else {
      notify('Unable to remove banner.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Banners List & Editor */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#101D36]">Hero Banners</h2>
            <p className="text-xs text-slate-500">
              Manage headlines, Admission Open badge, CTA links, and hero photography.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditingBanner({
                badge_text: 'Admission Open 2026–27',
                headline: '',
                subheadline: '',
                description: '',
                primary_cta_label: 'Explore Courses',
                primary_cta_link: '/courses',
                secondary_cta_label: 'Contact Us',
                secondary_cta_link: '/contact',
                image_url: '/assets/brand/director.png',
                is_active: true,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#101D36] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#18294A]"
          >
            <Plus className="h-4 w-4 text-[#F5B400]" />
            Add Hero Banner
          </button>
        </div>

        {editingBanner && (
          <form
            onSubmit={saveBanner}
            className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-[#F8F9FC] p-5"
          >
            <h3 className="font-display text-sm font-bold text-[#101D36]">
              {editingBanner.id ? 'Edit Hero Banner' : 'New Hero Banner'}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#101D36]">Badge / Promo Text</label>
                <input
                  type="text"
                  value={editingBanner.badge_text || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, badge_text: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#101D36]">Headline *</label>
                <input
                  type="text"
                  required
                  value={editingBanner.headline || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, headline: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#101D36]">Subheadline</label>
                <input
                  type="text"
                  value={editingBanner.subheadline || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, subheadline: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#101D36]">Description</label>
                <textarea
                  rows={3}
                  value={editingBanner.description || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, description: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#101D36]">Primary CTA Label</label>
                <input
                  type="text"
                  value={editingBanner.primary_cta_label || ''}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, primary_cta_label: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#101D36]">Primary CTA Link</label>
                <input
                  type="text"
                  value={editingBanner.primary_cta_link || ''}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, primary_cta_link: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#101D36]">Secondary CTA Label</label>
                <input
                  type="text"
                  value={editingBanner.secondary_cta_label || ''}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, secondary_cta_label: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#101D36]">Secondary CTA Link</label>
                <input
                  type="text"
                  value={editingBanner.secondary_cta_link || ''}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, secondary_cta_link: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <ImageUploadField
              label="Hero Banner Image"
              value={editingBanner.image_url || ''}
              onChange={(url) => setEditingBanner({ ...editingBanner, image_url: url })}
            />

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#101D36]">
              <input
                type="checkbox"
                checked={editingBanner.is_active !== false}
                onChange={(e) => setEditingBanner({ ...editingBanner, is_active: e.target.checked })}
              />
              Active on Homepage
            </label>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingBanner(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5B400] px-4 py-2 text-xs font-extrabold text-[#101D36]"
              >
                <Save className="h-3.5 w-3.5" />
                Save Banner
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 space-y-3">
          {siteData.banners.map((banner) => (
            <div
              key={banner.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 p-4"
            >
              <div>
                <p className="text-xs font-bold text-[#b88600]">{banner.badge_text}</p>
                <p className="font-display text-sm font-bold text-[#101D36]">{banner.headline}</p>
                <p className="text-xs text-slate-500">
                  {banner.is_active ? 'Active' : 'Inactive'} · {banner.primary_cta_label} ({banner.primary_cta_link})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingBanner(banner)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-[#101D36] hover:bg-slate-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                {siteData.banners.length > 1 && (
                  <button
                    type="button"
                    onClick={() => void deleteBanner(banner.id)}
                    className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Homepage Section Toggles */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-base font-bold text-[#101D36]">
          Enable / Disable Homepage Sections
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sectionLabels.map(({ key, label }) => (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-[#F8F9FC] px-4 py-3 text-xs font-semibold text-[#101D36]"
            >
              <span>{label}</span>
              <input
                type="checkbox"
                checked={sections[key]}
                onChange={(e) => setSections({ ...sections, [key]: e.target.checked })}
                className="h-4 w-4 accent-[#101D36]"
              />
            </label>
          ))}
        </div>

        {/* Why Choose Academic Plus Editor */}
        <div className="mt-6 border-t border-slate-200 pt-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[#101D36]">
              Why Choose Academic Plus Highlights
            </h3>
            <button
              type="button"
              onClick={() => setWhyChoose([...whyChoose, { title: '', description: '' }])}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-[#101D36]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Highlight
            </button>
          </div>
          <div className="mt-3 space-y-3">
            {whyChoose.map((item, idx) => (
              <div key={idx} className="grid gap-3 rounded-lg border border-slate-200 bg-[#F8F9FC] p-3 sm:grid-cols-12">
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const copy = [...whyChoose];
                    copy[idx] = { ...copy[idx], title: e.target.value };
                    setWhyChoose(copy);
                  }}
                  placeholder="Highlight title"
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold sm:col-span-4"
                />
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => {
                    const copy = [...whyChoose];
                    copy[idx] = { ...copy[idx], description: e.target.value };
                    setWhyChoose(copy);
                  }}
                  placeholder="Description"
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-7"
                />
                <button
                  type="button"
                  onClick={() => setWhyChoose(whyChoose.filter((_, i) => i !== idx))}
                  className="flex items-center justify-center rounded-md border border-red-200 bg-white text-red-600 hover:bg-red-50 sm:col-span-1"
                  aria-label="Remove highlight"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={() => void saveHomepageConfig()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#101D36] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#18294A]"
          >
            <Save className="h-4 w-4 text-[#F5B400]" />
            Save Homepage Settings
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================== C. STUDENT MANAGEMENT =========================== */
export function StudentsModule({ siteData, onChanged, notify }: ModuleProps) {
  const { authFetch } = useAdminAuth();
  const [editing, setEditing] = useState<Partial<StudentProfile> | null>(null);
  const [saving, setSaving] = useState(false);

  const saveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const isEdit = Boolean(editing.id);
      const res = await authFetch(
        isEdit ? `/api/admin/students/${editing.id}` : '/api/admin/students',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editing),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save student.');
      setEditing(null);
      await onChanged();
      notify(isEdit ? 'Student profile updated.' : 'Student profile added.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteStudent = async (id: number) => {
    const res = await authFetch(`/api/admin/students/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onChanged();
      notify('Student profile deleted.');
    }
  };

  const moveStudent = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= siteData.students.length) return;
    const reordered = [...siteData.students];
    const [item] = reordered.splice(index, 1);
    reordered.splice(target, 0, item);
    const res = await authFetch('/api/admin/students/reorder', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds: reordered.map((s) => s.id) }),
    });
    if (res.ok) {
      await onChanged();
      notify('Student display order updated.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#101D36]">Student Showcase Profiles</h2>
          <p className="text-xs text-slate-500">
            Add genuine student profiles, upload photos, edit details, and reorder slider sequence.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: '',
              photo_url: '',
              course_or_achievement: '',
              college_name: '',
              achievement_details: '',
              academic_year: '2026–27',
              is_demo: false,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#101D36] px-4 py-2 text-xs font-bold text-white hover:bg-[#18294A]"
        >
          <Plus className="h-4 w-4 text-[#F5B400]" />
          Add Student
        </button>
      </div>

      {editing && (
        <form onSubmit={saveStudent} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-display text-sm font-bold text-[#101D36]">
            {editing.id ? 'Edit Student Profile' : 'Add New Student'}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Student Name *</label>
              <input
                type="text"
                required
                value={editing.name || ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Course / Achievement</label>
              <input
                type="text"
                value={editing.course_or_achievement || ''}
                onChange={(e) => setEditing({ ...editing, course_or_achievement: e.target.value })}
                placeholder="e.g. MBBS Admission"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">College Name (Optional)</label>
              <input
                type="text"
                value={editing.college_name || ''}
                onChange={(e) => setEditing({ ...editing, college_name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Academic Session / Year</label>
              <input
                type="text"
                value={editing.academic_year || ''}
                onChange={(e) => setEditing({ ...editing, academic_year: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#101D36]">Achievement Details</label>
            <textarea
              rows={3}
              value={editing.achievement_details || ''}
              onChange={(e) => setEditing({ ...editing, achievement_details: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <ImageUploadField
            label="Student Photograph"
            value={editing.photo_url || ''}
            onChange={(url) => setEditing({ ...editing, photo_url: url })}
          />

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={Boolean(editing.is_demo)}
              onChange={(e) => setEditing({ ...editing, is_demo: e.target.checked })}
            />
            Mark as sample/demo placeholder (uncheck for verified student)
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5B400] px-4 py-2 text-xs font-extrabold text-[#101D36]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Student
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {siteData.students.map((student, idx) => (
          <div
            key={student.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-[#101D36]">
                {student.photo_url ? (
                  <img
                    src={student.photo_url}
                    alt={student.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#F5B400]">
                    <GraduationCap className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div>
                <p className="font-display text-sm font-bold text-[#101D36]">
                  {student.name}
                  {student.is_demo && (
                    <span className="ml-2 text-xs font-semibold text-amber-700">(Demo)</span>
                  )}
                </p>
                <p className="text-xs text-slate-600">
                  {student.course_or_achievement}
                  {student.college_name ? ` · ${student.college_name}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => void moveStudent(idx, -1)}
                title="Move Up"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={idx === siteData.students.length - 1}
                onClick={() => void moveStudent(idx, 1)}
                title="Move Down"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setEditing(student)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-[#101D36]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => void deleteStudent(student.id)}
                className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                aria-label="Delete student"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================== D. TEACHER MANAGEMENT (DYNAMIC VISIBILITY) =========================== */
export function TeachersModule({ siteData, onChanged, notify }: ModuleProps) {
  const { authFetch } = useAdminAuth();
  const [editing, setEditing] = useState<Partial<TeacherProfile> | null>(null);
  const [saving, setSaving] = useState(false);

  const isVisible = siteData.teachers.length > 0 && siteData.settings.home_sections.teachers;

  const saveTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const isEdit = Boolean(editing.id);
      const res = await authFetch(
        isEdit ? `/api/admin/teachers/${editing.id}` : '/api/admin/teachers',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editing),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save teacher.');
      setEditing(null);
      await onChanged();
      notify(isEdit ? 'Teacher profile updated.' : 'Teacher added — Homepage section is now visible.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteTeacher = async (id: number) => {
    const res = await authFetch(`/api/admin/teachers/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onChanged();
      notify(
        siteData.teachers.length <= 1
          ? 'Last teacher removed — Homepage Teacher section is now automatically hidden.'
          : 'Teacher removed.'
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Visibility Status Indicator */}
      <div
        className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
          isVisible
            ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
            : 'border-slate-200 bg-white text-slate-700'
        }`}
      >
        {isVisible ? (
          <Eye className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
        ) : (
          <EyeOff className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
        )}
        <div>
          <p className="font-bold">
            Homepage Teacher Section Status:{' '}
            {isVisible ? `Visible (${siteData.teachers.length} faculty listed)` : 'Automatically Hidden (0 teachers)'}
          </p>
          <p className="mt-0.5 text-xs">
            When no teachers exist, the entire faculty section disappears from the homepage with zero blank space. Adding your first teacher makes it appear immediately.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-[#101D36]">Faculty & Teachers</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: '',
              photo_url: '',
              qualification: '',
              specialization: '',
              short_intro: '',
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#101D36] px-4 py-2 text-xs font-bold text-white hover:bg-[#18294A]"
        >
          <Plus className="h-4 w-4 text-[#F5B400]" />
          Add Teacher
        </button>
      </div>

      {editing && (
        <form onSubmit={saveTeacher} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-display text-sm font-bold text-[#101D36]">
            {editing.id ? 'Edit Teacher' : 'Add New Teacher'}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Teacher Name *</label>
              <input
                type="text"
                required
                value={editing.name || ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Qualification</label>
              <input
                type="text"
                value={editing.qualification || ''}
                onChange={(e) => setEditing({ ...editing, qualification: e.target.value })}
                placeholder="e.g. M.Sc., PhD / MBBS, MD"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Subject / Specialization</label>
              <input
                type="text"
                value={editing.specialization || ''}
                onChange={(e) => setEditing({ ...editing, specialization: e.target.value })}
                placeholder="e.g. Biology / NEET Medical Counselling"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#101D36]">Short Introduction</label>
            <textarea
              rows={3}
              value={editing.short_intro || ''}
              onChange={(e) => setEditing({ ...editing, short_intro: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <ImageUploadField
            label="Teacher Photograph"
            value={editing.photo_url || ''}
            onChange={(url) => setEditing({ ...editing, photo_url: url })}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5B400] px-4 py-2 text-xs font-extrabold text-[#101D36]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Teacher
            </button>
          </div>
        </form>
      )}

      {siteData.teachers.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No faculty members added yet. The homepage Teacher section remains completely hidden until you add a teacher.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {siteData.teachers.map((t) => (
            <div
              key={t.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start gap-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#101D36]">
                  {t.photo_url ? (
                    <img
                      src={t.photo_url}
                      alt={t.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#F5B400]">
                      <Users className="h-6 w-6" />
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-[#101D36]">{t.name}</p>
                  <p className="text-xs font-semibold text-slate-600">
                    {t.qualification}
                    {t.specialization ? ` · ${t.specialization}` : ''}
                  </p>
                  {t.short_intro && <p className="mt-1 text-xs text-slate-500">{t.short_intro}</p>}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditing(t)}
                  className="rounded-lg border border-slate-300 p-1.5 text-[#101D36]"
                  aria-label="Edit teacher"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void deleteTeacher(t.id)}
                  className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  aria-label="Delete teacher"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* =========================== E. RESULTS MANAGEMENT =========================== */
export function ResultsModule({ siteData, onChanged, notify }: ModuleProps) {
  const { authFetch } = useAdminAuth();
  const [editing, setEditing] = useState<Partial<ResultItem> | null>(null);
  const [saving, setSaving] = useState(false);

  const saveResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const isEdit = Boolean(editing.id);
      const res = await authFetch(
        isEdit ? `/api/admin/results/${editing.id}` : '/api/admin/results',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editing),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save result.');
      setEditing(null);
      await onChanged();
      notify(isEdit ? 'Result record updated.' : 'Verified result published.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteResult = async (id: number) => {
    const res = await authFetch(`/api/admin/results/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onChanged();
      notify('Result deleted.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#101D36]">Results & Achievements</h2>
          <p className="text-xs text-slate-500">
            Publish verified student admissions, college allotments, and achievement photos.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              student_name: '',
              photo_url: '',
              course: 'MBBS',
              college_name: '',
              academic_year: '2026–27',
              achievement_highlight: '',
              description: '',
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#101D36] px-4 py-2 text-xs font-bold text-white hover:bg-[#18294A]"
        >
          <Plus className="h-4 w-4 text-[#F5B400]" />
          Add Verified Result
        </button>
      </div>

      {editing && (
        <form onSubmit={saveResult} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-display text-sm font-bold text-[#101D36]">
            {editing.id ? 'Edit Result' : 'Add Student Achievement'}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Student Name *</label>
              <input
                type="text"
                required
                value={editing.student_name || ''}
                onChange={(e) => setEditing({ ...editing, student_name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Course</label>
              <input
                type="text"
                value={editing.course || ''}
                onChange={(e) => setEditing({ ...editing, course: e.target.value })}
                placeholder="e.g. MBBS, B.Sc Nursing"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">College / Placement Name</label>
              <input
                type="text"
                value={editing.college_name || ''}
                onChange={(e) => setEditing({ ...editing, college_name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Academic Year</label>
              <input
                type="text"
                value={editing.academic_year || ''}
                onChange={(e) => setEditing({ ...editing, academic_year: e.target.value })}
                placeholder="2026–27"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Achievement Highlight</label>
              <input
                type="text"
                value={editing.achievement_highlight || ''}
                onChange={(e) => setEditing({ ...editing, achievement_highlight: e.target.value })}
                placeholder="e.g. Admitted in Round 1 State Counselling"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#101D36]">Description</label>
            <textarea
              rows={3}
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <ImageUploadField
            label="Result / Celebration Photograph"
            value={editing.photo_url || ''}
            onChange={(url) => setEditing({ ...editing, photo_url: url })}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5B400] px-4 py-2 text-xs font-extrabold text-[#101D36]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Result
            </button>
          </div>
        </form>
      )}

      {siteData.results.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No results published yet. The public Results & Achievements page currently displays its verified empty state until real records are added.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {siteData.results.map((r) => (
            <div
              key={r.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
            >
              <div>
                <p className="text-xs font-bold text-slate-500 tabular-nums">
                  {r.course} · {r.academic_year}
                </p>
                <p className="font-display text-sm font-bold text-[#101D36]">{r.student_name}</p>
                {r.college_name && <p className="text-xs font-semibold text-slate-700">{r.college_name}</p>}
                {r.achievement_highlight && (
                  <p className="mt-1 text-xs text-slate-500">{r.achievement_highlight}</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditing(r)}
                  className="rounded-lg border border-slate-300 p-1.5 text-[#101D36]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void deleteResult(r.id)}
                  className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
