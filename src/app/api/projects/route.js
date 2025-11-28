import { NextResponse } from "next/server";

import { fetchProjects } from "@/lib/db";
import { fallbackProjects } from "@/lib/projects-fallback";

export async function GET() {
  try {
    const projects = await fetchProjects();
    return NextResponse.json({ message: "OK", projects });
  } catch (error) {
    console.error("Fetch projects error", error);
    return NextResponse.json({
      message: "OK (fallback)",
      projects: fallbackProjects,
    });
  }
}
