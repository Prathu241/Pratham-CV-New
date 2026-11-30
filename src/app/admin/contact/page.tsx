import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";
import { updateContact } from "../actions";

export default async function ContactAdmin() {
  const s = await createClient();
  const { data } = await s.from("profile").select("email,linkedin_url,github_url,resume_url").eq("id", 1).single();
  const contact = data as Pick<Profile, "email" | "linkedin_url" | "github_url" | "resume_url">;

  return <main className="admin-page">
    <div className="admin-heading"><div><p className="admin-kicker">02 / Contact</p><h1>Contact links</h1></div><p>Control the public email, social profiles and résumé from one clear place. Leave any field blank to remove that link from the portfolio.</p></div>
    <form action={updateContact} className="admin-card admin-form contact-admin-form">
      <label className="full">Public email<input name="email" type="email" defaultValue={contact?.email ?? ""} placeholder="you@example.com" autoComplete="email"/></label>
      <label>GitHub profile URL<input name="github_url" type="url" defaultValue={contact?.github_url ?? ""} placeholder="https://github.com/username"/></label>
      <label>LinkedIn profile URL<input name="linkedin_url" type="url" defaultValue={contact?.linkedin_url ?? ""} placeholder="https://linkedin.com/in/username"/></label>
      <label className="full">Résumé / CV URL<input name="resume_url" type="url" defaultValue={contact?.resume_url ?? ""} placeholder="https://example.com/pratham-resume.pdf"/></label>
      <div className="full contact-admin-note"><b>Where these appear</b><p>Email powers the main contact button. GitHub, LinkedIn and résumé appear together in the portfolio footer.</p></div>
      <button className="full">Save contact information</button>
    </form>
  </main>;
}
