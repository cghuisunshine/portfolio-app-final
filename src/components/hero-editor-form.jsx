"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

import { HERO_PLACEHOLDER_AVATAR, defaultHeroContent } from "@/lib/hero-defaults";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const heroSchema = z.object({
  avatar: z.string().trim().min(1, "Avatar is required"),
  fullName: z.string().trim().min(2).max(200),
  shortDescription: z.string().trim().min(2).max(120),
  longDescription: z.string().trim().min(10).max(5000),
});

function normalizeHero(data = {}) {
  const merged = {
    ...defaultHeroContent,
    ...data,
  };

  const avatarValue =
    typeof merged.avatar === "string" && merged.avatar.trim().length > 0
      ? merged.avatar.trim()
      : HERO_PLACEHOLDER_AVATAR;

  return {
    avatar: avatarValue === HERO_PLACEHOLDER_AVATAR ? HERO_PLACEHOLDER_AVATAR : avatarValue,
    fullName: (merged.fullName ?? "").toString().trim() || defaultHeroContent.fullName,
    shortDescription:
      (merged.shortDescription ?? "").toString().trim() || defaultHeroContent.shortDescription,
    longDescription:
      (merged.longDescription ?? "").toString().trim() || defaultHeroContent.longDescription,
  };
}

export default function HeroEditorForm() {
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(defaultHeroContent.avatar);
  const [isLoading, setIsLoading] = useState(true);

  const form = useForm({
    resolver: zodResolver(heroSchema),
    defaultValues: normalizeHero(),
  });

  useEffect(() => {
    let active = true;

    const loadHero = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("/api/hero", { cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload?.message ?? "Failed to fetch hero");
        }
        const normalized = normalizeHero(payload?.data);

        if (!active) return;
        form.reset(normalized);
        setPreview(normalized.avatar);
      } catch (error) {
        console.error("Unable to fetch hero", error);
        if (!active) return;
        toast.error("Unable to load hero content, showing defaults.");
        const normalized = normalizeHero();
        form.reset(normalized);
        setPreview(normalized.avatar);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadHero();
    return () => {
      active = false;
    };
  }, [form]);

  async function onSubmit(values) {
    const submitPromise = (async () => {
      const formData = new FormData();
      formData.append("avatar", values.avatar);
      formData.append("fullName", values.fullName);
      formData.append("shortDescription", values.shortDescription);
      formData.append("longDescription", values.longDescription);
      if (avatarFile) {
        formData.append("avatarFile", avatarFile);
      }

      const response = await fetch("/api/hero", { method: "PUT", body: formData });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to update hero");
      }

      return payload?.data ?? values;
    })();

    toast.promise(submitPromise, {
      loading: "Saving hero content...",
      success: "Hero section updated",
      error: (error) => error?.message ?? "Failed to update hero",
    });

    try {
      const updated = normalizeHero(await submitPromise);
      form.reset(updated);
      setPreview(updated.avatar);
      setAvatarFile(null);
    } catch (error) {
      console.error(error);
    }
  }

  const { isSubmitting } = form.formState;

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const nextAvatar = result || HERO_PLACEHOLDER_AVATAR;
      form.setValue("avatar", nextAvatar, { shouldValidate: true });
      setPreview(nextAvatar);
    };
    reader.readAsDataURL(file);
    setAvatarFile(file);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6 rounded-2xl border border-border/70 bg-card/70 p-6 shadow-sm"
        aria-busy={isSubmitting}
      >
        <FormField
          control={form.control}
          name="avatar"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Avatar</FormLabel>
              <FormControl>
                <div className="flex flex-wrap gap-4">
                  <div className="relative h-24 w-24 overflow-hidden rounded-2xl border border-border/60 bg-muted/60 shadow-sm">
                    <Image
                      src={preview || HERO_PLACEHOLDER_AVATAR}
                      alt="Hero avatar preview"
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      disabled={isSubmitting}
                    />
                    <p className="text-sm text-muted-foreground">
                      Upload an image; it will be stored as a data URL so no extra hosting is needed.
                    </p>
                  </div>
                </div>
              </FormControl>
              <input type="hidden" {...field} value={field.value ?? ""} />
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full name</FormLabel>
              <FormControl>
                <Input placeholder="Your name" disabled={isSubmitting || isLoading} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="shortDescription"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Short description</FormLabel>
              <FormControl>
                <Input
                  placeholder="A quick tagline for your hero section"
                  disabled={isSubmitting || isLoading}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="longDescription"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Long description</FormLabel>
              <FormControl>
                <Textarea
                  rows={5}
                  placeholder="Share more about your craft, focus, and personality."
                  disabled={isSubmitting || isLoading}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={isSubmitting || isLoading}>
            {isSubmitting ? "Saving..." : "Save hero"}
          </Button>
          {isLoading && <p className="text-sm text-muted-foreground">Loading current hero...</p>}
        </div>
      </form>
    </Form>
  );
}
