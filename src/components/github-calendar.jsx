/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const DEFAULT_USERNAME = "cghuisunshine";
const CALENDAR_SCRIPT_SRC =
  "https://unpkg.com/github-calendar@latest/dist/github-calendar.min.js";
const CALENDAR_STYLESHEET =
  "https://unpkg.com/github-calendar@latest/dist/github-calendar-responsive.css";

export function GitHubCalendar({ username = DEFAULT_USERNAME }) {
  const [scriptReady, setScriptReady] = useState(false);
  const [calendarReady, setCalendarReady] = useState(false);
  const [error, setError] = useState(null);
  const calendarId = useId().replace(/:/g, "-");
  const initializedRef = useRef(false);

  useEffect(() => {
    const existing = document.querySelector("link[data-github-calendar]");
    if (existing) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = CALENDAR_STYLESHEET;
    link.dataset.githubCalendar = "true";
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    if (!scriptReady || !username || initializedRef.current) return;

    const target = document.getElementById(calendarId);
    if (!target) {
      setError("Unable to load GitHub activity right now.");
      return;
    }

    initializedRef.current = true;

    if (typeof window === "undefined" || !window.GitHubCalendar) {
      setError("Unable to load GitHub activity right now.");
      initializedRef.current = false;
      return;
    }

    const handleFailure = (err) => {
      console.error("GitHub calendar error", err);
      setError("Unable to load GitHub activity right now.");
      setCalendarReady(false);
      initializedRef.current = false;
    };

    try {
      const result = window.GitHubCalendar(
        `#${calendarId}`,
        username,
        { responsive: true },
      );

      if (result && typeof result.catch === "function") {
        result.catch(handleFailure);
      }

      setError(null);
      setCalendarReady(true);
    } catch (err) {
      handleFailure(err);
    }

    return () => {
      initializedRef.current = false;
      const el = document.getElementById(calendarId);
      if (el) el.innerHTML = "";
    };
  }, [calendarId, scriptReady, username]);

  return (
    <Card className="border-border/70 bg-card/70">
      <CardHeader className="flex items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <CardTitle>GitHub activity</CardTitle>
          <CardDescription>
            Recent contributions pulled straight from GitHub. Updated in real
            time with the calendar widget.
          </CardDescription>
        </div>
        <Link
          href={`https://github.com/${username}`}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          View profile
        </Link>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
          {!calendarReady && !error ? (
            <p className="text-sm text-muted-foreground">
              Loading contribution data...
            </p>
          ) : null}
          {error ? (
            <p className="text-sm font-medium text-destructive">{error}</p>
          ) : null}
          <div
            id={calendarId}
            className="github-calendar text-sm"
            aria-live="polite"
          />
        </div>
      </CardContent>
      <Script
        src={CALENDAR_SCRIPT_SRC}
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />
    </Card>
  );
}
