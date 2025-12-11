import { NextResponse } from "next/server";

import { fetchBlogPosts } from "@/lib/db";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");

    const page = pageParam ? Number(pageParam) : 1;
    const limit = limitParam ? Number(limitParam) : 5;

    const result = await fetchBlogPosts({ page, limit });

    return NextResponse.json(
      {
        message: "OK",
        data: result,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch blog posts error", error);
    return NextResponse.json(
      { message: "Unable to fetch blog posts" },
      { status: 500 },
    );
  }
}

