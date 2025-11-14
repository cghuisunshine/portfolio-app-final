import { HeroSection } from "@/components/hero-section";
import { ProjectPreviewCard } from "@/components/project-preview-card";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <main className="flex flex-1 flex-col justify-start gap-4 pb-12 pt-6">
        <HeroSection />
        <ProjectPreviewCard count={3} />
      </main>
    </div>
  );
}
