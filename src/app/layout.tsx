import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pratham Sarawad — Proof of Work",
  description: "AI builder, product thinker and technical community leader based in Bengaluru."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
