"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const newProjectSchema = z.object({
  title: z
    .string()
    .min(2, { message: "Your title is too short" })
    .max(200, { message: "Keep the title below 200 characters" }),
  description: z
    .string()
    .min(10, { message: "Description should be at least 10 characters" })
    .max(600, { message: "Description should be below 600 characters" }),
  img: z.string().url({ message: "Enter a valid image URL" }),
  link: z.string().url({ message: "Enter a valid project link" }),
  keywords: z
    .array(z.string().min(1, "Keyword must contain at least one character"))
    .min(1, { message: "Please add at least one keyword" }),
});

export default function NewProjectPage() {
  const [draftKeyword, setDraftKeyword] = useState("");
  const [status, setStatus] = useState({ type: null, message: "" });
  const form = useForm({
    resolver: zodResolver(newProjectSchema),
    defaultValues: {
      title: "Write your project title here...",
      description: "Write your project description here...",
      img: "https://placehold.co/600x400.png",
      link: "https://your-project-link.com",
      keywords: [],
    },
  });

  async function onSubmit(values) {
    setStatus({ type: null, message: "" });
    const formData = new FormData();
    formData.append("title", values.title);
    formData.append("description", values.description);
    formData.append("img", values.img);
    formData.append("link", values.link);
    formData.append("keywords", JSON.stringify(values.keywords));

    try {
      const response = await fetch("/api/projects/new", {
        method: "POST",
        body: formData,
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to save project.");
      }

      form.reset();
      setDraftKeyword("");
      setStatus({
        type: "success",
        message: "Project submitted! (Persistence coming soon.)",
      });
    } catch (error) {
      setStatus({
        type: "error",
        message: error.message ?? "Something went wrong.",
      });
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3 text-center sm:text-left">
        <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
          New Project
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Add a project
        </h1>
        <p className="text-base text-muted-foreground">
          Share the latest prototype, experiment, or shipped feature. All fields
          are required for now.
        </p>
      </div>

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
                  <Input placeholder="A title of your project" {...field} />
                </FormControl>
                <FormDescription>
                  This is the title of your project.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Input
                    placeholder="A brief description of your project"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  This is a brief description of your project.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="img"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Image URL</FormLabel>
                <FormControl>
                  <Input
                    placeholder="https://your-image-link.com/image.png"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  This is the image URL of your project.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="link"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Project Link</FormLabel>
                <FormControl>
                  <Input
                    placeholder="https://your-project-link.com"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  This is the link to your project.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="keywords"
            render={({ field }) => {
              const currentKeywords = field.value ?? [];

              const handleAddKeyword = () => {
                const value = draftKeyword.trim();
                if (!value || currentKeywords.includes(value)) return;

                const updated = [...currentKeywords, value];
                field.onChange(updated);
                setDraftKeyword("");
              };

              const handleRemoveKeyword = (keyword) => {
                const updated = currentKeywords.filter((k) => k !== keyword);
                field.onChange(updated);
              };

              const handleKeyDown = (event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleAddKeyword();
                }
              };

              return (
                <FormItem className="flex flex-col gap-3">
                  <div className="flex flex-col gap-2">
                    <FormLabel>Keywords</FormLabel>
                    <FormControl>
                      <div className="flex gap-2">
                        <Input
                          value={draftKeyword}
                          onChange={(e) => setDraftKeyword(e.target.value)}
                          onKeyDown={handleKeyDown}
                          placeholder="Add a keyword and press Enter"
                        />
                        <Button type="button" onClick={handleAddKeyword}>
                          Add
                        </Button>
                      </div>
                    </FormControl>
                    <FormDescription>
                      Tag your project so it is easier to filter later.
                    </FormDescription>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {currentKeywords.map((keyword) => (
                      <Badge
                        key={keyword}
                        variant="outline"
                        className="flex items-center gap-2 bg-muted/60"
                      >
                        {keyword}
                        <button
                          type="button"
                          className="text-xs"
                          onClick={() => handleRemoveKeyword(keyword)}
                          aria-label={`Remove ${keyword}`}
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              );
            }}
          />

          {status.message ? (
            <p
              className={
                status.type === "success"
                  ? "text-sm font-medium text-emerald-500"
                  : "text-sm font-medium text-destructive"
              }
            >
              {status.message}
            </p>
          ) : null}

          <Button type="submit" className="mt-2 w-full sm:w-auto">
            Submit
          </Button>
        </form>
      </Form>
    </div>
  );
}
