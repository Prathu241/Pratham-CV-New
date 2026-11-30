import { createClient } from "@/lib/supabase/server";
import type { CapabilityContent, ContentItem, Section } from "@/lib/types";
import { addSection, addSectionItem, deleteSection, deleteSectionItem, moveSection, removeSectionItemImage, toggleSectionVisible, updateCapabilitySection, updateSection, updateSectionItem, updateSectionPresentation, uploadSectionItemImage } from "../actions";

const contentValue = (s: Section) => s.layout === "text" ? s.content.body ?? "" : s.layout === "tags" ? (s.content.tags ?? []).join(", ") : JSON.stringify(s.content.items ?? [], null, 2);
const slugFor = (item: ContentItem) => item.slug || item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const capabilityDefaults = (section: Section): CapabilityContent => {
  if (section.content.capability?.groups?.length === 3) return section.content.capability;
  const tags = section.content.tags ?? [];
  const intelligence = new Set(["Python", "OpenCV", "Machine Learning", "Natural Language Processing", "Generative AI"]);
  const product = new Set(["Product Strategy", "Product Analytics", "Git", "Vercel", "VS Code"]);
  return { label: "Capability map", title: "Different tools. One operating system.", groups: [
    { code: "01", title: "Build systems", note: "Languages, interfaces and infrastructure", items: tags.filter(tag => !intelligence.has(tag) && !product.has(tag)) },
    { code: "02", title: "Train intelligence", note: "Models, vision and language", items: tags.filter(tag => intelligence.has(tag)) },
    { code: "03", title: "Shape products", note: "Strategy, analytics and shipping", items: tags.filter(tag => product.has(tag)) }
  ] };
};

function CapabilityEditor({ section }: { section: Section }) {
  const capability = capabilityDefaults(section);
  return <section className="admin-item-editor capability-editor">
    <div className="admin-item-title"><span>05</span><div><small>Public capability map</small><h3>Edit all capability groups</h3></div></div>
    <form action={updateCapabilitySection.bind(null, section.id)} className="admin-form compact">
      <label>Small section label<input name="capability_label" defaultValue={capability.label} required/></label>
      <label>Large section heading<input name="capability_title" defaultValue={capability.title} required/></label>
      {capability.groups.map((group, index) => <fieldset className="capability-admin-group full" key={`${group.code}-${index}`}><legend>Group {index + 1}</legend><div className="admin-form"><label>Code<input name={`group_${index}_code`} defaultValue={group.code} required/></label><label>Group title<input name={`group_${index}_title`} defaultValue={group.title} required/></label><label className="full">Group note<input name={`group_${index}_note`} defaultValue={group.note}/></label><label className="full">Skills, comma-separated<textarea name={`group_${index}_items`} rows={3} defaultValue={group.items.join(", ")}/></label></div></fieldset>)}
      <button className="full">Save capability map</button>
    </form>
  </section>;
}

