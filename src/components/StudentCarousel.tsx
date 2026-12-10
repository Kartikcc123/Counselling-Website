import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, GraduationCap } from 'lucide-react';
import type { StudentProfile } from '../types/site';

interface StudentCarouselProps {
  students: StudentProfile[];
  autoPlayMs?: number;
}

export function StudentCarousel({ students, autoPlayMs = 4500 }: StudentCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [perView, setPerView] = useState(3);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);

  useEffect(() => {
    const updatePerView = () => {
      if (window.innerWidth < 640) setPerView(1);
      else if (window.innerWidth < 1024) setPerView(2);
      else setPerView(3);
    };
    updatePerView();
    window.addEventListener('resize', updatePerView);
    return () => window.removeEventListener('resize', updatePerView);
  }, []);

  const maxIndex = Math.max(0, students.length - perView);

  useEffect(() => {
    if (activeIndex > maxIndex) {
      setActiveIndex(0);
    }
  }, [activeIndex, maxIndex]);

  useEffect(() => {
    if (paused || students.length <= perView) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [paused, students.length, perView, maxIndex, autoPlayMs]);

  if (students.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <GraduationCap className="mx-auto mb-3 h-10 w-10 text-[#101D36]/40" />
        <h3 className="text-lg font-bold text-[#101D36]">Student Showcase Coming Soon</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          Verified student profiles and photographs will appear here as soon as they are published by Academic Plus.
        </p>
      </div>
    );
  }

  const goPrev = () => {
    setActiveIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setPaused(true);
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
  };

  const handleTouchEnd = () => {
    if (Math.abs(touchDeltaX.current) > 45) {
      if (touchDeltaX.current < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
    setPaused(false);
  };

  const pageCount = maxIndex + 1;

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <p className="text-xs font-medium text-slate-500 tabular-nums">
          Showing {Math.min(activeIndex + 1, students.length)}–{Math.min(activeIndex + perView, students.length)} of{' '}
          {students.length} profiles
        </p>
        {students.length > perView && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous student"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#101D36] transition-colors hover:border-[#101D36] hover:bg-[#101D36] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B400]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next student"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#101D36] transition-colors hover:border-[#101D36] hover:bg-[#101D36] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B400]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      <div
        className="overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{
            transform: `translateX(-${(activeIndex * 100) / perView}%)`,
          }}
        >
          {students.map((student) => (
            <div
              key={student.id}
              className="shrink-0 px-2.5"
              style={{ width: `${100 / perView}%` }}
            >
              <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#101D36]">
                  {student.photo_url ? (
                    <img
                      src={student.photo_url}
                      alt={student.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#101D36] via-[#18294A] to-[#0A1324] px-6 text-center">
                      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-[#F5B400]/40 bg-[#F5B400]/10 text-[#F5B400]">
                        <GraduationCap className="h-8 w-8" />
                      </div>
                      <span className="text-xs font-semibold text-white/90">
                        {student.is_demo ? 'Sample Placeholder Photo' : student.name}
                      </span>
                      <span className="mt-1 text-[11px] text-slate-300">
                        {student.is_demo
                          ? 'Upload genuine student photo in Admin Panel'
                          : student.course_or_achievement}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#101D36] truncate">
                      {student.course_or_achievement || 'Medical Counselling'}
                    </span>
                    {student.academic_year && (
                      <span className="shrink-0 tabular-nums">{student.academic_year}</span>
                    )}
                  </div>

                  <h3 className="mt-2 text-lg font-bold text-[#101D36]">{student.name}</h3>

                  {student.college_name && (
                    <p className="mt-1 text-sm font-medium text-slate-700">{student.college_name}</p>
                  )}

                  {student.achievement_details && (
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                      {student.achievement_details}
                    </p>
                  )}

                  {student.is_demo && (
                    <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-medium text-amber-700">
                      Sample showcase profile — replace with verified student record via Admin.
                    </p>
                  )}
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>

      {pageCount > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2" role="tablist" aria-label="Carousel slides">
          {Array.from({ length: pageCount }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-2 rounded-full transition-all ${
                activeIndex === idx ? 'w-7 bg-[#F5B400]' : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
