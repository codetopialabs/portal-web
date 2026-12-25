import { ArrowRight, Database, FileText, LineChart, Link2, UserCog } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAcceptTerms } from "@/hooks/usePrivacy";
import { useOnboardingStore } from "@/store/onboarding.store";

interface StepProps {
  onNext: () => void;
}

export function OnboardingStepTerms({ onNext }: StepProps) {
  const termsAccepted = useOnboardingStore((s) => s.termsAccepted);
  const merge = useOnboardingStore((s) => s.merge);
  const [accepted, setAccepted] = useState(termsAccepted);
  const accept = useAcceptTerms();

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 w-full max-w-3xl">
      <span className="font-mono text-xs font-medium text-zinc-500 mb-6 block">
        Terms of Service
      </span>

      <h1 className="font-sans text-4xl sm:text-5xl font-bold text-zinc-900 mb-3 leading-[1.1]">
        Before We Begin
      </h1>
      <p className="font-mono text-zinc-500 text-sm leading-relaxed mb-8">
        Please review how we handle your data and the terms of using this platform.
      </p>

      <div className="divide-y divide-zinc-200 mb-8">
        <div className="py-5 first:pt-0 last:pb-0 flex gap-3">
          <Database className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-sans text-sm font-semibold text-zinc-900 mb-1">
              Data Collection & Usage
            </h3>
            <p className="text-sm font-mono text-zinc-500 leading-relaxed">
              We collect and store your personal information including name, email, profile data,
              and activity logs to manage your membership and improve our services.
            </p>
          </div>
        </div>

        <div className="py-5 first:pt-0 last:pb-0 flex gap-3">
          <LineChart className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-sans text-sm font-semibold text-zinc-900 mb-1">
              Analytics & Monitoring
            </h3>
            <p className="text-sm font-mono text-zinc-500 leading-relaxed">
              We note which days you open the portal, and you can turn that off in Settings. We only
              count page visits if you allow it.
            </p>
          </div>
        </div>

        <div className="py-5 first:pt-0 last:pb-0 flex gap-3">
          <Link2 className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-sans text-sm font-semibold text-zinc-900 mb-1">
              Third-Party Integrations
            </h3>
            <p className="text-sm font-mono text-zinc-500 leading-relaxed">
              Some companies handle data for us, such as the ones that host the portal and send our
              emails. Discord is only involved if you connect it. We never sell your data.
            </p>
          </div>
        </div>

        <div className="py-5 first:pt-0 last:pb-0 flex gap-3">
          <UserCog className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-sans text-sm font-semibold text-zinc-900 mb-1">
              Account Management
            </h3>
            <p className="text-sm font-mono text-zinc-500 leading-relaxed">
              We can suspend or remove accounts that break our terms or harm others, and this can
              take effect straight away. We tell you why, and you can ask us to look at it again.
            </p>
          </div>
        </div>

        <div className="py-5 first:pt-0 last:pb-0 flex gap-3">
          <FileText className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-sans text-sm font-semibold text-zinc-900 mb-1">
              Content Ownership
            </h3>
            <p className="text-sm font-mono text-zinc-500 leading-relaxed">
              You retain ownership of content you create. By posting on our platform, you grant
              Codetopia a license to use and display that content for community purposes.
            </p>
          </div>
        </div>
      </div>

      <label className="flex gap-3 items-start cursor-pointer border border-zinc-200 bg-white p-4 hover:bg-zinc-50 transition-colors mb-6">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(e) => {
            setAccepted(e.target.checked);
            merge({ termsAccepted: e.target.checked });
          }}
          className="mt-0.5 w-4 h-4 accent-zinc-900 shrink-0"
        />
        <span className="text-sm font-mono text-zinc-600 leading-relaxed">
          I am at least 13 years old, and I have read and agree to the{" "}
          <Link href="/terms" target="_blank" className="text-zinc-900 underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" target="_blank" className="text-zinc-900 underline">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      <div className="flex items-center gap-6">
        <button
          type="button"
          // Saved before moving on, so there is always a record of who agreed.
          onClick={() => accept.mutate(undefined, { onSuccess: onNext })}
          disabled={!accepted || accept.isPending}
          className="bg-zinc-900 text-white px-8 py-3.5 text-sm font-medium hover:bg-zinc-700 transition-colors font-mono flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          {accept.isPending ? "Saving..." : "Continue"} <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
