import { fallbackProfile, fallbackProjects, fallbackSections } from "@/lib/fallback-data";
import { createClient, hasSupabaseEnv } from "@/lib/supabase/server";
import type { Profile, Project, Section } from "@/lib/types";
import { PortfolioExperience } from "@/components/PortfolioExperience";

export const dynamic = "force-dynamic";

async function getData(): Promise<{ profile: Profile; projects: Project[]; sections: Section[] }> {
  if (!hasSupabaseEnv()) return { profile: fallbackProfile, projects: fallbackProjects, sections: fallbackSections };
  const supabase = await createClient();
  const [profileResult, sectionsResult, projectsResult] = await Promise.all([
    supabase.from("profile").select("*").eq("id", 1).single(),
    supabase.from("sections").select("*").eq("visible", true).order("position"),
    supabase.from("projects").select("*").eq("visible", true).order("position")
  ]);
  return {
    profile: (profileResult.data as Profile | null) ?? fallbackProfile,
    sections: (sectionsResult.data as Section[] | null) ?? fallbackSections,
    projects: (projectsResult.data as Project[] | null) ?? fallbackProjects
  };
}

export default async function Home() {
  const data = await getData();
  return <PortfolioExperience {...data} />;
}
