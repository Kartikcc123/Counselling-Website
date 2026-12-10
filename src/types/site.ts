export interface NavLinkItem {
  label: string;
  path: string;
  enabled: boolean;
}

export interface HomeSectionsConfig {
  hero: boolean;
  director: boolean;
  courses: boolean;
  whyChoose: boolean;
  teachers: boolean;
  students: boolean;
  results: boolean;
  branches: boolean;
  contact: boolean;
}

export interface WhyChooseItem {
  title: string;
  description: string;
}

export interface WebsiteSettings {
  id: number;
  site_title: string;
  site_tagline: string;
  logo_url: string;
  footer_about: string;
  footer_address: string;
  footer_copyright: string;
  call_number: string;
  whatsapp_number: string;
  whatsapp_default_message: string;
  contact_email: string;
  social_facebook: string;
  social_instagram: string;
  social_youtube: string;
  social_linkedin: string;
  promo_banner_enabled: boolean;
  promo_banner_text: string;
  nav_links: NavLinkItem[];
  home_sections: HomeSectionsConfig;
  why_choose: WhyChooseItem[];
  updated_at: string;
}

export interface HeroBanner {
  id: number;
  badge_text: string;
  headline: string;
  subheadline: string;
  description: string;
  primary_cta_label: string;
  primary_cta_link: string;
  secondary_cta_label: string;
  secondary_cta_link: string;
  image_url: string;
  is_active: boolean;
  display_order: number;
}

export interface DirectorProfile {
  id: number;
  name: string;
  designation: string;
  organization: string;
  photo_url: string;
  short_bio: string;
  full_bio: string;
  vision: string;
  mission: string;
  counselling_approach: string;
  quote: string;
  updated_at: string;
}

export interface CourseCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  display_order: number;
}

export interface CourseItem {
  id: number;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  name: string;
  short_name: string;
  short_description: string;
  details: string;
  eligibility_note: string;
  duration: string;
  icon_name: string;
  image_url: string;
  is_popular: boolean;
  display_order: number;
}

export interface StudentProfile {
  id: number;
  name: string;
  photo_url: string;
  course_or_achievement: string;
  college_name: string;
  achievement_details: string;
  academic_year: string;
  is_demo: boolean;
  display_order: number;
}

export interface TeacherProfile {
  id: number;
  name: string;
  photo_url: string;
  qualification: string;
  specialization: string;
  short_intro: string;
  display_order: number;
}

export interface ResultItem {
  id: number;
  student_name: string;
  photo_url: string;
  course: string;
  college_name: string;
  academic_year: string;
  achievement_highlight: string;
  description: string;
  display_order: number;
}

export interface BranchItem {
  id: number;
  name: string;
  city: string;
  status: 'operational' | 'coming_soon';
  address: string;
  phone: string;
  email: string;
  timings: string;
  maps_url: string;
  image_url: string;
  description: string;
  is_main: boolean;
  display_order: number;
}

export interface EnquiryItem {
  id: number;
  student_name: string;
  mobile_number: string;
  interested_course: string;
  preferred_branch: string;
  message: string;
  status: 'new' | 'contacted' | 'closed';
  created_at: string;
}

export interface PublicSiteData {
  settings: WebsiteSettings;
  banners: HeroBanner[];
  director: DirectorProfile;
  categories: CourseCategory[];
  courses: CourseItem[];
  students: StudentProfile[];
  teachers: TeacherProfile[];
  results: ResultItem[];
  branches: BranchItem[];
}

export interface AdminUserInfo {
  id: number;
  email: string;
  username: string;
  full_name: string;
  isEnvAdmin?: boolean;
}

export interface AdminOverviewData {
  counts: {
    students: number;
    teachers: number;
    courses: number;
    results: number;
    branches: number;
    enquiries: number;
    newEnquiries: number;
  };
  recentEnquiries: EnquiryItem[];
}
