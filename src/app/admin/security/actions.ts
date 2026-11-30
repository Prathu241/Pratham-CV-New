"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export type SecurityState = { error?: string; success?: string };

async function authenticatedAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user?.email) return { error: "Your admin session has expired. Sign in again." } as const;
  return { supabase, user } as const;
}

export async function changeAdminPassword(_: SecurityState, data: FormData): Promise<SecurityState> {
  const auth = await authenticatedAdmin();
  if ("error" in auth) return { error: auth.error };
  const currentPassword = String(data.get("current_password") ?? "");
  const newPassword = String(data.get("new_password") ?? "");
  const confirmation = String(data.get("confirm_password") ?? "");
  if (!currentPassword) return { error: "Enter your current password." };
  if (newPassword.length < 12) return { error: "Use at least 12 characters for the new password." };
  if (newPassword !== confirmation) return { error: "The new passwords do not match." };
  if (newPassword === currentPassword) return { error: "Choose a password different from the current one." };
  const { error: verifyError } = await auth.supabase.auth.signInWithPassword({ email: auth.user.email!, password: currentPassword });
  if (verifyError) return { error: "The current password is incorrect." };
  const { error: updateError } = await auth.supabase.auth.updateUser({ password: newPassword });
  if (updateError) return { error: updateError.message || "The password could not be updated." };
  await auth.supabase.auth.signOut({ scope: "others" });
  return { success: "Password changed. Other admin sessions were signed out." };
}

export async function setRecoveredAdminPassword(_: SecurityState, data: FormData): Promise<SecurityState> {
  const auth = await authenticatedAdmin();
  if ("error" in auth) return { error: auth.error };
  const newPassword = String(data.get("new_password") ?? "");
  const confirmation = String(data.get("confirm_password") ?? "");
  if (newPassword.length < 12) return { error: "Use at least 12 characters for the new password." };
  if (newPassword !== confirmation) return { error: "The new passwords do not match." };
  const { error } = await auth.supabase.auth.updateUser({ password: newPassword });
  if (error) return { error: error.message || "The recovered password could not be saved." };
  await auth.supabase.auth.signOut({ scope: "others" });
  return { success: "Recovery complete. Your new password is active and other sessions were signed out." };
}

export async function sendAdminPasswordReset(_: SecurityState, __: FormData): Promise<SecurityState> {
  const auth = await authenticatedAdmin();
  if ("error" in auth) return { error: auth.error };
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") || (host?.startsWith("localhost") ? "http" : "https");
  const redirectTo = host ? `${protocol}://${host}/auth/callback?next=/admin/security?recovery=1` : undefined;
  const { error } = await auth.supabase.auth.resetPasswordForEmail(auth.user.email!, redirectTo ? { redirectTo } : undefined);
  if (error) return { error: error.message || "The reset email could not be sent." };
  return { success: `Password reset instructions were sent to ${auth.user.email}.` };
}
