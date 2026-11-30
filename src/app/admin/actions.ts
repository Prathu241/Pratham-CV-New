"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { validateCapability, validateContact, validateImage, validateProfile, validateProject, validateSection } from "@/lib/validate";
import type { ContentItem, SectionContent } from "@/lib/types";

async function requireUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  return supabase;
}
const refresh = (path: string) => { revalidatePath("/"); revalidatePath(path); };
const fail = (error: { message?: string } | null) => { if (error) throw new Error(error.message || "Database operation failed."); };

export async function signOutAction() { const s = await requireUser(); await s.auth.signOut(); redirect("/admin/login"); }
export async function updateProfile(data: FormData) { const s = await requireUser(); fail((await s.from("profile").update(validateProfile(data)).eq("id", 1)).error); refresh("/admin"); }
export async function updateContact(data: FormData) { const s = await requireUser(); fail((await s.from("profile").update(validateContact(data)).eq("id", 1)).error); refresh("/admin/contact"); }
export async function addSection(data: FormData) { const s = await requireUser(); const value = validateSection(data); const { count } = await s.from("sections").select("*", { count: "exact", head: true }); fail((await s.from("sections").insert({ ...value, position: count ?? 0 })).error); refresh("/admin/sections"); }
export async function updateSection(id: string, data: FormData) {
  const s = await requireUser();
  const { data: current, error } = await s.from("sections").select("content").eq("id", id).single(); fail(error);
  const next = validateSection(data);
  fail((await s.from("sections").update({ ...next, content: { ...((current?.content ?? {}) as SectionContent), ...next.content } }).eq("id", id)).error);
  refresh("/admin/sections");
}
export async function updateCapabilitySection(id: string, data: FormData) {
  const s = await requireUser();
  const { data: current, error } = await s.from("sections").select("content").eq("id", id).single(); fail(error);
  const content = (current?.content ?? {}) as SectionContent;
  const capability = validateCapability(data);
  const tags = capability.groups.flatMap(group => group.items);
  fail((await s.from("sections").update({ content: { ...content, tags, capability } }).eq("id", id)).error);
  refresh("/admin/sections");
}
export async function updateSectionPresentation(id: string, data: FormData) {
  const s = await requireUser();
  const { data: current, error } = await s.from("sections").select("content").eq("id", id).single(); fail(error);
  const content = (current?.content ?? {}) as SectionContent;
  const label = String(data.get("label") ?? "").trim().slice(0, 60);
  const heading = String(data.get("heading") ?? "").trim().slice(0, 160);
  fail((await s.from("sections").update({ content: { ...content, label, heading } }).eq("id", id)).error);
  refresh("/admin/sections");
}
export async function toggleSectionVisible(id: string, visible: boolean) { const s = await requireUser(); fail((await s.from("sections").update({ visible: !visible }).eq("id", id)).error); refresh("/admin/sections"); }
export async function deleteSection(id: string) { const s = await requireUser(); fail((await s.from("sections").delete().eq("id", id)).error); refresh("/admin/sections"); }
export async function moveSection(id: string, direction: -1 | 1) { await move("sections", id, direction, "/admin/sections"); }
export async function addProject(data: FormData) { const s = await requireUser(); const { count } = await s.from("projects").select("*", { count: "exact", head: true }); fail((await s.from("projects").insert({ ...validateProject(data), position: count ?? 0 })).error); refresh("/admin/projects"); }
export async function updateProject(id: string, data: FormData) { const s = await requireUser(); fail((await s.from("projects").update(validateProject(data)).eq("id", id)).error); refresh("/admin/projects"); }
export async function toggleProjectVisible(id: string, visible: boolean) { const s = await requireUser(); fail((await s.from("projects").update({ visible: !visible }).eq("id", id)).error); refresh("/admin/projects"); }
export async function deleteProject(id: string) { const s = await requireUser(); fail((await s.from("projects").delete().eq("id", id)).error); refresh("/admin/projects"); }
export async function moveProject(id: string, direction: -1 | 1) { await move("projects", id, direction, "/admin/projects"); }

async function move(table: "sections" | "projects", id: string, direction: -1 | 1, path: string) {
  const s = await requireUser(); const { data: row, error } = await s.from(table).select("id,position").eq("id", id).single(); fail(error); if (!row) return;
  const query = direction < 0 ? s.from(table).select("id,position").lt("position", row.position).order("position", { ascending: false }).limit(1) : s.from(table).select("id,position").gt("position", row.position).order("position").limit(1);
  const { data: neighbours, error: neighbourError } = await query; fail(neighbourError); const neighbour = neighbours?.[0]; if (!neighbour) return;
  fail((await s.from(table).update({ position: neighbour.position }).eq("id", row.id)).error); fail((await s.from(table).update({ position: row.position }).eq("id", neighbour.id)).error); refresh(path);
}

