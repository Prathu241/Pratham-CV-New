export type SectionLayout = "text" | "tags" | "two-col" | "cards" | "stack";

export type ContentItem = { title: string; body: string; tag?: string; key?: string; slug?: string; detail?: string; images?: string[] };
export type CapabilityGroup = { code: string; title: string; note: string; items: string[] };
export type CapabilityContent = { label: string; title: string; groups: CapabilityGroup[] };
export type SectionContent = { body?: string; tags?: string[]; items?: ContentItem[]; color?: string; label?: string; heading?: string; capability?: CapabilityContent };

export type SectionColorKey = "hero" | "lens" | "work" | "experience" | "education" | "recognition" | "capability" | "contact";
export type SectionColors = Partial<Record<SectionColorKey, string>>;

export type Profile = {
  id: number;
  name: string;
  tagline: string;
  bio: string;
  roles: string[];
  profile_pic_url: string | null;
  resume_url: string | null;
  email: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  accent_color: string;
  hero_visual_mode: "portrait" | "monogram";
  monogram_color: string;
  monogram_alt_color: string;
  section_colors: SectionColors;
};

export type Section = {
  id: string;
  title: string;
  layout: SectionLayout;
  content: SectionContent;
  position: number;
  visible: boolean;
};

export type Project = {
  id: string;
  title: string;
  description: string;
  tech_stack: string[];
  image_url: string | null;
  link_url: string | null;
  repo_url: string | null;
  problem: string | null;
  approach: string | null;
  shipped: string | null;
  proof: string | null;
  position: number;
  visible: boolean;
};

export type Stat = { id: string; value: number; suffix: string; label: string; position: number; visible: boolean };
export type Faq = { id: string; question: string; answer: string; position: number; visible: boolean };
