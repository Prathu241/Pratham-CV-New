import Link from "next/link";
import { signOutAction } from "./actions";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-shell"><header><Link href="/admin" className="admin-brand">PRATHAM.SYS / MASTER CONTROL</Link><nav><Link href="/admin">Profile</Link><Link href="/admin/contact">Contact</Link><Link href="/admin/sections">Sections</Link><Link href="/admin/projects">Projects</Link><Link href="/admin/security">Security</Link><Link href="/" target="_blank">View site ↗</Link><form action={signOutAction}><button>Sign out</button></form></nav></header>{children}</div>;
}
