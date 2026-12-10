import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Send } from 'lucide-react';
import { buildWhatsAppUrl, useSiteData } from '../context/SiteContext';

interface EnquiryFormProps {
  defaultCourse?: string;
  defaultBranch?: string;
  compact?: boolean;
}

export function EnquiryForm({
  defaultCourse = '',
  defaultBranch = '',
  compact = false,
}: EnquiryFormProps) {
  const { data } = useSiteData();
  const courses = data?.courses || [];
  const branches = data?.branches || [];
  const settings = data?.settings;

  const [studentName, setStudentName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [interestedCourse, setInterestedCourse] = useState(defaultCourse);
  const [preferredBranch, setPreferredBranch] = useState(defaultBranch);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedWaUrl, setSubmittedWaUrl] = useState<string | null>(null);

  useEffect(() => {
    if (defaultCourse) setInterestedCourse(defaultCourse);
  }, [defaultCourse]);

  useEffect(() => {
    if (defaultBranch) {
      setPreferredBranch(defaultBranch);
    } else if (!preferredBranch && branches.length > 0) {
      setPreferredBranch(branches[0].name);
    }
  }, [defaultBranch, branches, preferredBranch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedWaUrl(null);

    const trimmedName = studentName.trim();
    const digits = mobileNumber.replace(/\D/g, '');
    const selectedCourse = interestedCourse || 'General Admission Counselling';
    const selectedBranch = preferredBranch || (branches[0]?.name ?? 'Bhilwara – Main Branch');

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter the student’s full name.');
      return;
    }
    if (digits.length < 10 || digits.length > 15) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_name: trimmedName,
          mobile_number: mobileNumber.trim(),
          interested_course: selectedCourse,
          preferred_branch: selectedBranch,
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not submit enquiry.');
      }

      const targetWhatsApp = json.whatsapp_number || settings?.whatsapp_number || '919413669776';
      const formattedMessage = [
        'Hello Academic Plus,',
        'I would like to enquire about 2026–27 admissions:',
        '',
        `Student Name: ${trimmedName}`,
        `Mobile Number: ${mobileNumber.trim()}`,
        `Interested Course: ${selectedCourse}`,
        `Preferred Branch: ${selectedBranch}`,
        message.trim() ? `Message: ${message.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const waUrl = buildWhatsAppUrl(targetWhatsApp, formattedMessage);
      setSubmittedWaUrl(waUrl);

      // Programmatic safe anchor click (avoids window.open while opening WhatsApp in new tab)
      const anchor = document.createElement('a');
      anchor.href = waUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      setStudentName('');
      setMobileNumber('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-xl border border-slate-200 bg-white ${compact ? 'p-6' : 'p-6 sm:p-8'}`}
      noValidate
    >
      <div className="mb-6">
        <h3 className="font-display text-xl font-bold text-[#101D36]">
          Request Admission Counselling
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Submit your details below to connect directly with our counselling desk on WhatsApp.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {errorMsg}
        </div>
      )}

      {submittedWaUrl && (
        <div
          role="status"
          className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div className="flex-1">
              <p className="font-semibold">Enquiry recorded successfully.</p>
              <p className="mt-1 text-xs text-emerald-800">
                If WhatsApp did not open automatically, click the button below to send your pre-filled enquiry directly.
              </p>
              <a
                href={submittedWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1ebe5d]"
              >
                Continue to WhatsApp
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-name" className="mb-1.5 block text-xs font-semibold text-[#101D36]">
            Student Name <span className="text-red-600">*</span>
          </label>
          <input
            id="enq-name"
            type="text"
            required
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Enter full name"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-slate-400 focus:border-[#101D36] focus:outline-none focus:ring-2 focus:ring-[#F5B400]/40"
          />
        </div>

        <div>
          <label htmlFor="enq-mobile" className="mb-1.5 block text-xs font-semibold text-[#101D36]">
            Mobile Number <span className="text-red-600">*</span>
          </label>
          <input
            id="enq-mobile"
            type="tel"
            required
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            placeholder="10-digit mobile number"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111111] tabular-nums placeholder:text-slate-400 focus:border-[#101D36] focus:outline-none focus:ring-2 focus:ring-[#F5B400]/40"
          />
        </div>

        <div>
          <label htmlFor="enq-course" className="mb-1.5 block text-xs font-semibold text-[#101D36]">
            Interested Course <span className="text-red-600">*</span>
          </label>
          <select
            id="enq-course"
            value={interestedCourse}
            onChange={(e) => setInterestedCourse(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#101D36] focus:outline-none focus:ring-2 focus:ring-[#F5B400]/40"
          >
            <option value="">Select a course</option>
            <option value="General Admission Counselling">General Admission Counselling</option>
            {courses.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name} ({c.category_name})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="enq-branch" className="mb-1.5 block text-xs font-semibold text-[#101D36]">
            Preferred Branch <span className="text-red-600">*</span>
          </label>
          <select
            id="enq-branch"
            value={preferredBranch}
            onChange={(e) => setPreferredBranch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#101D36] focus:outline-none focus:ring-2 focus:ring-[#F5B400]/40"
          >
            {branches.map((b) => (
              <option key={b.id} value={b.name}>
                {b.name} {b.status === 'coming_soon' ? '(Coming Soon)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="enq-message" className="mb-1.5 block text-xs font-semibold text-[#101D36]">
          Message / Questions (Optional)
        </label>
        <textarea
          id="enq-message"
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share your 12th stream, NEET status, or preferred timing for counselling..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-slate-400 focus:border-[#101D36] focus:outline-none focus:ring-2 focus:ring-[#F5B400]/40"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#101D36] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#18294A] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Send className="h-4 w-4 text-[#F5B400]" />
        {submitting ? 'Submitting Enquiry...' : 'Submit & Connect on WhatsApp'}
      </button>
    </form>
  );
}
