import { fallbackProjects } from "./fallback-data";
import { createClient, hasSupabaseEnv } from "./supabase/server";
import type { Project } from "./types";

export async function getPublicProjects(): Promise<Project[]> {
  if (!hasSupabaseEnv()) return fallbackProjects;

  const supabase = await createClient();
  const { data, error } = await supabase.from("projects")
    .select("*")
    .eq("visible", true)
    .order("position")
    .order("id");

  if (error) throw new Error("Could not load portfolio projects.");
  return data;
}
