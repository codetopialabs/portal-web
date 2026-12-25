"use client";

import { Check, Copy, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

/** A value to copy. With `secret`, it stays hidden until asked for. */
export function SecretField({
  label,
  value,
  secret = false,
}: {
  label: string;
  value: string;
  secret?: boolean;
}) {
  const [hidden, setHidden] = useState(secret);
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    toast.success(`${label} copied.`);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div>
      <p className="mb-1.5 font-mono text-sm font-medium text-zinc-600">{label}</p>
      <div className="flex items-stretch border border-zinc-300 bg-zinc-50">
        <code className="flex min-w-0 flex-1 items-center break-all px-3 py-2.5 font-mono text-sm leading-5 text-zinc-950">
          {hidden ? `${value.slice(0, 8)}${"•".repeat(16)}` : value}
        </code>
        {secret && (
          <button
            type="button"
            onClick={() => setHidden((h) => !h)}
            aria-label={hidden ? `Show ${label}` : `Hide ${label}`}
            className="flex w-11 shrink-0 items-center justify-center border-l border-zinc-300 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
          >
            {hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
        )}
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${label}`}
          className="flex w-12 shrink-0 items-center justify-center bg-zinc-950 text-white hover:bg-zinc-800"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
