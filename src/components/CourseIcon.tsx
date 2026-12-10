import {
  Activity,
  Ambulance,
  Award,
  BookOpen,
  Briefcase,
  Cross,
  FlaskConical,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  Leaf,
  Microscope,
  Pill,
  Scale,
  ScanLine,
  ShieldPlus,
  Sparkles,
  Stethoscope,
  TestTube2,
  UserCheck,
} from 'lucide-react';

const ICONS: Record<string, typeof GraduationCap> = {
  Stethoscope,
  HeartPulse,
  Activity,
  Leaf,
  UserCheck,
  Sparkles,
  HeartHandshake,
  ShieldPlus,
  Cross,
  Award,
  Pill,
  FlaskConical,
  Microscope,
  TestTube2,
  ScanLine,
  Ambulance,
  Scale,
  Briefcase,
  BookOpen,
  GraduationCap,
};

export function CourseIcon({ name, className = 'w-5 h-5' }: { name: string; className?: string }) {
  const Icon = ICONS[name] || GraduationCap;
  return <Icon className={className} aria-hidden="true" />;
}
