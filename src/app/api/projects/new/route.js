import { NextResponse } from "next/server";
import { z } from "zod";

import { auth0 } from "@/lib/auth0";
import { insertProject } from "@/lib/db";

const projectSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  image: z.string().url(),
  link: z.string().url(),
  keywords: z.array(z.string()).default([]),
});

export async function POST(request) {
  try {
    await auth0.requireSession();
  } catch {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const contentType = request.headers.get("content-type") ?? "";
    let payload;

    if (contentType.includes("application/json")) {
      try {
        payload = await request.json();
      } catch {
        return NextResponse.json(
          { message: "Invalid JSON payload" },
          { status: 400 },
        );
      }
    } else {
      const formData = await request.formData();
      const keywordsRaw = formData.get("keywords");
      let keywords = [];

      if (typeof keywordsRaw === "string" && keywordsRaw.length > 0) {
        try {
          const parsed = JSON.parse(keywordsRaw);
          if (Array.isArray(parsed)) {
            keywords = parsed;
          }
        } catch {
          keywords = keywordsRaw
            .split(",")
            .map((word) => word.trim())
            .filter(Boolean);
        }
      }

      payload = {
        title: formData.get("title"),
        description: formData.get("description"),
        image: formData.get("image") ?? formData.get("img"),
        link: formData.get("link"),
        keywords,
      };
    }

    const parsed = projectSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid request data",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const project = await insertProject(parsed.data);

    return NextResponse.json(
      { message: "Project created", data: project },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create project error", error);
    return NextResponse.json(
      { message: "Unable to create project" },
      { status: 500 },
    );
  }
}
