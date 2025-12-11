import Link from "next/link";

import { fetchBlogPosts } from "@/lib/db";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TypographyMuted } from "@/components/ui/typography";

export const metadata = {
  title: "Blog · Cheng Huanghui",
  description:
    "Longer-form notes on design, creative technology, and the process behind selected projects.",
};

function formatDate(value) {
  if (!value) return "Draft";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Draft";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function BlogIndexPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const pageParam = resolvedSearchParams?.page;
  const page = pageParam ? Number(pageParam) : 1;
  const { posts, page: currentPage, pageCount } = await fetchBlogPosts({
    page: Number.isFinite(page) && page > 0 ? page : 1,
    limit: 5,
  });

  const hasPrevious = currentPage > 1;
  const hasNext = currentPage < pageCount;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <header className="mb-8 space-y-3 text-center sm:text-left">
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
              Blog
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Notes from the workbench
            </h1>
            <p className="text-base text-muted-foreground">
              Occasional write-ups on experiments, process, and the stories
              behind selected projects.
            </p>
          </div>
          <Button asChild size="sm" className="w-full sm:w-auto">
            <Link href="/blog/new">New post</Link>
          </Button>
        </div>
      </header>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-border/70 bg-muted/40 p-6 text-center text-muted-foreground">
          <p className="font-medium">No posts yet.</p>
          <p className="text-sm">
            New articles will appear here once they&apos;re published.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <Card
              key={post.id}
              className="border-border/70 bg-card/70 transition-colors hover:bg-card"
            >
              <CardHeader className="space-y-2">
                <CardTitle className="text-xl">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="hover:underline hover:decoration-2 hover:underline-offset-4"
                  >
                    {post.title}
                  </Link>
                </CardTitle>
                <TypographyMuted className="text-xs uppercase tracking-wide">
                  {formatDate(post.createdAt)}
                </TypographyMuted>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p>{post.excerpt}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {pageCount > 1 && (
        <div className="mt-8 flex items-center justify-between gap-4">
          <div className="text-sm text-muted-foreground">
            Page {currentPage} of {pageCount}
          </div>
          <div className="flex gap-3">
            <Button
              asChild
              variant="outline"
              size="sm"
              disabled={!hasPrevious}
            >
              <Link
                href={
                  hasPrevious
                    ? `/blog?page=${currentPage - 1}`
                    : `/blog?page=${currentPage}`
                }
              >
                Previous
              </Link>
            </Button>
            <Button asChild size="sm" disabled={!hasNext}>
              <Link
                href={
                  hasNext
                    ? `/blog?page=${currentPage + 1}`
                    : `/blog?page=${currentPage}`
                }
              >
                Next
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
