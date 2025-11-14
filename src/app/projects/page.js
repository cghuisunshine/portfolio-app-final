import Link from "next/link";
import Image from "next/image";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSlug } from "@/lib/utils";

export default async function ProjectsPage() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/projects`, { cache: "no-store" });
  const { projects } = await res.json();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 pb-16 pt-8 sm:px-6 lg:px-8">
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

      <div className="grid gap-6 sm:grid-cols-2">
        {projects.map((project) => {
          const slug = createSlug(project.title);

          return (
            <Card
              key={slug}
              className="group h-full border-border/70 bg-card/80 transition-transform duration-200 hover:scale-[1.02]"
            >
              <div className="space-y-4 px-6">
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold tracking-tight">
                    {project.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {project.description}
                  </p>
                </div>

                <div className="overflow-hidden rounded-lg border border-border/60">
                  <Image
                    src={project.image}
                    alt={project.title}
                    width={600}
                    height={400}
                    className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-wrap gap-2 text-xs uppercase tracking-wide text-muted-foreground">
                  {project.keywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-full border border-border/60 px-3 py-1"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>

                <div className="flex gap-3 pb-2">
                  <Button asChild size="sm" variant="secondary">
                    <a href={project.link} target="_blank" rel="noreferrer">
                      Open
                    </a>
                  </Button>
                  <Button asChild size="sm">
                    <Link href={`/projects/${slug}`}>Details</Link>
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
