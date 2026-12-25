"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { usePrivacy, useSetRecordVisits } from "@/hooks/usePrivacy";
import { openCookieSettings, useCookieConsent } from "@/lib/cookie-consent";

const LINK = "underline underline-offset-4 hover:text-zinc-950";

function Row({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 py-7 first:pt-0 sm:flex-row sm:items-start sm:justify-between sm:gap-12">
      <div className="max-w-2xl">
        <h2 className="font-sans text-lg font-bold text-zinc-950">{title}</h2>
        <div className="mt-1 font-mono text-sm leading-relaxed text-zinc-500">{children}</div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </section>
  );
}

export default function SettingsPrivacyPage() {
  const { data, isError, refetch } = usePrivacy();
  const setRecordVisits = useSetRecordVisits();
  const consent = useCookieConsent();

  if (isError) {
    return (
      <div className="flex flex-col items-start gap-4 font-mono text-sm text-zinc-500">
        <p>We couldn't load your privacy choices.</p>
        <Button variant="outline" size="lg" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="divide-y divide-zinc-200">
      <Row
        title="Daily visits"
        action={
          <label className="flex cursor-pointer items-center gap-3 font-mono text-sm text-zinc-900">
            <input
              type="checkbox"
              checked={data?.recordVisits ?? false}
              disabled={!data || setRecordVisits.isPending}
              onChange={(event) => setRecordVisits.mutate(event.target.checked)}
              className="h-4 w-4 accent-zinc-900"
            />
            Record my visits
          </label>
        }
      >
        We note the days you open the portal, not the time or what you look at. When this is off,
        nothing new is recorded.
      </Row>

      <Row
        title="Cookies"
        action={
          <Button variant="outline" size="lg" onClick={openCookieSettings}>
            Change
          </Button>
        }
      >
        {consent?.analytics
          ? "You allow essentials and visit statistics."
          : "You allow essentials only."}
      </Row>

      <Row title="Terms and privacy policy">
        {data?.termsAcceptedAt && (
          <p>
            You agreed on{" "}
            {new Date(data.termsAcceptedAt).toLocaleDateString("en-GB", { dateStyle: "long" })}.
          </p>
        )}
        <p>
          Read the{" "}
          <Link href="/terms" className={LINK}>
            terms
          </Link>{" "}
          and the{" "}
          <Link href="/privacy" className={LINK}>
            privacy policy
          </Link>
          .
        </p>
      </Row>

      <Row title="Your data">
        To get a copy of your data or have it deleted, email{" "}
        <a href="mailto:hello@codetopia.org" className={LINK}>
          hello@codetopia.org
        </a>
        .
      </Row>
    </div>
  );
}
