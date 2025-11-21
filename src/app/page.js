import { HeroSection } from "@/components/hero-section";
import { ProjectPreviewCard } from "@/components/project-preview-card";
import { GitHubCalendar } from "@/components/github-calendar";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <main className="flex flex-1 flex-col justify-start gap-4 pb-12 pt-6">
        <HeroSection />
        <section className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <GitHubCalendar username="cghuisunshine" />
        </section>
        <ProjectPreviewCard count={3} />
      </main>
    </div>
  );
}
