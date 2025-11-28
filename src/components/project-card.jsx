"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ProjectCard({ project, showActions = false, onDeleted }) {
  return (
    <Card className="group h-full border-border/70 bg-card/80 transition-transform duration-200 hover:scale-[1.01]">
      <CardHeader className="gap-4">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border/60">
          <Skeleton aria-hidden className="absolute inset-0 h-full w-full" />
          <Image
            src={project.image}
            alt={project.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 30vw"
            unoptimized
          />
        </div>
        <CardTitle>{project.title}</CardTitle>
        <CardDescription>{project.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2 text-xs uppercase tracking-wide text-muted-foreground">
          {project.keywords?.map((keyword) => (
            <Badge key={keyword} variant="outline" className="bg-muted/60">
              {keyword}
            </Badge>
          ))}
        </div>
        <div className="flex gap-3 pb-2">
          <Button asChild size="sm" variant="secondary">
            <a href={project.link} target="_blank" rel="noreferrer">
              Open
            </a>
          </Button>
          <Button asChild size="sm">
            <Link href={`/projects/${project.id}`}>Details</Link>
          </Button>
        </div>
      </CardContent>
      {showActions ? (
        <CardFooter className="flex gap-3 pt-0">
          <Button asChild size="sm">
            <Link href={`/projects/${project.id}/edit`}>Edit</Link>
          </Button>
          <DeleteProjectButton
            projectId={project.id}
            size="sm"
            onDeleted={onDeleted}
          />
        </CardFooter>
      ) : null}
    </Card>
  );
}

export function ProjectCardSkeleton() {
  return (
    <Card className="h-full border-border/70 bg-card/60">
      <CardHeader className="gap-4">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border/60">
          <Skeleton className="absolute inset-0 h-full w-full" />
        </div>
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-full" />
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-6 w-20" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-9 w-20" />
          <Skeleton className="h-9 w-20" />
        </div>
      </CardContent>
    </Card>
  );
}

export function DeleteProjectButton({
  projectId,
  onDeleted,
  redirectTo,
  size = "sm",
  variant = "destructive",
}) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?",
    );
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: "DELETE",
      });
      let payload = {};
      try {
        payload = await response.json();
      } catch {
        payload = {};
      }

      if (!response.ok) {
        throw new Error(payload.message ?? "Unable to delete project.");
      }

      toast.success("Project deleted");
      onDeleted?.(projectId);

      if (redirectTo) {
        router.push(redirectTo);
      } else {
        router.refresh();
      }
    } catch (error) {
      console.error(error);
      toast.error(error?.message ?? "Unable to delete project.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Button
      onClick={handleDelete}
      size={size}
      variant={variant}
      disabled={isDeleting}
    >
      {isDeleting ? "Deleting..." : "Delete"}
    </Button>
  );
}
