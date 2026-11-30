import { LoginForm } from "./LoginForm";
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ setup?: string }> }) { const params = await searchParams; return <main className="admin-login"><LoginForm setup={params.setup === "1"}/></main>; }
