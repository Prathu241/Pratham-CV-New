import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";
import { removeProfilePic, updateProfile, uploadProfilePic } from "./actions";

export default async function ProfileAdmin() {
  const s = await createClient();
  const { data } = await s.from("profile").select("*").eq("id", 1).single();
  const p = data as Profile;
  const colors = { hero: "#ff6542", lens: "#c9ff3d", work: "#c9ff3d", experience: "#ff6542", education: "#c9ff3d", recognition: "#6d75ff", capability: "#c9ff3d", contact: "#c9ff3d", ...(p.section_colors ?? {}) };
  return <main className="admin-page">
    <div className="admin-heading"><div><p className="admin-kicker">01 / Identity</p><h1>Profile</h1></div><p>Control the public identity, portrait and interactive PS signal from one place.</p></div>
    <form action={updateProfile} className="admin-card admin-form">
      <label>Name<input name="name" defaultValue={p.name}/></label>
      <label>Tagline<textarea name="tagline" defaultValue={p.tagline}/></label>
      <label className="full">Bio<textarea name="bio" rows={5} defaultValue={p.bio}/></label>
      <label>Roles, comma-separated<input name="roles" defaultValue={p.roles.join(", ")}/></label>
      <label>Email<input name="email" type="email" defaultValue={p.email ?? ""}/></label>
      <label>LinkedIn URL<input name="linkedin_url" defaultValue={p.linkedin_url ?? ""}/></label>
      <label>GitHub URL<input name="github_url" defaultValue={p.github_url ?? ""}/></label>
      <label>Resume URL<input name="resume_url" defaultValue={p.resume_url ?? ""}/></label>
      <label>Site accent colour<div className="color-field"><input name="accent_color" type="color" defaultValue={p.accent_color}/><code>{p.accent_color}</code></div></label>
      <label>Default hero visual<select name="hero_visual_mode" defaultValue={p.hero_visual_mode || "portrait"}><option value="portrait">Profile portrait</option><option value="monogram">Interactive PS monogram</option></select></label>
      <label>Monogram primary<div className="color-field"><input name="monogram_color" type="color" defaultValue={p.monogram_color || "#c9ff3d"}/><code>{p.monogram_color || "#c9ff3d"}</code></div></label>
      <label>Monogram secondary<div className="color-field"><input name="monogram_alt_color" type="color" defaultValue={p.monogram_alt_color || "#6d75ff"}/><code>{p.monogram_alt_color || "#6d75ff"}</code></div></label>
      <fieldset className="section-color-settings full"><legend>Section accent colours</legend><p>These accents control highlights and interactive details while preserving readable light and dark themes.</p><div className="section-color-grid">
        {([['hero','Hero / identity'],['lens','Recruiter lens'],['work','Selected work'],['experience','Experience'],['education','Education'],['recognition','Recognition'],['capability','Capability map'],['contact','Contact']] as const).map(([key,label]) => <label key={key}>{label}<div className="color-field"><input name={`color_${key}`} type="color" defaultValue={colors[key]}/><code>{colors[key]}</code></div></label>)}
      </div></fieldset>
      <button className="full">Save identity settings</button>
    </form>
    <form action={uploadProfilePic} className="admin-card upload-form">
      <div className="admin-profile-preview">{p.profile_pic_url ? <img src={p.profile_pic_url} alt="Current profile"/> : <span>PS</span>}<div><h2>Profile portrait</h2><p>Shown by default when selected above. Visitors can switch back to the animated monogram.</p></div></div>
      <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" required/>
      <button>Upload / replace</button>
    </form>
    {p.profile_pic_url && <form action={removeProfilePic} className="admin-card remove-image-form">
      <div><b>Keep the portrait area blank</b><p>Removes this uploaded photo. The public hero will automatically use the interactive PS monogram instead.</p></div>
      <button className="danger">Remove profile photo</button>
    </form>}
  </main>;
}
