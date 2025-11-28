import { redirect } from "next/navigation";

import { auth0 } from "@/lib/auth0";

export default async function DashboardPage() {
  const session = await auth0.getSession();

  if (!session?.user) {
    redirect("/api/auth/login");
  }

  return (
    <section className="min-h-screen flex flex-col items-center gap-3 px-4 py-12">
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      <p className="text-muted-foreground">
        Welcome {session.user.email ?? session.user.name}
      </p>
      <p className="text-sm text-muted-foreground max-w-xl text-center">
        Future labs will let you edit the hero from here; for now, render
        placeholders.
      </p>
    </section>
  );
}
