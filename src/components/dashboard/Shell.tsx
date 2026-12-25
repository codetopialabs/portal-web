"use client";

import React from "react";
import { BannerStack } from "@/components/dashboard/BannerStack";
import { InviteBanner } from "@/components/teams/InviteBanner";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { DashboardNavbar } from "./Navbar";
import { DashboardSidebar } from "./Sidebar";

export function DashboardShell({
  children,
  plain = false,
}: {
  children: React.ReactNode;
  /** A white page without the faint grid, for pages made of thin lines. */
  plain?: boolean;
}) {
  const [open, setOpen] = React.useState(true);

  React.useEffect(() => {
    // Read the actual cookie value after mounting
    const match = document.cookie.match(/sidebar_state=([^;]+)/);
    const cookieValue = match ? match[1] === "true" : true;
    setOpen(cookieValue);
  }, []);

  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <div className="flex min-h-screen w-full bg-[#f9fafb] text-zinc-900 selection:bg-black selection:text-white relative font-mono overflow-hidden">
        <DashboardSidebar />
        <SidebarInset className="flex-1 flex flex-col min-w-0 w-full bg-[#f9fafb] relative h-screen overflow-hidden">
          <DashboardNavbar />
          <BannerStack />
          <InviteBanner />

          <div
            className={cn("flex-1 overflow-y-auto relative min-h-0 w-full", plain && "bg-white")}
          >
            {/* Technical Background Overlays (Subtle for light mode) */}
            {!plain && (
              <div className="absolute inset-0 pointer-events-none z-0">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] bg-[size:40px_40px]" />
              </div>
            )}

            <main className="relative z-10 flex flex-col min-h-full w-full">
              <div className="p-3 sm:p-6 lg:p-10 animate-in fade-in slide-in-from-bottom-4 duration-1000 w-full max-w-none">
                {children}
              </div>
            </main>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
