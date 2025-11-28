import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DeleteProjectButton } from "@/components/project-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { auth0 } from "@/lib/auth0";
import { getProjectById } from "@/lib/db";

export default async function ProjectDetailPage({ params }) {
  const { uuid } = await params;
  const project = await getProjectById(uuid);
  const session = await auth0.getSession();

  if (!project) {
    notFound();
  }

  const canEdit = Boolean(session?.user);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
          Project Detail
        </p>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            {project.title}
          </h1>
          {canEdit ? (
            <div className="flex flex-wrap gap-3">
              <Button asChild size="sm">
                <Link href={`/projects/${project.id}/edit`}>Edit</Link>
              </Button>
              <DeleteProjectButton
                projectId={project.id}
                redirectTo="/projects"
              />
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-2">
          <p className="text-base text-muted-foreground">
            {project.description}
          </p>
          <div className="flex flex-wrap gap-2 text-xs uppercase tracking-wide text-muted-foreground">
            {(project.keywords ?? []).map((keyword) => (
              <Badge key={keyword} variant="outline">
                {keyword}
              </Badge>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild className="flex-1 sm:flex-none">
              <a href={project.link} target="_blank" rel="noreferrer">
                Visit Project
              </a>
            </Button>
            <Button asChild variant="outline" className="flex-1 sm:flex-none">
              <Link href="/projects">Back to Projects</Link>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="overflow-hidden rounded-2xl border border-border/70">
            <Image
              src={project.image}
              alt={project.title}
              width={1200}
              height={800}
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="h-full w-full object-cover"
              priority
              unoptimized
            />
          </div>
        </div>
      </div>
    </div>
  );
}
