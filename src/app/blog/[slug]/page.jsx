import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { getBlogPostBySlug } from "@/lib/db";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    return {
      title: "Post not found · Blog",
      description: "The requested article could not be found.",
    };
  }

  return {
    title: `${post.title} · Blog`,
    description: post.excerpt ?? "",
  };
}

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

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const paragraphs = (post.content ?? "")
    .toString()
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <article className="space-y-8">
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            Blog
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {post.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            Published on {formatDate(post.createdAt)}
          </p>
        </header>

        <div className="space-y-4 text-sm leading-relaxed text-foreground">
          {paragraphs.length > 0 ? (
            paragraphs.map((para, index) => <p key={index}>{para}</p>)
          ) : (
            <p className="text-muted-foreground">
              This post does not have any content yet.
            </p>
          )}
        </div>

        <footer className="pt-6">
          <Button asChild variant="outline">
            <Link href="/blog">Back to all posts</Link>
          </Button>
        </footer>
      </article>
    </div>
  );
}

