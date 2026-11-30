import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SecurityForms } from "./SecurityForms";

export default async function SecurityPage({ searchParams }: { searchParams: Promise<{ recovery?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) redirect("/admin/login");
  const params = await searchParams;
  return <main className="admin-page"><div className="admin-heading"><div><p className="admin-kicker">04 / Access</p><h1>Security</h1></div><p>Manage the password for the currently signed-in administrator without exposing privileged Supabase keys.</p></div><SecurityForms email={user.email} recoveryMode={params.recovery === "1"}/></main>;
}
