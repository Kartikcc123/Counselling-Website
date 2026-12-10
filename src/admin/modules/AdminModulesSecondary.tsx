import { useState } from 'react';
import { KeyRound, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type {
  BranchItem,
  CourseCategory,
  CourseItem,
  DirectorProfile,
  NavLinkItem,
  PublicSiteData,
} from '../../types/site';
import { ImageUploadField } from '../ImageUploadField';

interface ModuleProps {
  siteData: PublicSiteData;
  onChanged: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}

const ICON_OPTIONS = [
  'Stethoscope',
  'HeartPulse',
  'Activity',
  'Leaf',
  'UserCheck',
  'Sparkles',
  'HeartHandshake',
  'ShieldPlus',
  'Cross',
  'Award',
  'Pill',
  'FlaskConical',
  'Microscope',
  'TestTube2',
  'ScanLine',
  'Ambulance',
  'Scale',
  'Briefcase',
  'BookOpen',
  'GraduationCap',
];

/* =========================== F. DIRECTOR MANAGEMENT =========================== */
export function DirectorModule({ siteData, onChanged, notify }: ModuleProps) {
  const { authFetch } = useAdminAuth();
  const [form, setForm] = useState<DirectorProfile>(siteData.director);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch('/api/admin/director', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update director profile.');
      await onChanged();
      notify('Director profile updated across Home and About pages.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
      <div>
        <h2 className="font-display text-lg font-bold text-[#101D36]">Director Profile</h2>
        <p className="text-xs text-slate-500">
          Displayed on both the Homepage spotlight and About Us page. Default profile is Dr. Ajay Singh Amera.
        </p>
      </div>

      <ImageUploadField
        label="Director Photograph"
        value={form.photo_url}
        onChange={(url) => setForm({ ...form, photo_url: url })}
        helperText="Default extracted portrait: /assets/brand/director.png"
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-bold text-[#101D36]">Director Name *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#101D36]">Designation</label>
          <input
            type="text"
            value={form.designation}
            onChange={(e) => setForm({ ...form, designation: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#101D36]">Organization</label>
          <input
            type="text"
            value={form.organization}
            onChange={(e) => setForm({ ...form, organization: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-[#101D36]">Homepage Short Introduction</label>
        <textarea
          rows={3}
          value={form.short_bio}
          onChange={(e) => setForm({ ...form, short_bio: e.target.value })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-[#101D36]">About Page Full Biography</label>
        <textarea
          rows={4}
          value={form.full_bio}
          onChange={(e) => setForm({ ...form, full_bio: e.target.value })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-[#101D36]">Organization Vision</label>
          <textarea
            rows={3}
            value={form.vision}
            onChange={(e) => setForm({ ...form, vision: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#101D36]">Organization Mission</label>
          <textarea
            rows={3}
            value={form.mission}
            onChange={(e) => setForm({ ...form, mission: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-[#101D36]">Counselling Approach</label>
        <textarea
          rows={3}
          value={form.counselling_approach}
          onChange={(e) => setForm({ ...form, counselling_approach: e.target.value })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-[#101D36]">Director Quote</label>
        <input
          type="text"
          value={form.quote}
          onChange={(e) => setForm({ ...form, quote: e.target.value })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[#101D36] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#18294A]"
        >
          <Save className="h-4 w-4 text-[#F5B400]" />
          {saving ? 'Saving...' : 'Save Director Profile'}
        </button>
      </div>
    </form>
  );
}

/* =========================== G. COURSE MANAGEMENT =========================== */
export function CoursesModule({ siteData, onChanged, notify }: ModuleProps) {
  const { authFetch } = useAdminAuth();
  const [editingCourse, setEditingCourse] = useState<Partial<CourseItem> | null>(null);
  const [editingCat, setEditingCat] = useState<Partial<CourseCategory> | null>(null);
  const [filterCatId, setFilterCatId] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    setSaving(true);
    try {
      const isEdit = Boolean(editingCat.id);
      const res = await authFetch(
        isEdit ? `/api/admin/categories/${editingCat.id}` : '/api/admin/categories',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editingCat),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save category.');
      setEditingCat(null);
      await onChanged();
      notify(isEdit ? 'Category updated.' : 'Category added.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = async (id: number) => {
    const res = await authFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onChanged();
      notify('Category and its courses deleted.');
    }
  };

  const saveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    setSaving(true);
    try {
      const isEdit = Boolean(editingCourse.id);
      const res = await authFetch(
        isEdit ? `/api/admin/courses/${editingCourse.id}` : '/api/admin/courses',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editingCourse),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save course.');
      setEditingCourse(null);
      await onChanged();
      notify(isEdit ? 'Course updated.' : 'Course created.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteCourse = async (id: number) => {
    const res = await authFetch(`/api/admin/courses/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onChanged();
      notify('Course deleted.');
    }
  };

  const displayedCourses =
    filterCatId === 0
      ? siteData.courses
      : siteData.courses.filter((c) => c.category_id === filterCatId);

  return (
    <div className="space-y-6">
      {/* Category Manager */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-[#101D36]">Course Categories</h2>
          <button
            type="button"
            onClick={() => setEditingCat({ name: '', description: '' })}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-[#101D36]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Category
          </button>
        </div>

        {editingCat && (
          <form onSubmit={saveCategory} className="mt-4 grid gap-3 rounded-lg border border-slate-200 bg-[#F8F9FC] p-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Category Name"
              value={editingCat.name || ''}
              onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Short description"
              value={editingCat.description || ''}
              onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2 sm:col-span-2">
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#F5B400] px-4 py-1.5 text-xs font-extrabold text-[#101D36]"
              >
                Save Category
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {siteData.categories.map((cat) => (
            <div
              key={cat.id}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8F9FC] px-3 py-1.5 text-xs font-bold text-[#101D36]"
            >
              <span>{cat.name}</span>
              <button
                type="button"
                onClick={() => setEditingCat(cat)}
                className="text-slate-500 hover:text-[#101D36]"
                aria-label={`Edit ${cat.name}`}
              >
                <Pencil className="h-3 w-3" />
              </button>
              {siteData.categories.length > 1 && (
                <button
                  type="button"
                  onClick={() => void deleteCategory(cat.id)}
                  className="text-red-500 hover:text-red-700"
                  aria-label={`Delete ${cat.name}`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Courses CRUD */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-base font-bold text-[#101D36]">
              All Courses ({displayedCourses.length})
            </h2>
            <select
              value={filterCatId}
              onChange={(e) => setFilterCatId(Number(e.target.value))}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#101D36]"
            >
              <option value={0}>All Categories</option>
              {siteData.categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditingCourse({
                category_id: siteData.categories[0]?.id || 1,
                name: '',
                short_name: '',
                short_description: '',
                details: '',
                eligibility_note: '',
                duration: '',
                icon_name: 'GraduationCap',
                image_url: '',
                is_popular: false,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#101D36] px-4 py-2 text-xs font-bold text-white hover:bg-[#18294A]"
          >
            <Plus className="h-4 w-4 text-[#F5B400]" />
            Add Course
          </button>
        </div>

        {editingCourse && (
          <form
            onSubmit={saveCourse}
            className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-[#F8F9FC] p-5"
          >
            <h3 className="font-display text-sm font-bold text-[#101D36]">
              {editingCourse.id ? 'Edit Course' : 'Add New Course'}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#101D36]">Course Name *</label>
                <input
                  type="text"
                  required
                  value={editingCourse.name || ''}
                  onChange={(e) => setEditingCourse({ ...editingCourse, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#101D36]">Category *</label>
                <select
                  value={editingCourse.category_id || siteData.categories[0]?.id}
                  onChange={(e) =>
                    setEditingCourse({ ...editingCourse, category_id: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {siteData.categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#101D36]">Duration</label>
                <input
                  type="text"
                  value={editingCourse.duration || ''}
                  onChange={(e) => setEditingCourse({ ...editingCourse, duration: e.target.value })}
                  placeholder="e.g. 4 Years"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#101D36]">Icon</label>
                <select
                  value={editingCourse.icon_name || 'GraduationCap'}
                  onChange={(e) => setEditingCourse({ ...editingCourse, icon_name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Short Description</label>
              <textarea
                rows={2}
                value={editingCourse.short_description || ''}
                onChange={(e) =>
                  setEditingCourse({ ...editingCourse, short_description: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Full Course Details</label>
              <textarea
                rows={3}
                value={editingCourse.details || ''}
                onChange={(e) => setEditingCourse({ ...editingCourse, details: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">
                Eligibility & NEET / Regulatory Rules
              </label>
              <textarea
                rows={2}
                value={editingCourse.eligibility_note || ''}
                onChange={(e) =>
                  setEditingCourse({ ...editingCourse, eligibility_note: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <ImageUploadField
              label="Optional Course Banner Image"
              value={editingCourse.image_url || ''}
              onChange={(url) => setEditingCourse({ ...editingCourse, image_url: url })}
            />

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#101D36]">
              <input
                type="checkbox"
                checked={Boolean(editingCourse.is_popular)}
                onChange={(e) => setEditingCourse({ ...editingCourse, is_popular: e.target.checked })}
              />
              Show in Homepage Popular Courses
            </label>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5B400] px-4 py-2 text-xs font-extrabold text-[#101D36]"
              >
                <Save className="h-3.5 w-3.5" />
                Save Course
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 divide-y divide-slate-100">
          {displayedCourses.map((course) => (
            <div key={course.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-display text-sm font-bold text-[#101D36]">
                  {course.name}
                  {course.is_popular && (
                    <span className="ml-2 text-xs font-semibold text-[#b88600]">Popular</span>
                  )}
                </p>
                <p className="text-xs text-slate-500">
                  {course.category_name} · {course.duration}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditingCourse(course)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-[#101D36]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void deleteCourse(course.id)}
                  className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================== H. BRANCH MANAGEMENT =========================== */
export function BranchesModule({ siteData, onChanged, notify }: ModuleProps) {
  const { authFetch } = useAdminAuth();
  const [editing, setEditing] = useState<Partial<BranchItem> | null>(null);
  const [saving, setSaving] = useState(false);

  const saveBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const isEdit = Boolean(editing.id);
      const res = await authFetch(
        isEdit ? `/api/admin/branches/${editing.id}` : '/api/admin/branches',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editing),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save branch.');
      setEditing(null);
      await onChanged();
      notify(isEdit ? 'Branch updated.' : 'Branch added.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteBranch = async (id: number) => {
    const res = await authFetch(`/api/admin/branches/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onChanged();
      notify('Branch deleted.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#101D36]">Branch Locations</h2>
          <p className="text-xs text-slate-500">
            Update Bhilwara, Udaipur, and Ahmedabad branch addresses, numbers, status, and Google Maps links.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: '',
              city: '',
              status: 'operational',
              address: '',
              phone: siteData.settings.call_number,
              email: siteData.settings.contact_email,
              timings: 'Mon – Sat, 10:00 AM – 6:30 PM',
              maps_url: '',
              image_url: '',
              description: '',
              is_main: false,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#101D36] px-4 py-2 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4 text-[#F5B400]" />
          Add Branch
        </button>
      </div>

      {editing && (
        <form onSubmit={saveBranch} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-display text-sm font-bold text-[#101D36]">
            {editing.id ? 'Edit Branch' : 'Add Branch'}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Branch Name *</label>
              <input
                type="text"
                required
                value={editing.name || ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">City / State *</label>
              <input
                type="text"
                required
                value={editing.city || ''}
                onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Branch Status</label>
              <select
                value={editing.status || 'operational'}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value === 'coming_soon' ? 'coming_soon' : 'operational',
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="operational">Operational</option>
                <option value="coming_soon">Coming Soon</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Contact Number</label>
              <input
                type="text"
                value={editing.phone || ''}
                onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Full Address</label>
              <textarea
                rows={2}
                value={editing.address || ''}
                onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Office Timings</label>
              <input
                type="text"
                value={editing.timings || ''}
                onChange={(e) => setEditing({ ...editing, timings: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#101D36]">Google Maps Link</label>
              <input
                type="url"
                value={editing.maps_url || ''}
                onChange={(e) => setEditing({ ...editing, maps_url: e.target.value })}
                placeholder="https://maps.google.com/..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#101D36]">Branch Description</label>
            <textarea
              rows={2}
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <ImageUploadField
            label="Branch Photograph (Optional)"
            value={editing.image_url || ''}
            onChange={(url) => setEditing({ ...editing, image_url: url })}
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5B400] px-4 py-2 text-xs font-extrabold text-[#101D36]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Branch
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {siteData.branches.map((branch) => (
          <div
            key={branch.id}
            className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
          >
            <div>
              <div className="flex items-center gap-2">
                <p className="font-display text-sm font-bold text-[#101D36]">{branch.name}</p>
                <span
                  className={`text-xs font-bold ${
                    branch.status === 'operational' ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {branch.status === 'operational' ? 'Operational' : 'Coming Soon'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{branch.address}</p>
              <p className="mt-1 text-xs font-semibold text-slate-700 tabular-nums">
                {branch.phone} · {branch.city}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setEditing(branch)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-[#101D36]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => void deleteBranch(branch.id)}
                className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================== I. CONTACT MANAGEMENT =========================== */
export function ContactModule({ siteData, onChanged, notify }: ModuleProps) {
  const { authFetch } = useAdminAuth();
  const s = siteData.settings;
  const [form, setForm] = useState({
    call_number: s.call_number,
    whatsapp_number: s.whatsapp_number,
    whatsapp_default_message: s.whatsapp_default_message,
    contact_email: s.contact_email,
    social_facebook: s.social_facebook,
    social_instagram: s.social_instagram,
    social_youtube: s.social_youtube,
    social_linkedin: s.social_linkedin,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to update contact details.');
      await onChanged();
      notify('Contact numbers, WhatsApp, and social links updated.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
      <div>
        <h2 className="font-display text-lg font-bold text-[#101D36]">Contact & Social Settings</h2>
        <p className="text-xs text-slate-500">
          Updates the floating Call & WhatsApp buttons, Contact page WhatsApp redirection, and footer links.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-[#101D36]">Direct Calling Number</label>
          <input
            type="text"
            value={form.call_number}
            onChange={(e) => setForm({ ...form, call_number: e.target.value })}
            placeholder="9413669776"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#101D36]">
            WhatsApp Number (with country code, e.g. 919413669776)
          </label>
          <input
            type="text"
            value={form.whatsapp_number}
            onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold text-[#101D36]">
            Default Floating WhatsApp Message
          </label>
          <input
            type="text"
            value={form.whatsapp_default_message}
            onChange={(e) => setForm({ ...form, whatsapp_default_message: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold text-[#101D36]">Official Contact Email</label>
          <input
            type="email"
            value={form.contact_email}
            onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#101D36]">Facebook URL</label>
          <input
            type="url"
            value={form.social_facebook}
            onChange={(e) => setForm({ ...form, social_facebook: e.target.value })}
            placeholder="https://facebook.com/..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#101D36]">Instagram URL</label>
          <input
            type="url"
            value={form.social_instagram}
            onChange={(e) => setForm({ ...form, social_instagram: e.target.value })}
            placeholder="https://instagram.com/..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#101D36]">YouTube URL</label>
          <input
            type="url"
            value={form.social_youtube}
            onChange={(e) => setForm({ ...form, social_youtube: e.target.value })}
            placeholder="https://youtube.com/..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#101D36]">LinkedIn URL</label>
          <input
            type="url"
            value={form.social_linkedin}
            onChange={(e) => setForm({ ...form, social_linkedin: e.target.value })}
            placeholder="https://linkedin.com/..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[#101D36] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#18294A]"
        >
          <Save className="h-4 w-4 text-[#F5B400]" />
          Save Contact Details
        </button>
      </div>
    </form>
  );
}

/* =========================== J. GENERAL WEBSITE SETTINGS & PASSWORD =========================== */
export function SettingsModule({ siteData, onChanged, notify }: ModuleProps) {
  const { authFetch } = useAdminAuth();
  const s = siteData.settings;
  const [form, setForm] = useState({
    site_title: s.site_title,
    site_tagline: s.site_tagline,
    logo_url: s.logo_url,
    footer_about: s.footer_about,
    footer_address: s.footer_address,
    footer_copyright: s.footer_copyright,
    promo_banner_enabled: s.promo_banner_enabled,
    promo_banner_text: s.promo_banner_text,
    nav_links: s.nav_links as NavLinkItem[],
  });
  const [saving, setSaving] = useState(false);

  // Password Update state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPass, setUpdatingPass] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to save general settings.');
      await onChanged();
      notify('General website settings saved.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      notify('New password must be at least 8 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      notify('New passwords do not match.', 'error');
      return;
    }
    setUpdatingPass(true);
    try {
      const res = await authFetch('/api/admin/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Password update failed.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      notify('Administrator password updated successfully.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Password update failed.', 'error');
    } finally {
      setUpdatingPass(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSaveSettings}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
      >
        <h2 className="font-display text-lg font-bold text-[#101D36]">General Website Settings</h2>

        <ImageUploadField
          label="Website Logo"
          value={form.logo_url}
          onChange={(url) => setForm({ ...form, logo_url: url })}
          helperText="Default extracted logo: /assets/brand/logo.png"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#101D36]">Website Title</label>
            <input
              type="text"
              value={form.site_title}
              onChange={(e) => setForm({ ...form, site_title: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#101D36]">Tagline</label>
            <input
              type="text"
              value={form.site_tagline}
              onChange={(e) => setForm({ ...form, site_tagline: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Promotional Top Banner */}
        <div className="rounded-lg border border-slate-200 bg-[#F8F9FC] p-4">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#101D36]">
            <input
              type="checkbox"
              checked={form.promo_banner_enabled}
              onChange={(e) => setForm({ ...form, promo_banner_enabled: e.target.checked })}
            />
            Show Top Promotional Notice Bar
          </label>
          <input
            type="text"
            value={form.promo_banner_text}
            onChange={(e) => setForm({ ...form, promo_banner_text: e.target.value })}
            placeholder="Promotional notice text"
            className="mt-2.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>

        {/* Footer Info */}
        <div>
          <label className="mb-1 block text-xs font-bold text-[#101D36]">Footer About Summary</label>
          <textarea
            rows={3}
            value={form.footer_about}
            onChange={(e) => setForm({ ...form, footer_about: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#101D36]">Footer Head Office Address</label>
            <input
              type="text"
              value={form.footer_address}
              onChange={(e) => setForm({ ...form, footer_address: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#101D36]">Footer Copyright</label>
            <input
              type="text"
              value={form.footer_copyright}
              onChange={(e) => setForm({ ...form, footer_copyright: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Navigation Links Manager */}
        <div className="border-t border-slate-200 pt-5">
          <h3 className="font-display text-sm font-bold text-[#101D36]">Navigation Links</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {form.nav_links.map((link, idx) => (
              <div
                key={link.path}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8F9FC] p-2.5"
              >
                <input
                  type="checkbox"
                  checked={link.enabled}
                  onChange={(e) => {
                    const updated = [...form.nav_links];
                    updated[idx] = { ...updated[idx], enabled: e.target.checked };
                    setForm({ ...form, nav_links: updated });
                  }}
                />
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => {
                    const updated = [...form.nav_links];
                    updated[idx] = { ...updated[idx], label: e.target.value };
                    setForm({ ...form, nav_links: updated });
                  }}
                  className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                />
                <span className="text-[11px] text-slate-400">{link.path}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#101D36] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#18294A]"
          >
            <Save className="h-4 w-4 text-[#F5B400]" />
            Save General Settings
          </button>
        </div>
      </form>

      {/* Password Update Section */}
      <form
        onSubmit={handleChangePassword}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-[#101D36]" />
          <h2 className="font-display text-base font-bold text-[#101D36]">
            Update Administrator Password
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#101D36]">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#101D36]">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#101D36]">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={updatingPass}
            className="rounded-lg bg-[#F5B400] px-5 py-2.5 text-xs font-extrabold text-[#101D36] hover:bg-[#FFC526]"
          >
            {updatingPass ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
