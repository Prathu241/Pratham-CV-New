import type { CapabilityGroup, ContentItem, SectionContent, SectionLayout } from "./types";

export class ValidationError extends Error { name = "ValidationError"; }
const text = (v: FormDataEntryValue | null) => typeof v === "string" ? v.trim() : "";
const limited = (value: string, max: number, label: string, required = false) => {
  if (required && !value) throw new ValidationError(`${label} is required.`);
  if (value.length > max) throw new ValidationError(`${label} must be ${max} characters or fewer.`);
  return value;
};
export const csv = (value: string, maxItems: number, maxLength: number, label: string) => {
  const items = value.split(",").map(v => v.trim()).filter(Boolean);
  if (items.length > maxItems) throw new ValidationError(`${label} allows at most ${maxItems} items.`);
  if (items.some(v => v.length > maxLength)) throw new ValidationError(`${label} items must be ${maxLength} characters or fewer.`);
  return items;
};
export const optionalUrl = (value: string, label: string) => {
  limited(value, 500, label);
  if (value && !/^https?:\/\//i.test(value)) throw new ValidationError(`${label} must start with http:// or https://.`);
  return value || null;
};
export const optionalEmail = (value: string) => {
  limited(value, 254, "Email");
  if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new ValidationError("Enter a valid email address.");
  return value || null;
};
const color = (value: string, fallback: string) => /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
export function validateProfile(data: FormData) {
  const accent = text(data.get("accent_color"));
  const monogram = text(data.get("monogram_color"));
  const monogramAlt = text(data.get("monogram_alt_color"));
  const visualMode = text(data.get("hero_visual_mode"));
  return {
    name: limited(text(data.get("name")), 100, "Name", true),
    tagline: limited(text(data.get("tagline")), 200, "Tagline"),
    bio: limited(text(data.get("bio")), 1000, "Bio"),
    roles: csv(text(data.get("roles")), 6, 40, "Roles"),
    email: optionalEmail(text(data.get("email"))),
    linkedin_url: optionalUrl(text(data.get("linkedin_url")), "LinkedIn URL"),
    github_url: optionalUrl(text(data.get("github_url")), "GitHub URL"),
    resume_url: optionalUrl(text(data.get("resume_url")), "Resume URL"),
    accent_color: color(accent, "#c9ff3d"),
    hero_visual_mode: visualMode === "monogram" ? "monogram" : "portrait",
    monogram_color: color(monogram, "#c9ff3d"),
    monogram_alt_color: color(monogramAlt, "#6d75ff"),
    section_colors: {
      hero: color(text(data.get("color_hero")), "#ff6542"),
      lens: color(text(data.get("color_lens")), "#c9ff3d"),
      work: color(text(data.get("color_work")), "#c9ff3d"),
      experience: color(text(data.get("color_experience")), "#ff6542"),
      education: color(text(data.get("color_education")), "#c9ff3d"),
      recognition: color(text(data.get("color_recognition")), "#6d75ff"),
      capability: color(text(data.get("color_capability")), "#c9ff3d"),
      contact: color(text(data.get("color_contact")), "#c9ff3d")
    }
  };
}
export function validateContact(data: FormData) {
  return {
    email: optionalEmail(text(data.get("email"))),
    linkedin_url: optionalUrl(text(data.get("linkedin_url")), "LinkedIn URL"),
    github_url: optionalUrl(text(data.get("github_url")), "GitHub URL"),
    resume_url: optionalUrl(text(data.get("resume_url")), "Resume URL")
  };
}
export function validateCapability(data: FormData) {
  const groups: CapabilityGroup[] = [0, 1, 2].map((index) => ({
    code: limited(text(data.get(`group_${index}_code`)), 8, "Group code", true),
    title: limited(text(data.get(`group_${index}_title`)), 80, "Group title", true),
    note: limited(text(data.get(`group_${index}_note`)), 140, "Group note"),
    items: csv(text(data.get(`group_${index}_items`)), 24, 40, "Group skills")
  }));
  return {
    label: limited(text(data.get("capability_label")), 50, "Capability label", true),
    title: limited(text(data.get("capability_title")), 120, "Capability title", true),
    groups
  };
}
export function validateProject(data: FormData) {
  return {
    title: limited(text(data.get("title")), 100, "Project title", true),
    description: limited(text(data.get("description")), 500, "Description"),
    tech_stack: csv(text(data.get("tech_stack")), 12, 30, "Tech stack"),
    link_url: optionalUrl(text(data.get("link_url")), "Website URL"),
    repo_url: optionalUrl(text(data.get("repo_url")), "Repository URL"),
    problem: limited(text(data.get("problem")), 400, "Problem") || null,
    approach: limited(text(data.get("approach")), 400, "Approach") || null,
    shipped: limited(text(data.get("shipped")), 400, "Shipped") || null,
    proof: limited(text(data.get("proof")), 400, "Proof") || null
  };
}
export function validateSection(data: FormData) {
  const title = limited(text(data.get("title")), 80, "Section title", true);
  const layout = text(data.get("layout")) as SectionLayout;
  if (!["text", "tags", "two-col", "cards", "stack"].includes(layout)) throw new ValidationError("Invalid section layout.");
  let content: SectionContent;
  if (layout === "text") content = { body: limited(text(data.get("content")), 1000, "Body") };
  else if (layout === "tags") content = { tags: csv(text(data.get("content")), 40, 40, "Tags") };
  else {
    let items: ContentItem[];
    try { items = JSON.parse(text(data.get("content"))); } catch { throw new ValidationError("Cards content must be valid JSON."); }
    if (!Array.isArray(items) || items.length > 24) throw new ValidationError("Cards must be an array with at most 24 items.");
    content = { items: items.map(item => ({ title: limited(String(item.title ?? "").trim(), 120, "Item title", true), body: limited(String(item.body ?? "").trim(), 2000, "Item body"), tag: limited(String(item.tag ?? "").trim(), 60, "Item tag"), slug: limited(String(item.slug ?? "").trim(), 100, "Item slug"), detail: limited(String(item.detail ?? "").trim(), 6000, "Item detail"), images: Array.isArray(item.images) ? item.images.filter((url): url is string => typeof url === "string" && /^https?:\/\//i.test(url)).slice(0, 12) : [] })) };
  }
  return { title, layout, content };
}
export function validateImage(file: File) {
  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
  if (!allowed.includes(file.type)) throw new ValidationError("Upload a JPEG, PNG, WebP, GIF or AVIF image.");
  if (file.size > 5 * 1024 * 1024) throw new ValidationError("Images must be 5 MB or smaller.");
}