function MediaEditor({ section, item, index }: { section: Section; item: ContentItem; index: number }) {
  const experience = section.title.toLowerCase() === "experience";
  const education = section.title.toLowerCase() === "education";
  const mediaEnabled = experience || education;
  return <section className="admin-item-editor">
    <div className="admin-item-title"><span>{String(index + 1).padStart(2, "0")}</span><div><small>{experience ? "Experience story" : education ? "Education record" : "Recognition record"}</small><h3>{item.title}</h3></div><form action={deleteSectionItem.bind(null, section.id, index)}><button className="danger">Delete entry</button></form></div>
    <form action={updateSectionItem.bind(null, section.id, index)} className="admin-form compact">
      <label>Title<input name="title" defaultValue={item.title} required/></label>
      <label>Date / result<input name="tag" defaultValue={item.tag ?? ""}/></label>
      <label className="full">Short summary<textarea name="body" rows={3} defaultValue={item.body}/></label>
      {experience && <><label>Story URL slug<input name="slug" defaultValue={slugFor(item)}/></label><div/><label className="full">Detailed experience story<textarea name="detail" rows={8} defaultValue={item.detail ?? ""} placeholder="Write the full context, your responsibility, decisions, collaboration, outcome and what you learned. Separate paragraphs with a blank line."/></label></>}
      {!experience && <input type="hidden" name="slug" value={slugFor(item)}/>}<button className="full">Save entry</button>
    </form>
    {mediaEnabled && <><div className="admin-media-grid">{(item.images ?? []).map((image, imageIndex) => <figure key={image}><img src={image} alt=""/><figcaption>Photo {imageIndex + 1}<form action={removeSectionItemImage.bind(null, section.id, index, image)}><button className="danger">Remove</button></form></figcaption></figure>)}</div>
    <form action={uploadSectionItemImage.bind(null, section.id, index)} className="upload-form admin-item-upload"><div><b>Add photograph</b><p>{experience ? "Multiple work photos will appear in the detailed story gallery." : "The first photo becomes the image inside this education holder."}</p></div><input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" required/><button>Upload photo</button></form></>}
  </section>;
}

export default async function SectionsAdmin() {
  const s = await createClient(); const { data } = await s.from("sections").select("*").order("position"); const sections = data as Section[];
  return <main className="admin-page"><div className="admin-heading"><div><p className="admin-kicker">02 / Structure</p><h1>Sections</h1></div><p>Edit general section data, detailed experience stories, education photographs and work galleries.</p></div>
    <form action={addSection} className="admin-card admin-form compact"><label>Title<input name="title" required/></label><label>Layout<select name="layout"><option value="text">Text</option><option value="tags">Tags</option><option value="cards">Cards</option><option value="two-col">Two columns</option><option value="stack">Stack</option></select></label><label className="full">Initial content<textarea name="content" placeholder="Text, comma-separated tags, or JSON items"/></label><button className="full">Add section</button></form>
    <div className="admin-list">{sections.map(section => <article className="admin-card" key={section.id}><div className="row-head"><div><small>Position {section.position} · {section.visible ? "Visible" : "Hidden"}</small><h2>{section.title}</h2></div><div className="row-actions"><form action={moveSection.bind(null, section.id, -1)}><button>↑</button></form><form action={moveSection.bind(null, section.id, 1)}><button>↓</button></form><form action={toggleSectionVisible.bind(null, section.id, section.visible)}><button>{section.visible ? "Hide" : "Show"}</button></form><form action={deleteSection.bind(null, section.id)}><button className="danger">Delete</button></form></div></div>
      <form action={updateSectionPresentation.bind(null, section.id)} className="admin-form compact"><label>Small public label<input name="label" defaultValue={section.content.label ?? section.title}/></label><label>Large public heading<input name="heading" defaultValue={section.content.heading ?? ""} placeholder="Leave blank to use the current design default"/></label><button className="full">Save public heading</button></form>
      <details><summary>Advanced section settings</summary><form action={updateSection.bind(null, section.id)} className="admin-form compact"><label>Internal title<input name="title" defaultValue={section.title}/></label><label>Layout<select name="layout" defaultValue={section.layout}><option value="text">Text</option><option value="tags">Tags</option><option value="cards">Cards</option><option value="two-col">Two columns</option><option value="stack">Stack</option></select></label><label className="full">Raw content / advanced editing<textarea name="content" rows={6} defaultValue={contentValue(section)}/></label><button className="full">Save advanced settings</button></form></details>
      {["education","experience","achievements"].includes(section.title.toLowerCase()) && <div className="admin-item-list"><form action={addSectionItem.bind(null, section.id)} className="admin-item-editor admin-form compact"><h3 className="full">Add new {section.title} entry</h3><label>Title<input name="title" required/></label><label>Date / result<input name="tag"/></label><label className="full">Short summary<textarea name="body" rows={3}/></label>{section.title.toLowerCase() === "experience" && <label className="full">Detailed story<textarea name="detail" rows={5}/></label>}<button className="full">Add entry</button></form>{(section.content.items ?? []).map((item,index) => <MediaEditor key={`${item.title}-${index}`} section={section} item={item} index={index}/>)}</div>}
      {section.title.toLowerCase() === "skills" && <div className="admin-item-list"><CapabilityEditor section={section}/></div>}
    </article>)}</div>
  </main>;
}
