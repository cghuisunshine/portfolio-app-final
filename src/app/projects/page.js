"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useUser } from "@auth0/nextjs-auth0/client";

import { ProjectCard, ProjectCardSkeleton } from "@/components/project-card";
import { Button } from "@/components/ui/button";
import { fallbackProjects } from "@/lib/projects-fallback";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useUser();

  useEffect(() => {
    async function loadProjects() {
      try {
        const response = await fetch("/api/projects", { cache: "no-store" });
        let payload = {};
        const contentType = response.headers.get("content-type") ?? "";

        if (contentType.includes("application/json")) {
          try {
            payload = await response.json();
          } catch {
            payload = {};
          }
        }

        if (!response.ok) {
          throw new Error(payload.message ?? "Unable to load projects");
        }

        setProjects(payload.projects ?? fallbackProjects);
      } catch (err) {
        console.error(err);
        setError(err?.message ?? "Unable to load projects");
        setProjects(fallbackProjects);
      } finally {
        setIsLoading(false);
      }
    }

    loadProjects();
  }, []);

  const handleDeleted = (id) => {
    setProjects((current) => current.filter((project) => project.id !== id));
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <header className="space-y-3 text-center sm:text-left">
        <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
          Projects
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Selected Work
        </h1>
        <p className="text-base text-muted-foreground">
          A growing collection of experiments, prototypes, and shipped products.
        </p>
      </header>

      {user ? (
        <div className="flex justify-end">
          <Button asChild>
            <Link href="/projects/new">Add project</Link>
          </Button>
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <ProjectCardSkeleton key={idx} />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-border/70 bg-muted/40 p-6 text-center text-muted-foreground">
          <p className="font-medium">Unable to load projects</p>
          <p className="text-sm">{error}</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-border/70 bg-muted/40 p-6 text-center text-muted-foreground">
          <p className="font-medium">No projects yet.</p>
          <p className="text-sm">
            {user ? "Add your first project to get started." : "Check back soon."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              showActions={Boolean(user)}
              onDeleted={handleDeleted}
            />
          ))}
        </div>
      )}
    </div>
  );
}
