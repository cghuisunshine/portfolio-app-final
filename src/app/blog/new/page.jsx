"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useUser } from "@auth0/nextjs-auth0/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const newPostSchema = z.object({
  title: z
    .string()
    .min(2, { message: "Your title is too short" })
    .max(200, { message: "Keep the title below 200 characters" }),
  excerpt: z
    .string()
    .max(260, { message: "Preview should be below 260 characters" })
    .optional()
    .nullable(),
  content: z
    .string()
    .min(20, { message: "Content should be at least 20 characters" }),
});

export default function NewBlogPostPage() {
  const router = useRouter();
  const { user, isLoading } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(newPostSchema),
    defaultValues: {
      title: "",
      excerpt: "",
      content: "",
    },
  });

  async function onSubmit(values) {
    setIsSubmitting(true);

    const submitPromise = (async () => {
      const response = await fetch("/api/blog/new", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      let payload = {};
      try {
        payload = await response.json();
      } catch {
        payload = {};
      }

      if (!response.ok) {
        throw new Error(payload.message ?? "Unable to save blog post.");
      }

      return payload;
    })();

    toast.promise(submitPromise, {
      loading: "Publishing your post...",
      success: "Post published successfully",
      error: (error) => error?.message ?? "Unable to save blog post.",
    });

    try {
      const payload = await submitPromise;
      const slug = payload?.data?.slug;
      if (slug) {
        router.push(`/blog/${slug}`);
      } else {
        router.push("/blog");
      }
      router.refresh();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3 text-center sm:text-left">
        <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
          New Post
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Write a blog post
        </h1>
        <p className="text-base text-muted-foreground">
          Share a short reflection, a process note, or a deeper dive into a
          project.
        </p>
      </div>

      {!isLoading && !user ? (
        <div className="rounded-2xl border border-border/70 bg-muted/40 p-6 text-center text-muted-foreground">
          <p className="mb-3 text-base">
            You need to sign in to publish a post.
          </p>
          <Button asChild>
            <Link href="/api/auth/login">Login with Auth0</Link>
          </Button>
        </div>
      ) : (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6 rounded-2xl border border-border/70 bg-card/70 p-6 shadow-sm"
          >
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="A short, descriptive title" {...field} />
                  </FormControl>
                  <FormDescription>
                    This is the public title shown in the blog index and at the
                    top of the post.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="excerpt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Preview (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="One or two sentences that summarize the post."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Shown as the preview text in the blog list. If left empty,
                    the preview will be generated from the content.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Content</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={10}
                      placeholder="Write your post in plain text or Markdown-style paragraphs..."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Supports basic paragraphs. You can use blank lines to
                    separate sections.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="mt-2 w-full sm:w-auto"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Publishing..." : "Publish post"}
            </Button>
          </form>
        </Form>
      )}
    </div>
  );
}

