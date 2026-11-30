"use client";

import { useActionState } from "react";
import { loginAction } from "./actions";

export function LoginForm({ setup = false }: { setup?: boolean }) {
  const [state, action, pending] = useActionState(loginAction, { error: "" });
  return <form action={action} className="admin-card login-form"><p className="admin-kicker">Private master control</p><h1>Pratham.SYS</h1>{setup && <p className="setup-notice">Connect Supabase in <code>.env.local</code> before signing in.</p>}<label>Email<input name="email" type="email" required autoComplete="email"/></label><label>Password<input name="password" type="password" required autoComplete="current-password"/></label>{state.error && <p className="form-error">{state.error}</p>}<button disabled={pending || setup}>{pending ? "Signing in…" : setup ? "Setup required" : "Sign in"}</button><small>No public sign-up is available.</small></form>;
}
