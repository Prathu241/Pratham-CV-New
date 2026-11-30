"use client";

import { useState, type CSSProperties } from "react";
import type { Profile } from "@/lib/types";
import { ParticleMonogram } from "./ParticleMonogram";

export function HeroIdentity({ profile }: { profile: Profile }) {
  const hasPortrait = Boolean(profile.profile_pic_url);
  const [view, setView] = useState<"portrait" | "monogram">(
    hasPortrait && profile.hero_visual_mode !== "monogram" ? "portrait" : "monogram"
  );
  const palette = {
    "--mono-primary": profile.monogram_color || profile.accent_color,
    "--mono-secondary": profile.monogram_alt_color || "#6d75ff"
  } as CSSProperties;

  return <div className="identity-visual" style={palette}>
    {hasPortrait && <div className="visual-switch" role="group" aria-label="Choose hero visual">
      <button className={view === "portrait" ? "active" : ""} onClick={() => setView("portrait")} aria-pressed={view === "portrait"}>Portrait</button>
      <button className={view === "monogram" ? "active" : ""} onClick={() => setView("monogram")} aria-pressed={view === "monogram"}>PS signal</button>
    </div>}
    {view === "portrait" && profile.profile_pic_url
      ? <figure className="profile-portrait"><img src={profile.profile_pic_url} alt={`${profile.name} portrait`}/><figcaption><span>Pratham / Portrait 01</span><b>Available for meaningful work</b></figcaption></figure>
      : <ParticleMonogram/>}
  </div>;
}
