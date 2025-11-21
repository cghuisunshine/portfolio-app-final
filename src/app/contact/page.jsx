import { ContactForm } from "@/components/contact-form";
import { Card, CardContent } from "@/components/ui/card";
import { TypographyMuted } from "@/components/ui/typography";

export const metadata = {
  title: "Contact · Cheng Huanghui",
  description:
    "Reach out for collaborations, product design partnerships, or creative technology experiments.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <header className="space-y-3 text-center sm:text-left">
        <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
          Contact
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Let&apos;s build together
        </h1>
        <p className="text-base text-muted-foreground">
          Share a bit about your team, project, or talk idea. I usually reply
          within one business day.
        </p>
      </header>

      <div className="mt-8 space-y-6">
        <ContactForm />
        <Card className="border-dashed border-border/70 bg-muted/30">
          <CardContent className="py-4">
            <TypographyMuted>
              Prefer email? You can also reach me directly at{" "}
              <a
                href="mailto:portfolio@example.com"
                className="font-semibold text-foreground underline underline-offset-4"
              >
                portfolio@example.com
              </a>
              .
            </TypographyMuted>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
