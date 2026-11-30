"use client";
export default function AdminError({ error, reset }: { error: Error; reset: () => void }) { return <main className="admin-page"><div className="admin-card"><p className="admin-kicker">Something went wrong</p><h1>Change not saved</h1><p>{error.message}</p><button onClick={reset}>Try again</button></div></main>; }
