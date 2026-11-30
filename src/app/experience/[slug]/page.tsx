import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { fallbackProfile, fallbackSections } from "@/lib/fallback-data";
import { createClient, hasSupabaseEnv } from "@/lib/supabase/server";
import type { ContentItem, Profile, Section } from "@/lib/types";

export const dynamic = "force-dynamic";
const slugFor = (item: ContentItem) => item.slug || item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function getStory(slug: string) {
  let profile = fallbackProfile;
  let section = fallbackSections.find(item => item.title.toLowerCase() === "experience");
  if (hasSupabaseEnv()) {
    const supabase = await createClient();
    const [profileResult, sectionResult] = await Promise.all([
      supabase.from("profile").select("*").eq("id", 1).single(),
      supabase.from("sections").select("*").ilike("title", "experience").eq("visible", true).single()
    ]);
    profile = (profileResult.data as Profile | null) ?? fallbackProfile;
    section = (sectionResult.data as Section | null) ?? section;
  }
  const items = section?.content.items ?? [];
  const index = items.findIndex(item => slugFor(item) === slug);
  return index < 0 ? null : { profile, item: items[index], index, total: items.length };
}

export default async function ExperienceStory({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) notFound();
  const { profile, item, index, total } = story;
  return <main className="story-page" style={{ "--acid": profile.accent_color } as CSSProperties}>
    <header className="story-nav"><Link href="/#experience">← Back to field notes</Link><span>Pratham.SYS / Story {String(index + 1).padStart(2, "0")}</span></header>
    <article className="story-hero">
      <div className="story-index"><span>{String(index + 1).padStart(2, "0")}</span><i/><small>{String(total).padStart(2, "0")}</small></div>
      <div><p className="story-tag">{item.tag}</p><h1>{item.title}</h1><p className="story-lede">{item.body}</p></div>
    </article>
    <section className="story-copy"><p className="story-label">The work, in detail</p><div>{(item.detail || item.body).split(/\n\n+/).map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div></section>
    <section className="story-gallery"><div className="story-gallery-head"><p className="story-label">Evidence gallery</p><span>{String(item.images?.length ?? 0).padStart(2, "0")} frames</span></div>{item.images?.length ? <div className="story-images">{item.images.map((image, i) => <figure key={image}><img src={image} alt={`${item.title} documentation ${i + 1}`}/><figcaption>Frame {String(i + 1).padStart(2, "0")} / {item.title}</figcaption></figure>)}</div> : <div className="story-empty"><b>Gallery ready.</b><span>Add photographs from the admin portal.</span></div>}</section>
    <footer className="story-footer"><Link href="/#experience">Return to portfolio ↑</Link><span>{profile.name} · Bengaluru</span></footer>
  </main>;
}
