"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@auth0/nextjs-auth0/client";
import { toast } from "sonner";

import HeroEditorForm from "@/components/hero-editor-form";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const router = useRouter();
  const { user, error, isLoading } = useUser();

  useEffect(() => {
    if (error) {
      toast.error(error.message);
      router.push("/api/auth/login");
    }
  }, [error, router]);

  const greetingName =
    user?.nickname ?? user?.name ?? user?.email ?? "friend";

  return (
    <div className="flex min-h-screen flex-col items-center bg-zinc-50 px-4 py-10 text-foreground dark:bg-black sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl">
        <h1 className="mt-2 text-4xl font-bold">Dashboard</h1>
        {isLoading && <p className="mt-4 text-lg">Loading...</p>}
        {!isLoading && !user && (
          <div className="mt-6 space-y-3 rounded-2xl border border-border/60 bg-card/70 p-6 shadow-sm">
            <p className="text-lg font-medium">
              Log in to update your portfolio content.
            </p>
            <p className="text-sm text-muted-foreground">
              You need an authenticated session to edit the hero section.
            </p>
            <Button asChild>
              <Link href="/api/auth/login">Go to login</Link>
            </Button>
          </div>
        )}

        {user && (
          <div className="mt-6 space-y-4">
            <p className="text-lg">Welcome to your dashboard, {greetingName}!</p>
            <HeroEditorForm />
          </div>
        )}
      </div>
    </div>
  );
}
