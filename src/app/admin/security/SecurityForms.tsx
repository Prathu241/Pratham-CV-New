"use client";

import { useActionState } from "react";
import { changeAdminPassword, sendAdminPasswordReset, setRecoveredAdminPassword, type SecurityState } from "./actions";

const initialState: SecurityState = {};

export function SecurityForms({ email, recoveryMode = false }: { email: string; recoveryMode?: boolean }) {
  const [changeState, changeAction, changing] = useActionState(changeAdminPassword, initialState);
  const [resetState, resetAction, resetting] = useActionState(sendAdminPasswordReset, initialState);
  const [recoveryState, recoveryAction, recovering] = useActionState(setRecoveredAdminPassword, initialState);
  return <div className="security-grid">
    {recoveryMode ? <form action={recoveryAction} className="admin-card security-form recovery-form">
      <div><p className="admin-kicker">Verified recovery session</p><h2>Choose a new password</h2><p>Your email recovery link was accepted. Set the replacement password below.</p></div>
      <label>New password<input name="new_password" type="password" autoComplete="new-password" minLength={12} required/></label>
      <label>Confirm new password<input name="confirm_password" type="password" autoComplete="new-password" minLength={12} required/></label>
      {recoveryState.error && <p className="form-error">{recoveryState.error}</p>}{recoveryState.success && <p className="form-success">{recoveryState.success}</p>}
      <button disabled={recovering}>{recovering ? "Saving…" : "Set recovered password"}</button>
    </form> : <form action={changeAction} className="admin-card security-form">
      <div><p className="admin-kicker">Password access</p><h2>Set or change password</h2><p>Confirm the existing password before replacing it. Successful changes revoke other active admin sessions.</p></div>
      <label>Current password<input name="current_password" type="password" autoComplete="current-password" required/></label>
      <label>New password<input name="new_password" type="password" autoComplete="new-password" minLength={12} required/></label>
      <label>Confirm new password<input name="confirm_password" type="password" autoComplete="new-password" minLength={12} required/></label>
      {changeState.error && <p className="form-error">{changeState.error}</p>}{changeState.success && <p className="form-success">{changeState.success}</p>}
      <button disabled={changing}>{changing ? "Updating…" : "Change password"}</button>
    </form>}
    <form action={resetAction} className="admin-card security-form security-reset">
      <div><p className="admin-kicker">Recovery</p><h2>Reset by email</h2><p>Send a secure recovery link to <strong>{email}</strong>. Use this when you cannot remember the current password.</p></div>
      {resetState.error && <p className="form-error">{resetState.error}</p>}{resetState.success && <p className="form-success">{resetState.success}</p>}
      <button disabled={resetting}>{resetting ? "Sending…" : "Send reset email"}</button>
      <small>A password cannot be deleted from this email-based admin account. Removing it would make the portal inaccessible.</small>
    </form>
  </div>;
}
