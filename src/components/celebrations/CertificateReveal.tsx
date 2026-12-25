import { LeftBracket, RightBracket } from "@/components/brand/Brackets";
import type { MyCertificate } from "@/types/certificates.types";
import { SquareBurst } from "./SquareBurst";

/** The certificate unrolls from the top, and then gets stamped. */
export function CertificateReveal({
  certificate,
  artwork,
}: {
  certificate: MyCertificate;
  /** Empty when there is no picture of it. */
  artwork: string;
}) {
  return (
    <div className="celebrate-thud relative">
      <div className="celebrate-unroll bg-white">
        {artwork ? (
          // biome-ignore lint/performance/noImgElement: artwork of any size
          <img
            src={artwork}
            alt=""
            className="block max-h-[42vh] min-h-40 w-auto max-w-[min(34rem,86vw)] object-contain"
          />
        ) : (
          <div className="flex aspect-[7/5] w-[min(28rem,86vw)] flex-col justify-end p-6 text-left text-black sm:p-8">
            <p className="font-mono text-sm text-zinc-500">{certificate.certificateType}</p>
            <p className="mt-1 text-balance font-sans text-xl font-bold tracking-tight sm:text-3xl">
              {certificate.recipientName}
            </p>
            <p className="mt-1 font-mono text-sm">{certificate.title}</p>
          </div>
        )}
      </div>
      {/* The part that is still rolled up. */}
      <span
        aria-hidden
        className="celebrate-roll pointer-events-none absolute -inset-x-2 inset-y-0"
      >
        <span className="absolute inset-x-0 bottom-0 h-5 translate-y-1/2 bg-[linear-gradient(#fafafa,#a1a1aa_55%,#e4e4e7)] shadow-[0_12px_24px_rgba(0,0,0,0.6)]" />
      </span>
      <span className="absolute -bottom-6 -right-3 h-16 w-16 sm:-right-8 sm:h-24 sm:w-24">
        <SquareBurst after={1.66} reach="min(18rem, 40vw)" />
        <span
          aria-hidden
          className="celebrate-stamp flex h-full w-full items-center justify-center gap-1 border-4 border-white bg-black outline outline-2 outline-black"
        >
          <LeftBracket className="h-7 text-white sm:h-11" />
          <RightBracket className="h-7 text-white sm:h-11" />
        </span>
      </span>
    </div>
  );
}
