import { Row, Rows, TextLink } from "@/components/insights/parts";
import type { BannerDef } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";
import { Card } from "./Card";

/** What needs the member's attention, most urgent first. */
export function ForYou({ items }: { items: BannerDef[] }) {
  return (
    // First on a phone, where the cards are in one column.
    <Card id="home-for-you" title="For you" wide className="max-lg:order-first">
      <div className="mt-4">
        <Rows>
          {items.map(({ id, variant, label, body, ctaLabel, ctaHref }) => (
            <Row key={id} className="sm:grid-cols-[1fr_auto]">
              <span className="min-w-0 font-mono">
                <b
                  className={cn(
                    "block text-[15px] font-semibold",
                    variant === "alert" ? "text-error-700" : "text-zinc-950"
                  )}
                >
                  {label}
                </b>
                {body && <span className="text-sm text-zinc-500">{body}</span>}
              </span>
              {ctaLabel && ctaHref && <TextLink href={ctaHref}>{ctaLabel}</TextLink>}
            </Row>
          ))}
        </Rows>
      </div>
    </Card>
  );
}
