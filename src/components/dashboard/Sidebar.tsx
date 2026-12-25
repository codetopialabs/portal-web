"use client";

import { ArrowLeft, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { appHome, findActiveHref, findCurrentApp } from "@/data/apps";
import { getMemberMenu } from "@/data/navigation";
import { useApps } from "@/hooks/useApps";
import { useMyLedTeams } from "@/hooks/useCommunityTeams";
import { useFeature } from "@/hooks/useFeatures";
import { useMyInvites } from "@/hooks/useTeams";
import { cn } from "@/lib/utils";
import type { NavGroup } from "@/types/navigation";

export function DashboardSidebar() {
  const pathname = usePathname();
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  function toggleGroup(label: string) {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(label)) {
        next.delete(label);
      } else {
        next.add(label);
      }
      return next;
    });
  }
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const teamsV2 = useFeature("teamsV2");
  const { teams: ledTeams } = useMyLedTeams();
  const apps = useApps();
  const currentApp = pathname === "/apps" ? null : findCurrentApp(pathname, apps);
  const menuGroups: NavGroup[] = currentApp
    ? [
        ...currentApp.groups,
        {
          label: "Switch app",
          items: apps
            .filter((app) => app !== currentApp)
            .map((app) => ({
              icon: app.icon,
              label: app.name,
              href: appHome(app),
              activePrefix: appHome(app),
            })),
        },
      ].filter((group) => group.items.length > 0)
    : getMemberMenu({ teamsV2, isTeamLead: ledTeams.length > 0, hasApps: apps.length > 0 });
  const activeHref = findActiveHref(pathname, menuGroups);
  const { data: myInvites } = useMyInvites();
  const pendingInviteCount = myInvites?.filter((i) => i.status === "pending").length ?? 0;

  function itemClass(active: boolean) {
    return cn(
      "h-9 rounded-none transition-all duration-150",
      active ? "!bg-white !text-black shadow-sm" : "text-white hover:text-white hover:bg-zinc-900"
    );
  }

  function iconClass(active: boolean) {
    return cn("w-4 h-4 shrink-0", active ? "text-black" : "text-zinc-500");
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-zinc-900 bg-black text-white">
      {/* Logo */}
      <SidebarHeader className="px-5 pt-8 pb-6 bg-black">
        <Link href="/" className="flex items-center overflow-hidden">
          <div
            className={cn(
              "relative transition-all duration-500 shrink-0",
              isCollapsed ? "w-8 h-8" : "w-44 h-12"
            )}
          >
            <Image
              src="/logos/codetopia-community.png"
              alt="Codetopia Community"
              fill
              sizes="(max-width: 768px) 32px, 176px"
              className="object-contain transition-all duration-500 brightness-0 invert"
            />
          </div>
        </Link>
      </SidebarHeader>

      {/* Nav */}
      <SidebarContent className="px-3 py-6 no-scrollbar bg-black">
        {currentApp && (
          <div className="mb-8">
            <Link
              href="/apps"
              title="All apps"
              className="flex items-center gap-2 px-2 font-mono text-xs font-medium text-zinc-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              {!isCollapsed && "All apps"}
            </Link>
            {!isCollapsed && (
              <p className="mt-3 flex items-center gap-2.5 px-2 font-sans text-xl font-bold text-white">
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center"
                  style={{ backgroundColor: currentApp.color }}
                >
                  <currentApp.icon className="h-4 w-4" />
                </span>
                {currentApp.name}
              </p>
            )}
          </div>
        )}
        {menuGroups.map((group) => {
          const isGroupCollapsed = collapsedGroups.has(group.label);
          return (
            <SidebarGroup key={group.label} className="mb-8 p-0">
              <SidebarGroupLabel asChild className="px-2 mb-1 h-auto">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.label)}
                  className="flex w-full items-center justify-between font-mono text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  {group.label}
                  <ChevronDown
                    className={cn(
                      "h-3 w-3 shrink-0 transition-transform duration-150",
                      isGroupCollapsed && "-rotate-90"
                    )}
                  />
                </button>
              </SidebarGroupLabel>
              {!isGroupCollapsed && (
                <SidebarGroupContent>
                  <SidebarMenu className="gap-0">
                    {group.items.map((item) => {
                      const active = item.href === activeHref;
                      return (
                        <SidebarMenuItem key={item.label}>
                          <SidebarMenuButton
                            asChild
                            tooltip={item.label}
                            isActive={active}
                            className={itemClass(active)}
                          >
                            <Link href={item.href} className="flex items-center gap-3 px-3">
                              <item.icon className={iconClass(active)} />
                              <span className="font-mono text-sm font-medium">{item.label}</span>
                              {item.href === "/teams" && pendingInviteCount > 0 && (
                                <span className="ml-auto flex h-4 min-w-4 items-center justify-center bg-white text-black font-mono text-[9px] font-bold px-1">
                                  {pendingInviteCount > 9 ? "9+" : pendingInviteCount}
                                </span>
                              )}
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              )}
            </SidebarGroup>
          );
        })}
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
