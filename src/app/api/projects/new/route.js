export async function POST(request) {
  try {
    const formData = await request.formData();
    const title = formData.get("title");
    const description = formData.get("description");
    const img = formData.get("img") ?? formData.get("image");
    const link = formData.get("link");
    const keywordsRaw = formData.get("keywords");

    let keywords = [];
    if (typeof keywordsRaw === "string" && keywordsRaw.length > 0) {
      try {
        keywords = JSON.parse(keywordsRaw);
      } catch {
        keywords = keywordsRaw.split(",").map((word) => word.trim());
      }
    }

    // FUTURE CONCERNS - you can ignore them now
    // TODO: (recommended) validate here again with Zod
    // TODO: persist to DB (Prisma/Drizzle/etc.)
    // TODO: revalidatePath("/projects") after write (if using Next cache)

    console.log({ project: { title, description, img, link, keywords } });

    return Response.json(
      { ok: true, project: { title, description, img, link, keywords } },
      { status: 201 },
    );
  } catch (err) {
    console.error(err);
    return Response.json(
      { ok: false, error: "Invalid payload" },
      { status: 400 },
    );
  }
}