async function upload(file: File, path: string) {
  validateImage(file); const s = await requireUser(); const ext = file.name.split(".").pop()?.toLowerCase() || "webp"; const objectPath = `${path}-${Date.now()}.${ext}`;
  fail((await s.storage.from("media").upload(objectPath, file, { contentType: file.type, upsert: false })).error); return { s, url: s.storage.from("media").getPublicUrl(objectPath).data.publicUrl };
}
const mediaObjectPath = (url: string | null | undefined) => {
  if (!url) return null;
  const marker = "/storage/v1/object/public/media/";
  const markerIndex = url.indexOf(marker);
  if (markerIndex < 0) return null;
  const path = decodeURIComponent(url.slice(markerIndex + marker.length));
  return path && !path.includes("..") ? path : null;
};
async function removeStoredMedia(url: string | null | undefined) {
  const objectPath = mediaObjectPath(url);
  if (!objectPath) return;
  const s = await requireUser();
  fail((await s.storage.from("media").remove([objectPath])).error);
}
export async function uploadProfilePic(data: FormData) { const file = data.get("image"); if (!(file instanceof File)) throw new Error("Choose an image."); const { s, url } = await upload(file, "profile/avatar"); fail((await s.from("profile").update({ profile_pic_url: url }).eq("id", 1)).error); refresh("/admin"); }
export async function removeProfilePic() {
  const s = await requireUser();
  const { data, error } = await s.from("profile").select("profile_pic_url").eq("id", 1).single(); fail(error);
  await removeStoredMedia(data?.profile_pic_url);
  fail((await s.from("profile").update({ profile_pic_url: null }).eq("id", 1)).error);
  refresh("/admin");
}
export async function uploadProjectImage(id: string, data: FormData) {
  const file = data.get("image"); if (!(file instanceof File) || file.size === 0) throw new Error("Choose a valid image.");
  const { s, url } = await upload(file, `projects/${id}`);
  const { data: updated, error } = await s.from("projects").update({ image_url: url }).eq("id", id).select("image_url").single();
  fail(error); if (!updated?.image_url) throw new Error("The image uploaded, but the project record was not updated.");
  refresh("/admin/projects");
}
export async function removeProjectImage(id: string) {
  const s = await requireUser();
  const { data, error } = await s.from("projects").select("image_url").eq("id", id).single(); fail(error);
  await removeStoredMedia(data?.image_url);
  fail((await s.from("projects").update({ image_url: null }).eq("id", id)).error);
  refresh("/admin/projects");
}

async function sectionItems(sectionId: string) {
  const s = await requireUser();
  const { data, error } = await s.from("sections").select("content").eq("id", sectionId).single();
  fail(error);
  const content = (data?.content ?? {}) as SectionContent;
  return { s, content, items: [...(content.items ?? [])] };
}
export async function addSectionItem(sectionId: string, data: FormData) {
  const { s, content, items } = await sectionItems(sectionId);
  const title = String(data.get("title") ?? "").trim().slice(0, 120);
  if (!title) throw new Error("Title is required.");
  const item: ContentItem = {
    title,
    tag: String(data.get("tag") ?? "").trim().slice(0, 60),
    body: String(data.get("body") ?? "").trim().slice(0, 2000),
    detail: String(data.get("detail") ?? "").trim().slice(0, 6000),
    slug: safeSlug(String(data.get("slug") ?? ""), title),
    images: []
  };
  items.push(item);
  fail((await s.from("sections").update({ content: { ...content, items } }).eq("id", sectionId)).error);
  refresh("/admin/sections");
}
export async function deleteSectionItem(sectionId: string, index: number) {
  const { s, content, items } = await sectionItems(sectionId);
  const current = items[index]; if (!current) throw new Error("Section item not found.");
  for (const image of current.images ?? []) await removeStoredMedia(image);
  items.splice(index, 1);
  fail((await s.from("sections").update({ content: { ...content, items } }).eq("id", sectionId)).error);
  refresh("/admin/sections");
}
const safeSlug = (value: string, fallback: string) => (value || fallback).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 100);
export async function updateSectionItem(sectionId: string, index: number, data: FormData) {
  const { s, content, items } = await sectionItems(sectionId);
  const current = items[index]; if (!current) throw new Error("Section item not found.");
  const title = String(data.get("title") ?? "").trim().slice(0, 120); if (!title) throw new Error("Title is required.");
  const next: ContentItem = { ...current, title, tag: String(data.get("tag") ?? "").trim().slice(0, 60), body: String(data.get("body") ?? "").trim().slice(0, 2000), detail: String(data.get("detail") ?? "").trim().slice(0, 6000), slug: safeSlug(String(data.get("slug") ?? ""), title), images: current.images ?? [] };
  items[index] = next; fail((await s.from("sections").update({ content: { ...content, items } }).eq("id", sectionId)).error); refresh("/admin/sections"); revalidatePath(`/experience/${next.slug}`);
}
export async function uploadSectionItemImage(sectionId: string, index: number, data: FormData) {
  const file = data.get("image"); if (!(file instanceof File)) throw new Error("Choose an image.");
  const { s, url } = await upload(file, `sections/${sectionId}/${index}`);
  const { data: row, error } = await s.from("sections").select("content").eq("id", sectionId).single(); fail(error);
  const content = (row?.content ?? {}) as SectionContent, items = [...(content.items ?? [])], current = items[index]; if (!current) throw new Error("Section item not found.");
  items[index] = { ...current, images: [...(current.images ?? []), url].slice(0, 12) };
  fail((await s.from("sections").update({ content: { ...content, items } }).eq("id", sectionId)).error); refresh("/admin/sections");
}
export async function removeSectionItemImage(sectionId: string, index: number, imageUrl: string) {
  const { s, content, items } = await sectionItems(sectionId); const current = items[index]; if (!current) throw new Error("Section item not found.");
  await removeStoredMedia(imageUrl);
  items[index] = { ...current, images: (current.images ?? []).filter(url => url !== imageUrl) };
  fail((await s.from("sections").update({ content: { ...content, items } }).eq("id", sectionId)).error); refresh("/admin/sections");
}
