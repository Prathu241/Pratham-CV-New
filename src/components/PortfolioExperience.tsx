"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import type { Profile, Project, Section } from "@/lib/types";
import { HeroIdentity } from "./HeroIdentity";
import { ThemeToggle } from "./ThemeToggle";

const roleLenses = {
  ai: ["AI engineering", "Models connected to real problems.", "Applied computer vision and NLP work, grounded in product context and communicated clearly."],
  product: ["Product engineering", "From observed gap to working system.", "Projects start from a user or team problem, then move through product framing, practical technology and usable output."],
  lead: ["Technical leadership", "Technical work with people in the loop.", "Community leadership, multidisciplinary coordination, workshops and enterprise product communication."]
} as const;
const itemSlug = (title: string, slug?: string) => slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function PortfolioExperience({ profile, projects, sections }: { profile: Profile; projects: Project[]; sections: Section[] }) {
  const [menu, setMenu] = useState(false), [lens, setLens] = useState<keyof typeof roleLenses>("ai"), [project, setProject] = useState(0), [clock, setClock] = useState("--:--:--"), [scrollProgress, setScrollProgress] = useState(0);
  const experienceSection = sections.find(s => s.title.toLowerCase() === "experience");
  const achievementSection = sections.find(s => s.title.toLowerCase() === "achievements");
  const educationSection = sections.find(s => s.title.toLowerCase() === "education");
  const experience = experienceSection?.content.items ?? [];
  const achievements = achievementSection?.content.items ?? [];
  const education = educationSection?.content.items ?? [];
  const skillSection = sections.find(s => s.title.toLowerCase() === "skills");
  const skills = skillSection?.content.tags ?? [];
  const capability = skillSection?.content.capability;
  const active = projects[project] ?? projects[0];
  const lensText = roleLenses[lens];
  const skillGroups = useMemo(() => {
    if (capability?.groups?.length) return capability.groups;
    const intelligence = new Set(["Python", "OpenCV", "Machine Learning", "Natural Language Processing", "Generative AI"]);
    const product = new Set(["Product Strategy", "Product Analytics", "Git", "Vercel", "VS Code"]);
    return [
      { code: "01", title: "Build systems", note: "Languages, interfaces and infrastructure", items: skills.filter(s => !intelligence.has(s) && !product.has(s)) },
      { code: "02", title: "Train intelligence", note: "Models, vision and language", items: skills.filter(s => intelligence.has(s)) },
      { code: "03", title: "Shape products", note: "Strategy, analytics and shipping", items: skills.filter(s => product.has(s)) }
    ];
  }, [capability, skills]);
  const colors = { hero: "#ff6542", lens: "#c9ff3d", work: "#c9ff3d", experience: "#ff6542", education: "#c9ff3d", recognition: "#6d75ff", capability: "#c9ff3d", contact: "#c9ff3d", ...(profile.section_colors ?? {}) };
  const proof = useMemo(() => lens === "ai" ? [["98%", "Disease-model accuracy"], ["60K+", "Training images"], ["02", "Applied AI domains"]] : lens === "product" ? [["04", "Products built"], ["FULL", "Product stack"], ["REAL", "Observed problems"]] : [["200+", "Community members"], ["20+", "Team members"], ["02", "Enterprise cities"]], [lens]);
  useEffect(() => { const tick = () => setClock(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata" })); tick(); const id = setInterval(tick, 1000); return () => clearInterval(id); }, []);
  useEffect(() => { const update = () => { const total = document.documentElement.scrollHeight - innerHeight; setScrollProgress(total > 0 ? Math.min(1, scrollY / total) : 0); }; update(); addEventListener("scroll", update, { passive: true }); addEventListener("resize", update); return () => { removeEventListener("scroll", update); removeEventListener("resize", update); }; }, []);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu) {
        setMenu(false);
        document.getElementById("portfolio-index-toggle")?.focus();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("portfolio-index-toggle")?.focus();
        setMenu(open => !open);
      }
    };
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest("#portfolio-index, #portfolio-index-toggle")) setMenu(false);
    };
    addEventListener("keydown", key);
    if (menu) addEventListener("pointerdown", dismiss);
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("pointerdown", dismiss);
    };
  }, [menu]);
  const closeTo = (hash: string) => { setMenu(false); setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 40); };
  return <div className="portfolio-shell" style={{ "--acid": profile.accent_color, "--hero-accent": colors.hero, "--lens-accent": colors.lens, "--work-accent": colors.work, "--experience-accent": colors.experience, "--education-accent": colors.education, "--recognition-accent": colors.recognition, "--capability-accent": colors.capability, "--contact-accent": colors.contact } as CSSProperties}>
    <header className="floating-nav">
      <a className="identity" href="#top" aria-label="Back to portfolio origin"><span className="brand-mark">PS</span><span className="brand-copy"><b>{profile.name}</b><small>Product × Intelligence</small></span></a>
      <span className="nav-status"><i/><span><small>Local signal</small><b>BLR&nbsp; {clock}</b></span></span>
      <nav aria-label="Portfolio">
        <div className="nav-links"><a href="#work">Work</a><a href="#experience">Experience</a><a href="#contact">Contact</a></div>
        <ThemeToggle/>
        <button id="portfolio-index-toggle" className="index-button" aria-expanded={menu} aria-controls="portfolio-index" onClick={() => setMenu(open => !open)}>
          {menu ? "Close" : "Index"} <span aria-hidden="true">{menu ? "×" : "+"}</span>
        </button>
      </nav>
      <div className="portfolio-index" id="portfolio-index" hidden={!menu}>
        <nav aria-label="Page sections">
          {[["Overview", "#top"], ["Recruiter lens", "#lens"], ["Selected work", "#work"], ["Experience", "#experience"], ["Recognition", "#wins"], ["Contact", "#contact"]].map(([label, hash]) =>
            <a key={hash} href={hash} onClick={() => setMenu(false)}>{label}</a>
          )}
        </nav>
        <div className="index-roles">
          <small>Explore by role</small>
          {(Object.keys(roleLenses) as (keyof typeof roleLenses)[]).map(key =>
            <button key={key} onClick={() => { setLens(key); closeTo("#lens"); }}>{roleLenses[key][0]}</button>
          )}
        </div>
        {(profile.email || profile.github_url || profile.linkedin_url) && <nav className="index-contacts" aria-label="Contact links">
          {profile.email && <a href={`mailto:${profile.email}`}>Email</a>}
          {profile.github_url && <a href={profile.github_url} target="_blank" rel="noreferrer">GitHub</a>}
          {profile.linkedin_url && <a href={profile.linkedin_url} target="_blank" rel="noreferrer">LinkedIn</a>}
        </nav>}
      </div>
      <span className="nav-progress" aria-hidden="true" style={{ transform: `scaleX(${scrollProgress})` }}/>
    </header>
    <main>
      <section className="hero" id="top"><div className="eyebrow"><span>{profile.roles.join(" · ")}</span><span>Bengaluru, India / 12.97°N</span><span className="available"><i/>Open to opportunities</span></div><div className="hero-grid"><div className="hero-copy"><h1>{profile.tagline.split(" ").map((word, i) => <span key={i} className={word.toLowerCase().startsWith("real") ? "accent-word" : ""}>{word} </span>)}</h1><p>{profile.bio}</p><div className="proof-strip"><div><b>{projects.length.toString().padStart(2, "0")}</b><span>Products</span></div><div><b>200+</b><span>Community</span></div><div><b>{achievements.length.toString().padStart(2, "0")}</b><span>Major wins</span></div></div></div><HeroIdentity profile={profile}/></div></section>
      <div className="role-picker" role="group" aria-label="Explore by role">
        <p>Explore by role</p>
        <div className="role-picker-options">
          {([["ai", "AI engineering", "Models & applied AI"], ["product", "Product engineering", "Software & shipped products"], ["lead", "Technical leadership", "Teams & community"]] as const).map(([key, label, detail]) =>
            <button key={key} type="button" data-role={key} aria-pressed={lens === key} onClick={() => { setLens(key); closeTo("#lens"); }}>
              <i className="role-picker-art" aria-hidden="true"/>
              <strong>{label}</strong>
              <span>{detail}</span>
            </button>
          )}
        </div>
      </div>
      <section id="lens"><SectionHeading index="00" label="Recruiter lens" title="See the signal for your role."/><div className="lens-panel"><div className="lens-controls"><small>What are you hiring for?</small>{Object.keys(roleLenses).map(key => <button key={key} className={lens === key ? "active" : ""} onClick={() => setLens(key as keyof typeof roleLenses)}>{roleLenses[key as keyof typeof roleLenses][0]} <span>↗</span></button>)}</div><div className="lens-copy"><small>{lensText[0]}</small><h3>{lensText[1]}</h3><p>{lensText[2]}</p><div className="lens-proof">{proof.map(row => <div key={row[1]}><b>{row[0]}</b><span>{row[1]}</span></div>)}</div></div></div></section>
      <section id="work"><SectionHeading index="01" label="Selected work" title="Evidence beats adjectives."/><div className="project-tabs">{projects.slice(0, 4).map((p, i) => <button key={p.id} className={project === i ? "active" : ""} onClick={() => setProject(i)}>{String(i + 1).padStart(2, "0")} / {p.title}</button>)}</div>{active && <article className="project-stage"><div><small>{active.tech_stack.join(" · ")}</small><h3>{active.title}</h3><p>{active.description}</p><div className="teardown"><div><b>Problem</b><span>{active.problem || "Details available soon."}</span></div><div><b>Approach</b><span>{active.approach || "Details available soon."}</span></div><div><b>Shipped</b><span>{active.shipped || "Details available soon."}</span></div><div><b>Proof</b><span>{active.proof || "Details available soon."}</span></div></div><div className="project-links">{active.link_url && <a href={active.link_url} target="_blank" rel="noopener noreferrer">Visit website ↗</a>}{active.repo_url && <a href={active.repo_url} target="_blank" rel="noopener noreferrer">View repository ↗</a>}</div></div><div className={`project-viz ${active.image_url ? "project-has-image" : ""}`}><span>{active.title}</span>{active.image_url ? <img src={active.image_url} alt={`${active.title} project preview`}/> : <div className="viz-grid"/>}<strong>{String(project + 1).padStart(2, "0")}</strong></div></article>}
        <div className="project-links"><Link href="/projects">Explore more projects</Link></div>
      </section>
      <section id="experience" className="mission-section"><SectionHeading index="02" label={experienceSection?.content.label || "Field notes"} title={experienceSection?.content.heading || "Built in public. Led in practice."}/><div className="mission-map"><div className="mission-line" aria-hidden="true"/>{experience.map((item, i) => <article key={`${item.title}-${i}`} className={`mission-card mission-${i + 1}`}>{item.images?.[0] && <img className="mission-photo" src={item.images[0]} alt=""/>}<div className="mission-node"><span>{String(i + 1).padStart(2, "0")}</span></div><div className="mission-meta"><time>{item.tag}</time><span>{i === 0 ? "Active mission" : "Completed signal"}</span></div><h3>{item.title}</h3><p>{item.body}</p><Link className="mission-explore" href={`/experience/${itemSlug(item.title,item.slug)}`} aria-label={`Explore the full story of ${item.title}`}><span>Explore full story</span><b>↗</b></Link></article>)}</div></section>
      <section className="education-section"><SectionHeading index="03" label={educationSection?.content.label || "Education"} title={educationSection?.content.heading || "Foundation and trajectory."}/><div className="education-deck"><div className="education-axis" aria-hidden="true"><span>2018</span><i/><span>2028</span></div>{education.map((item, i) => <article key={`${item.title}-${i}`} className={`education-sheet sheet-${i + 1}`}>{item.images?.[0] ? <img className="education-photo" src={item.images[0]} alt={`${item.title} campus or memory`}/> : <div className="education-photo-placeholder"><span>Image slot</span><b>0{i + 1}</b></div>}<div className="sheet-number">0{i + 1}</div><small>{item.tag}</small><div><h3>{item.title}</h3><p>{item.body}</p></div><span className="sheet-mark">PS/{String(i + 1).padStart(2, "0")}</span></article>)}</div></section>
      <section id="wins" className="recognition-section"><SectionHeading index="04" label={achievementSection?.content.label || "Recognition"} title={achievementSection?.content.heading || "Signals worth keeping."}/><div className="achievement-podium">{achievements.map((item, i) => <article key={`${item.title}-${i}`} className={`achievement achievement-${i + 1}`}><div className="achievement-top"><span>{String(i + 1).padStart(2, "0")}</span><small>{item.tag}</small></div><div className="achievement-symbol">{i === 0 ? "✦" : i === 1 ? "↑" : "◐"}</div><h3>{item.title}</h3><p>{item.body}</p><div className="achievement-base">Signal locked / {String(achievements.length - i).padStart(2, "0")}</div></article>)}</div></section>
      <section className="capability-section"><SectionHeading index="05" label={capability?.label || "Capability map"} title={capability?.title || "Different tools. One operating system."}/><div className="capability-map">{skillGroups.map((group, i) => <article key={group.code} className={`capability-group capability-${i + 1}`}><header><span>{group.code}</span><div><h3>{group.title}</h3><p>{group.note}</p></div></header><div className="capability-items">{group.items.map((skill, j) => <span key={skill} style={{ "--skill-index": j } as CSSProperties}>{skill}</span>)}</div></article>)}</div></section>
      <section className="contact" id="contact"><h2>Let&apos;s build<br/><em>what matters.</em></h2><p>I use engineering, product thinking and leadership to move real work forward.</p>{profile.email && <a className="contact-cta" href={`mailto:${profile.email}`}>Start a conversation ↗</a>}<footer><span>{profile.name} · Bengaluru</span><span>{profile.github_url && <a href={profile.github_url} target="_blank" rel="noreferrer">GitHub</a>} {profile.linkedin_url && <>· <a href={profile.linkedin_url} target="_blank" rel="noreferrer">LinkedIn</a></>} {profile.resume_url && <>· <a href={profile.resume_url} target="_blank" rel="noreferrer">Résumé</a></>}</span><a href="#top">Back to origin ↑</a></footer></section>
    </main>
  </div>;
}

function SectionHeading({ index, label, title }: { index: string; label: string; title: string }) {
  return <div className="section-heading"><span>{index} / {label}</span><h2>{title}</h2></div>;
}
