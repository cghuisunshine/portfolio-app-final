import Link from "next/link";
import Image from "next/image";

import { getHero } from "@/lib/db";
import { HERO_PLACEHOLDER_AVATAR, defaultHeroContent } from "@/lib/hero-defaults";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  TypographyH1,
  TypographyLead,
  TypographyMuted,
} from "@/components/ui/typography";

function normalizeHero(data = {}) {
  const merged = {
    ...defaultHeroContent,
    ...data,
  };

  const avatar =
    typeof merged.avatar === "string" && merged.avatar.trim().length > 0
      ? merged.avatar
      : HERO_PLACEHOLDER_AVATAR;

  const longDescription = (merged.longDescription ?? "").toString().trim();
  const paragraphs = longDescription.length > 0 ? longDescription.split(/\n+/) : [];

  return {
    avatar: avatar || HERO_PLACEHOLDER_AVATAR,
    fullName: (merged.fullName ?? "").toString().trim() || defaultHeroContent.fullName,
    shortDescription:
      (merged.shortDescription ?? "").toString().trim() || defaultHeroContent.shortDescription,
    longDescription,
    paragraphs: paragraphs.filter((line) => line.trim().length > 0),
  };
}

export async function HeroSection() {
  const hero = normalizeHero(await getHero());

  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <Card className="overflow-hidden border-none bg-gradient-to-br from-slate-50 via-white to-slate-100 shadow-xl dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
        <CardHeader className="gap-6 px-8 pt-10">
          <span className="inline-flex w-max items-center rounded-full border border-primary/30 bg-primary/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Portfolio · 2025
          </span>
          <CardTitle>
            <TypographyH1 id="hero-heading" className="text-balance">
              {hero.fullName}
            </TypographyH1>
          </CardTitle>
          <CardDescription>
            <TypographyLead className="text-balance">
              {hero.shortDescription}
            </TypographyLead>
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-10 px-8 pb-10 lg:flex-row lg:items-start">
          <div className="flex-1 space-y-6">
            <div className="flex flex-wrap gap-4">
              <Button size="lg" asChild>
                <Link href="/resume">View Resume</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="#projects">Explore Projects</Link>
              </Button>
            </div>
            <div className="space-y-3 text-base leading-relaxed text-muted-foreground">
              {hero.paragraphs.length > 0 ? (
                hero.paragraphs.map((line, index) => <p key={index}>{line}</p>)
              ) : (
                <p>{defaultHeroContent.longDescription}</p>
              )}
            </div>
          </div>

          <div className="flex flex-1 justify-center lg:justify-end">
            <div className="relative h-64 w-64 overflow-hidden rounded-3xl border border-white/40 bg-gradient-to-br from-slate-100 to-slate-200 shadow-2xl dark:from-slate-800 dark:to-slate-900">
              <Image
                src={hero.avatar || HERO_PLACEHOLDER_AVATAR}
                alt={`Portrait of ${hero.fullName}`}
                fill
                priority
                unoptimized
                className="object-cover"
                sizes="(max-width: 1024px) 16rem, 20rem"
              />
            </div>
          </div>
        </CardContent>
      </Card>
      <TypographyMuted className="mt-4 text-center text-xs">
        Currently open for short-term freelance collaborations and speaking
        engagements.
      </TypographyMuted>
    </section>
  );
}
