import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NotFound({ message }) {
  const description =
    message ??
    "The page you are looking for has moved or never existed. Try heading back home.";

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center justify-center px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <Card className="w-full border-border/70 bg-card/70 shadow-lg">
        <CardHeader className="space-y-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            Error 404
          </p>
          <CardTitle className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Page not found
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
          <p className="text-base text-muted-foreground">{description}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/">Back to homepage</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/projects">View projects</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
