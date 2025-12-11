"use server";

import { neon } from "@neondatabase/serverless";

import { HERO_PLACEHOLDER_AVATAR, defaultHeroContent } from "./hero-defaults";
import { fallbackPosts } from "./blog-fallback";
import { fallbackProjects } from "./projects-fallback";
import { createSlug } from "./utils";

let sql = null;

function getSql() {
  if (!process.env.NEON_DB_URL) {
    return null;
  }
  if (!sql) {
    sql = neon(process.env.NEON_DB_URL);
  }
  return sql;
}

function mapProject(row) {
  let keywords = [];

  if (Array.isArray(row.keywords)) {
    keywords = row.keywords;
  } else if (typeof row.keywords === "string") {
    try {
      const parsed = JSON.parse(row.keywords);
      if (Array.isArray(parsed)) {
        keywords = parsed;
      }
    } catch {
      keywords = [];
    }
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    image: row.image,
    link: row.link,
    keywords,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapBlogPost(row) {
  if (!row) return null;

  const content = (row.content ?? "").toString();
  const rawExcerpt =
    typeof row.excerpt === "string" && row.excerpt.trim().length > 0
      ? row.excerpt
      : content.replace(/\s+/g, " ").trim().slice(0, 200);

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    content,
    excerpt: rawExcerpt,
    createdAt: row.created_at ?? row.createdAt ?? null,
    updatedAt: row.updated_at ?? row.updatedAt ?? null,
  };
}

function normalizeHeroContent(content = {}) {
  const merged = {
    ...defaultHeroContent,
    ...content,
  };

  const fullName = (merged.fullName ?? "").toString().trim().slice(0, 200);
  const shortDescription = (merged.shortDescription ?? "")
    .toString()
    .trim()
    .slice(0, 120);
  const longDescription = (merged.longDescription ?? "")
    .toString()
    .trim()
    .slice(0, 5000);

  const avatarInput = typeof merged.avatar === "string" ? merged.avatar.trim() : "";
  const avatar =
    avatarInput && avatarInput !== HERO_PLACEHOLDER_AVATAR
      ? avatarInput
      : HERO_PLACEHOLDER_AVATAR;

  return {
    avatar,
    fullName: fullName || defaultHeroContent.fullName,
    shortDescription: shortDescription || defaultHeroContent.shortDescription,
    longDescription: longDescription || defaultHeroContent.longDescription,
  };
}

function mapHeroRow(row) {
  if (!row) {
    return {
      ...defaultHeroContent,
      id: null,
      createdAt: null,
      updatedAt: null,
    };
  }

  const hero = normalizeHeroContent({
    avatar: row.avatar,
    fullName: row.full_name ?? row.fullName,
    shortDescription: row.short_description ?? row.shortDescription,
    longDescription: row.long_description ?? row.longDescription,
  });

  return {
    id: row.id ?? null,
    ...hero,
    createdAt: row.created_at ?? row.createdAt ?? null,
    updatedAt: row.updated_at ?? row.updatedAt ?? null,
  };
}

export async function ensureHeroTable() {
  const client = getSql();
  if (!client) {
    return null;
  }

  await client`
    create table if not exists hero (
      id uuid primary key,
      avatar text not null default '',
      full_name text not null,
      short_description text not null check (char_length(short_description) <= 120),
      long_description text not null,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );
  `;

  const [{ count }] = await client`select count(*)::int as count from hero`;
  if (Number(count) === 0) {
    await seedHeroTable();
  }
  return client;
}

export async function seedHeroTable(seed = defaultHeroContent) {
  const client = getSql();
  if (!client) return null;

  const normalized = normalizeHeroContent(seed);
  const heroId = seed.id ?? crypto.randomUUID();

  const [row] = await client`
    insert into hero (id, avatar, full_name, short_description, long_description)
    values (${heroId}, ${normalized.avatar}, ${normalized.fullName}, ${normalized.shortDescription}, ${normalized.longDescription})
    on conflict (id) do nothing
    returning id, avatar, full_name, short_description, long_description,
              created_at as "createdAt", updated_at as "updatedAt";
  `;

  return mapHeroRow(row);
}

export async function getHero() {
  try {
    const client = await ensureHeroTable();
    if (!client) {
      console.warn("NEON_DB_URL not set, returning default hero content");
      return mapHeroRow({ ...defaultHeroContent });
    }

    const [row] = await client`
      select id,
             avatar,
             full_name,
             short_description,
             long_description,
             created_at as "createdAt",
             updated_at as "updatedAt"
      from hero
      order by created_at asc
      limit 1;
    `;

    return row ? mapHeroRow(row) : mapHeroRow({ ...defaultHeroContent });
  } catch (error) {
    console.error("getHero error, returning default hero content", error);
    return mapHeroRow({ ...defaultHeroContent });
  }
}

export async function upsertHero(updates = {}) {
  const client = await ensureHeroTable();
  if (!client) {
    throw new Error("NEON_DB_URL is not configured");
  }

  const current = await getHero();
  const hero = normalizeHeroContent({
    ...current,
    ...updates,
  });

  const heroId = current?.id ?? crypto.randomUUID();

  const [row] =
    current?.id
      ? await client`
          update hero
          set avatar = ${hero.avatar},
              full_name = ${hero.fullName},
              short_description = ${hero.shortDescription},
              long_description = ${hero.longDescription},
              updated_at = now()
          where id = ${current.id}
          returning id,
                    avatar,
                    full_name,
                    short_description,
                    long_description,
                    created_at as "createdAt",
                    updated_at as "updatedAt";
        `
      : await client`
          insert into hero (id, avatar, full_name, short_description, long_description)
          values (${heroId}, ${hero.avatar}, ${hero.fullName}, ${hero.shortDescription}, ${hero.longDescription})
          returning id,
                    avatar,
                    full_name,
                    short_description,
                    long_description,
                    created_at as "createdAt",
                    updated_at as "updatedAt";
        `;

  return mapHeroRow(row ?? { ...hero, id: heroId });
}

export async function ensureProjectsTable() {
  const client = getSql();
  if (!client) {
    throw new Error("NEON_DB_URL is not configured");
  }

  await client`
    CREATE TABLE IF NOT EXISTS projects (
      id uuid PRIMARY KEY,
      title text NOT NULL,
      description text NOT NULL,
      image text NOT NULL,
      link text NOT NULL,
      keywords jsonb NOT NULL DEFAULT '[]'::jsonb,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;
}

export async function seedProjectsTable(seed = []) {
  const client = getSql();
  if (!client) return;

  if (!Array.isArray(seed) || seed.length === 0) return;
  await ensureProjectsTable();

  for (const item of seed) {
    const id = item.id ?? crypto.randomUUID();
    const keywords = JSON.stringify(item.keywords ?? []);
    await client`
      insert into projects (id, title, description, image, link, keywords)
      values (${id}, ${item.title}, ${item.description}, ${item.image}, ${item.link}, ${keywords}::jsonb)
      on conflict (id) do nothing;
    `;
  }
}

export async function fetchProjects() {
  const client = getSql();
  if (!client) {
    console.warn("NEON_DB_URL not set, using fallback projects");
    return fallbackProjects;
  }

  try {
    await ensureProjectsTable();
    const rows = await client`select * from projects order by created_at desc`;
    if (rows.length === 0) {
      await seedProjectsTable(fallbackProjects);
      return fallbackProjects;
    }
    return rows.map(mapProject);
  } catch (error) {
    console.error("fetchProjects error, returning fallback data", error);
    return fallbackProjects;
  }
}

export async function getProjectById(id) {
  if (!id) return null;

  const fallbackHit = fallbackProjects.find((project) => project.id === id);

  const client = getSql();
  if (!client) {
    console.warn("NEON_DB_URL not set, using fallback project");
    return fallbackHit ?? null;
  }

  try {
    await ensureProjectsTable();
    const [row] = await client`select * from projects where id = ${id} limit 1`;
    return row ? mapProject(row) : fallbackHit ?? null;
  } catch (error) {
    console.error("getProjectById error", error);
    return fallbackHit ?? null;
  }
}

export async function insertProject(data) {
  const client = getSql();
  if (!client) {
    throw new Error("NEON_DB_URL is not configured");
  }

  await ensureProjectsTable();
  const id = crypto.randomUUID();
  const keywords = JSON.stringify(data.keywords ?? []);
  const [row] = await client`
    insert into projects (id, title, description, image, link, keywords)
    values (${id}, ${data.title}, ${data.description}, ${data.image}, ${data.link}, ${keywords}::jsonb)
    returning *;
  `;
  return mapProject(row);
}

export async function updateProject(id, updates) {
  const client = getSql();
  if (!client) {
    const fallbackHit = fallbackProjects.find((project) => project.id === id);
    if (!fallbackHit) {
      throw new Error("NEON_DB_URL is not configured");
    }
    return {
      ...fallbackHit,
      ...updates,
      keywords: updates.keywords ?? fallbackHit.keywords ?? [],
      updatedAt: new Date().toISOString(),
    };
  }

  await ensureProjectsTable();
  const fallbackHit = fallbackProjects.find((project) => project.id === id);
  const nextValues = {
    title: updates.title ?? null,
    description: updates.description ?? null,
    image: updates.image ?? null,
    link: updates.link ?? null,
    keywords:
      updates.keywords === undefined
        ? null
    : JSON.stringify(updates.keywords ?? []),
  };

  const runUpdate = async () => {
    const [row] = await client`
      update projects
      set title = coalesce(${nextValues.title}, title),
          description = coalesce(${nextValues.description}, description),
          image = coalesce(${nextValues.image}, image),
          link = coalesce(${nextValues.link}, link),
          keywords = coalesce(${nextValues.keywords}, keywords),
          updated_at = now()
      where id = ${id}
      returning *;
    `;
    return row ? mapProject(row) : null;
  };

  let row = await runUpdate();

  // If the row doesn't exist yet but matches a known fallback project, seed it
  // and try once more so editing sample data works the first time.
  if (!row && fallbackHit) {
    const keywords = JSON.stringify(fallbackHit.keywords ?? []);
    try {
      await client`
        insert into projects (id, title, description, image, link, keywords)
        values (${fallbackHit.id}, ${fallbackHit.title}, ${fallbackHit.description}, ${fallbackHit.image}, ${fallbackHit.link}, ${keywords}::jsonb)
        on conflict (id) do nothing;
      `;
      row = await runUpdate();
    } catch (error) {
      console.error("updateProject fallback seed failed", error);
    }
  }

  if (row) {
    return row;
  }

  if (fallbackHit) {
    return {
      ...fallbackHit,
      ...updates,
      keywords: updates.keywords ?? fallbackHit.keywords ?? [],
      updatedAt: new Date().toISOString(),
    };
  }

  return null;
}

export async function deleteProject(id) {
  const client = getSql();
  if (!client) {
    throw new Error("NEON_DB_URL is not configured");
  }

  await ensureProjectsTable();
  const [row] = await client`delete from projects where id = ${id} returning *;`;
  return row ? mapProject(row) : null;
}

export async function ensureBlogPostsTable() {
  const client = getSql();
  if (!client) {
    return null;
  }

  await client`
    create table if not exists blog_posts (
      id uuid primary key,
      title text not null,
      slug text not null unique,
      content text not null,
      excerpt text,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );
  `;

  return client;
}

export async function insertBlogPost(data) {
  const client = getSql();
  if (!client) {
    throw new Error("NEON_DB_URL is not configured");
  }

  await ensureBlogPostsTable();

  const baseSlug = createSlug(data.slug || data.title || "");
  const fallbackSlug = `post-${Date.now()}`;
  const rawSlug = baseSlug && baseSlug.trim().length > 0 ? baseSlug : fallbackSlug;

  const existing = await client`
    select slug
    from blog_posts
    where slug = ${rawSlug} or slug like ${rawSlug + "-%"}
  `;

  const existingSlugs = new Set(existing.map((row) => row.slug));
  let finalSlug = rawSlug;

  if (existingSlugs.has(rawSlug)) {
    let counter = 2;
    while (existingSlugs.has(`${rawSlug}-${counter}`)) {
      counter += 1;
    }
    finalSlug = `${rawSlug}-${counter}`;
  }

  const id = crypto.randomUUID();

  const [row] = await client`
    insert into blog_posts (id, title, slug, content, excerpt)
    values (${id}, ${data.title}, ${finalSlug}, ${data.content}, ${data.excerpt ?? null})
    returning id,
              title,
              slug,
              content,
              excerpt,
              created_at,
              updated_at;
  `;

  return mapBlogPost(row);
}

export async function fetchBlogPosts({ page = 1, limit = 5 } = {}) {
  const currentPage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
  const pageSize = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 5;

  const client = getSql();
  if (!client) {
    const total = fallbackPosts.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const start = (safePage - 1) * pageSize;
    const end = start + pageSize;
    const slice = fallbackPosts.slice(start, end).map((post) => mapBlogPost(post));

    return {
      posts: slice,
      total,
      page: safePage,
      pageCount,
    };
  }

  try {
    await ensureBlogPostsTable();
    const [{ count }] = await client`
      select count(*)::int as count
      from blog_posts
    `;

    const total = Number(count) || 0;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const offset = (safePage - 1) * pageSize;

    const rows = await client`
      select id,
             title,
             slug,
             content,
             excerpt,
             created_at,
             updated_at
      from blog_posts
      order by created_at desc
      limit ${pageSize} offset ${offset};
    `;

    return {
      posts: rows.map((row) => mapBlogPost(row)),
      total,
      page: safePage,
      pageCount,
    };
  } catch (error) {
    console.error("fetchBlogPosts error, returning fallback posts", error);
    const total = fallbackPosts.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const start = (safePage - 1) * pageSize;
    const end = start + pageSize;
    const slice = fallbackPosts.slice(start, end).map((post) => mapBlogPost(post));

    return {
      posts: slice,
      total,
      page: safePage,
      pageCount,
    };
  }
}

export async function getBlogPostBySlug(slug) {
  if (!slug) return null;

  const client = getSql();
  if (!client) {
    const fallbackHit = fallbackPosts.find((post) => post.slug === slug);
    return fallbackHit ? mapBlogPost(fallbackHit) : null;
  }

  try {
    await ensureBlogPostsTable();
    const [row] = await client`
      select id,
             title,
             slug,
             content,
             excerpt,
             created_at,
             updated_at
      from blog_posts
      where slug = ${slug}
      limit 1;
    `;

    if (row) {
      return mapBlogPost(row);
    }

    const fallbackHit = fallbackPosts.find((post) => post.slug === slug);
    return fallbackHit ? mapBlogPost(fallbackHit) : null;
  } catch (error) {
    console.error("getBlogPostBySlug error", error);
    const fallbackHit = fallbackPosts.find((post) => post.slug === slug);
    return fallbackHit ? mapBlogPost(fallbackHit) : null;
  }
}
