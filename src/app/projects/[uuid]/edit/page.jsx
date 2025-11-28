import { notFound, redirect } from "next/navigation";

import { EditProjectForm } from "@/components/edit-project-form";
import { auth0 } from "@/lib/auth0";
import { getProjectById } from "@/lib/db";

export default async function EditProjectPage({ params }) {
  const session = await auth0.getSession();
  if (!session?.user) {
    redirect("/api/auth/login");
  }

  const { uuid } = await params;
  const project = await getProjectById(uuid);
  if (!project) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="mb-6 space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
          Edit Project
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Update &ldquo;{project.title}&rdquo;
        </h1>
        <p className="text-base text-muted-foreground">
          Adjust details, links, or keywords. Deleting the project will remove
          it from the list and detail pages.
        </p>
      </div>

      <EditProjectForm project={project} uuid={uuid} />
    </div>
  );
}
