export type SectionId =
  | "personal"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages"
  | "achievements"
  | "volunteer"
  | "references";

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  linkedin: string;
  github: string;
  portfolio: string;
  photo: string;
}

export interface Experience {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startYear: string;
  endYear: string;
  grade: string;
  description: string;
}

export type SkillCategory =
  | "Technical"
  | "Programming"
  | "Tools"
  | "Soft";

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string;
  url: string;
  github: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface Language {
  id: string;
  name: string;
  level: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
}

export interface Volunteer {
  id: string;
  role: string;
  organization: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Reference {
  id: string;
  name: string;
  relationship: string;
  contact: string;
}

export interface Customization {
  fontFamily: string;
  fontSize: number;
  primaryColor: string;
  headingColor: string;
  textColor: string;
  lineHeight: number;
  sectionSpacing: number;
  margins: number;
  showPhoto: boolean;
  sectionOrder: SectionId[];
}

export interface Resume {
  id: string;
  name: string;
  templateId: string;
  personal: PersonalInfo;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
  certifications: Certification[];
  languages: Language[];
  achievements: Achievement[];
  volunteer: Volunteer[];
  references: Reference[];
  customization: Customization;
  createdAt: number;
  updatedAt: number;
}

export const SECTION_META: Record<SectionId, { label: string; index: string }> = {
  personal: { label: "Personal Information", index: "01" },
  summary: { label: "Professional Summary", index: "02" },
  experience: { label: "Work Experience", index: "03" },
  education: { label: "Education", index: "04" },
  skills: { label: "Skills", index: "05" },
  projects: { label: "Projects", index: "06" },
  certifications: { label: "Certifications", index: "07" },
  languages: { label: "Languages", index: "08" },
  achievements: { label: "Achievements", index: "09" },
  volunteer: { label: "Volunteer Experience", index: "10" },
  references: { label: "References", index: "11" },
};

export const EMPTY_PERSONAL: PersonalInfo = {
  fullName: "",
  jobTitle: "",
  email: "",
  phone: "",
  city: "",
  state: "",
  country: "",
  linkedin: "",
  github: "",
  portfolio: "",
  photo: "",
};

export const DEFAULT_SECTION_ORDER: SectionId[] = [
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "languages",
  "achievements",
  "volunteer",
  "references",
];

export const DEFAULT_CUSTOMIZATION: Customization = {
  fontFamily: "'Inter Tight', system-ui, sans-serif",
  fontSize: 10.5,
  primaryColor: "#2563EB",
  headingColor: "#171717",
  textColor: "#171717",
  lineHeight: 1.5,
  sectionSpacing: 14,
  margins: 16,
  showPhoto: false,
  sectionOrder: DEFAULT_SECTION_ORDER,
};

export function uid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
