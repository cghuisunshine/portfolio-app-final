import { NextResponse } from "next/server";
import { z } from "zod";

import { auth0 } from "@/lib/auth0";
import { insertBlogPost } from "@/lib/db";

const blogPostSchema = z.object({
  title: z
    .string()
    .min(2, { message: "Title should be at least 2 characters" })
    .max(200, { message: "Title should be below 200 characters" }),
  content: z
    .string()
    .min(20, { message: "Content should be at least 20 characters" }),
  excerpt: z
    .string()
    .max(260, { message: "Preview should be below 260 characters" })
    .optional()
    .nullable(),
});

export async function POST(request) {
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

    const parsed = blogPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid request data",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const post = await insertBlogPost(parsed.data);

    return NextResponse.json(
      { message: "Blog post created", data: post },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create blog post error", error);
    return NextResponse.json(
      { message: "Unable to create blog post" },
      { status: 500 },
    );
  }
}

