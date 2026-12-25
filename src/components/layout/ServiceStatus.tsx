"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Illustration } from "@/components/ui/illustration";
import { checkService, useServiceStore } from "@/store/service.store";

const CHECK_EVERY_MS = 15_000;

/** Covers the page while the service is down or the device is offline. The page
 * stays as it was underneath, so nothing typed into it is lost, and comes back
 * by itself. */
export function ServiceStatus() {
  const status = useServiceStore((s) => s.status);
  const queryClient = useQueryClient();
  const wasOut = useRef(false);

  useEffect(() => {
    window.addEventListener("offline", checkService);
    window.addEventListener("online", checkService);
    return () => {
      window.removeEventListener("offline", checkService);
      window.removeEventListener("online", checkService);
    };
  }, []);

  useEffect(() => {
    if (status !== "ok") {
      wasOut.current = true;
      const timer = setInterval(checkService, CHECK_EVERY_MS);
      return () => clearInterval(timer);
    }
    // Back: load again what failed in the meantime.
    if (wasOut.current) {
      wasOut.current = false;
      queryClient.invalidateQueries();
    }
  }, [status, queryClient]);

  return status === "ok" ? null : <ServiceScreen offline={status === "offline"} />;
}

function ServiceScreen({ offline }: { offline: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    // A modal dialog also keeps the keyboard out of the page underneath.
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  async function tryAgain() {
    setIsChecking(true);
    // Long enough to see that something happened.
    await Promise.all([checkService(), new Promise((done) => setTimeout(done, 600))]);
    setIsChecking(false);
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="service-title"
      onCancel={(event) => event.preventDefault()}
      className="pointer-events-auto m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-white p-0 text-zinc-950"
    >
      <div className="flex min-h-full flex-col">
        <div className="flex flex-1 items-end overflow-hidden border-zinc-950 border-b bg-grey-100 pt-12">
          <div className="mx-auto w-full max-w-4xl px-6 sm:px-10">
            <Illustration
              name={offline ? "waiting" : "oops"}
              className="h-auto max-h-[42vh] w-auto max-w-full"
            />
          </div>
        </div>
        <div className="mx-auto w-full max-w-4xl px-6 py-10 sm:px-10 sm:pb-16">
          <h1
            id="service-title"
            className="font-sans text-4xl font-bold tracking-tight sm:text-5xl"
          >
            {offline ? "You're offline" : "The service is down"}
          </h1>
          <p className="mt-4 max-w-md font-mono text-base leading-7 text-zinc-600">
            {offline
              ? "Check your internet connection. Your page is still here and opens again once you're back online."
              : "Something isn't working on our side. Please try again later. If you leave this open, your page comes back by itself once we're up again."}
          </p>
          <Button
            type="button"
            onClick={tryAgain}
            disabled={isChecking}
            className="mt-8 h-12 w-fit px-8 font-mono"
          >
            {isChecking ? "Checking…" : "Try again"}
          </Button>
          <p className="sr-only" role="status">
            {isChecking ? "Checking" : ""}
          </p>
        </div>
      </div>
    </dialog>
  );
}
