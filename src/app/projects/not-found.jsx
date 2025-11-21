"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProjectsNotFound() {
  const params = useParams();
  const slug = params?.slug;
  const message = slug
    ? `We could not find a project matching "${slug}".`
    : "This project is missing or was removed.";

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center justify-center px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <Card className="w-full border-border/70 bg-card/70 shadow-lg">
        <CardHeader className="space-y-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            Project not found
          </p>
          <CardTitle className="text-3xl font-semibold tracking-tight">
            Missing case study
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
          <p className="text-base text-muted-foreground">{message}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/projects">Browse other projects</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/projects/new">Submit a new project</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
