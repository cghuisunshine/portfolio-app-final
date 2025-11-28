"use server";

import { neon } from "@neondatabase/serverless";

import { fallbackProjects } from "./projects-fallback";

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
