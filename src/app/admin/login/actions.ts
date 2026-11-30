"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export type LoginState = { error: string };
export async function loginAction(_: LoginState, data: FormData): Promise<LoginState> {
  const email = String(data.get("email") ?? "").trim(), password = String(data.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };
  try { const s = await createClient(); const { error } = await s.auth.signInWithPassword({ email, password }); if (error) return { error: "Invalid email or password." }; }
  catch { return { error: "Supabase is not configured yet. Add the environment variables first." }; }
  redirect("/admin");
}
