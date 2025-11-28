import { NextResponse } from "next/server";
import { z } from "zod";

import { auth0 } from "@/lib/auth0";
import { deleteProject, getProjectById, updateProject } from "@/lib/db";

const projectUpdateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  image: z.string().url().optional(),
  link: z.string().url().optional(),
  keywords: z.array(z.string()).optional(),
});

export async function GET(_request, { params }) {
  try {
    const { uuid } = await params;
    const project = await getProjectById(uuid);
    if (!project) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "OK", data: project });
  } catch (error) {
    console.error("Get project error", error);
    return NextResponse.json(
      { message: "Unable to fetch project" },
      { status: 500 },
    );
  }
}

export async function PUT(request, { params }) {
  try {
    await auth0.requireSession();
  } catch {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON payload" },
        { status: 400 },
      );
    }
    const parsed = projectUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid request data",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { uuid } = await params;
    const updated = await updateProject(uuid, parsed.data);
    if (!updated) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Project updated", data: updated });
  } catch (error) {
    console.error("Update project error", error);
    return NextResponse.json(
      { message: "Unable to update project" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    await auth0.requireSession();
  } catch {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { uuid } = await params;
    const deleted = await deleteProject(uuid);
    if (!deleted) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Project deleted", data: deleted });
  } catch (error) {
    console.error("Delete project error", error);
    return NextResponse.json(
      { message: "Unable to delete project" },
      { status: 500 },
    );
  }
}
