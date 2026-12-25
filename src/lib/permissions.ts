/**
 * Permission system utilities.
 *
 * Mirrors the backend wildcard resolver in apps/common/permissions.py.
 * The frontend check is UX-only â€” the backend enforces the same logic independently.
 */

// Permissions that must be explicitly listed in a role â€” wildcards never grant them.
export const DESTRUCTIVE_PERMISSIONS = new Set<string>([
  "users.delete",
  "users.suspend",
  "roles.delete",
  "oauth_apps.delete",
  "badges.delete",
  "recognitions.revoke",
  "certificates.revoke",
  "certificate_templates.delete",
]);

/**
 * Route â†’ Permission map.
 * Every protected Next.js route declares its required permission.
 * "authenticated" means any verified, onboarded member can access it.
 * RouteGuard reads this map and redirects to "/" if the check fails.
 */
export const ROUTE_PERMISSIONS: Record<string, string | "authenticated"> = {
  "/": "authenticated",
  "/admin/roles": "roles.view",
  "/admin/roles/new": "roles.create",
  "/admin/roles/[slug]": "roles.view",
  "/admin/roles/[slug]/edit": "roles.edit",
  "/admin/members": "users.view",
  "/admin/members/[username]": "users.view",
  "/admin/members/[username]/edit": "users.edit",
  "/admin/api-keys": "api_keys.view",
  "/admin/api-keys/new": "api_keys.create",
  "/admin/emails": "emails.view",
  "/admin/emails/new": "emails.send",
  "/admin/oauth-apps": "oauth_apps.view",
  "/admin/oauth-apps/new": "oauth_apps.create",
  "/admin/reflections": "reflections.view_any",
  "/admin/career-progressions": "career_progressions.review",
  "/admin/reflections/questions": "reflections.manage",
  "/admin/github-repos": "github_repos.manage",
  "/admin/teams": "admin.panel.access",
  "/admin/teams/[teamSlug]": "admin.panel.access",
  "/admin/departments": "admin.panel.access",
  "/admin/departments/new": "admin.panel.access",
  "/admin/departments/[slug]": "admin.panel.access",
  "/admin/badges": "badges.view",
  "/admin/badges/new": "badges.create",
  "/admin/badges/[slug]/edit": "badges.edit",
  "/admin/recognitions": "recognitions.view",
  "/admin/recognitions/new": "recognitions.create",
  "/admin/recognitions/[id]/edit": "recognitions.create",
  "/admin/certificates": "certificates.view",
  "/admin/certificates/new": "certificates.create",
  "/admin/certificates/[id]/edit": "certificates.create",
  "/admin/certificate-templates": "certificate_templates.view",
  "/admin/certificate-templates/new": "certificate_templates.create",
  "/admin/certificate-templates/[id]/edit": "certificate_templates.edit",
  "/reflections": "reflections.submit",
  "/reflections/submit": "reflections.submit",
  "/settings/profile": "profile.edit",
  "/settings/career": "career_progressions.submit",
  "/settings/career/new": "career_progressions.submit",
  "/settings/security": "security.view",
  "/settings/privacy": "authenticated",
  "/community": "authenticated",
  "/apps": "authenticated",
  "/teams": "teams.view",
  "/my-team": "authenticated", // Teams v2; the page itself checks lead/deputy
  "/contributions": "authenticated", // Teams v2
  "/contributions/new": "authenticated", // Teams v2
  "/admin/team-health": "community_teams.health", // Teams v2
  "/teams/new": "teams.create",
  "/teams/browse": "authenticated",
  "/activity": "activity.view",
  "/docs": "docs.view",
  "/achievements": "authenticated",
};

// Dynamic route patterns (checked separately in RouteGuard)
export const DYNAMIC_ROUTE_PERMISSIONS: Array<{
  pattern: RegExp;
  permission: string | "authenticated";
}> = [
  // Public member profiles live at /<username> (no "@" prefix — the previous
  // pattern here never matched anything real). Exclude every reserved
  // top-level route name so a real username can't collide with them.
  {
    pattern:
      /^\/(?!admin|apps|community|mentorship|resources|settings|teams|my-team|contributions|achievements|activity|docs|reflections|login|signup|forgot-password|reset-password|verify-email|onboarding|authorize|discord)[^/]+$/,
    permission: "profile.view",
  },
  { pattern: /^\/teams\/[^/]+(\/.*)?$/, permission: "authenticated" }, // Scoped checks handled in-page or by backend
  { pattern: /^\/achievements\/[^/]+$/, permission: "authenticated" },
  { pattern: /^\/settings\/career\/[^/]+\/edit$/, permission: "career_progressions.submit" },
  { pattern: /^\/admin\/api-keys\/[^/]+\/edit$/, permission: "api_keys.edit" },
  { pattern: /^\/admin\/members\/[^/]+\/flag$/, permission: "users.flag" },
  { pattern: /^\/admin\/departments\/[^/]+\/edit$/, permission: "admin.panel.access" },
  { pattern: /^\/admin\/departments\/[^/]+$/, permission: "admin.panel.access" },
  { pattern: /^\/admin\/roles\/[^/]+\/edit$/, permission: "roles.edit" },
  { pattern: /^\/admin\/roles\/[^/]+$/, permission: "roles.view" },
  { pattern: /^\/admin\/members\/[^/]+\/edit$/, permission: "users.edit" },
  { pattern: /^\/admin\/members\/[^/]+$/, permission: "users.view" },
  { pattern: /^\/admin\/oauth-apps\/[^/]+\/edit$/, permission: "oauth_apps.edit" },
  { pattern: /^\/admin\/oauth-apps\/[^/]+$/, permission: "oauth_apps.view" },
  { pattern: /^\/admin\/badges\/[^/]+\/edit$/, permission: "badges.edit" },
  { pattern: /^\/admin\/recognitions\/[^/]+\/edit$/, permission: "recognitions.create" },
  { pattern: /^\/admin\/certificates\/[^/]+\/edit$/, permission: "certificates.create" },
  {
    pattern: /^\/admin\/certificate-templates\/[^/]+\/edit$/,
    permission: "certificate_templates.edit",
  },
  { pattern: /^\/docs(\/.*)?$/, permission: "docs.view" },
];

/**
 * Resolve whether a permission is granted given a permission set.
 *
 * Wildcard resolution order (mirrors backend):
 * 1. Destructive permission â†’ exact match only, no wildcards
 * 2. "*" in set â†’ true
 * 3. Exact match â†’ true
 * 4. "resource.*" in set â†’ true
 * 5. "*.action" in set â†’ true
 * 6. false
 */
export function resolvePermission(permission: string, permissionSet: string[]): boolean {
  const set = new Set(permissionSet);

  // 1. Exact match always wins (even for destructive)
  if (set.has(permission)) return true;

  // 2. Destructive permissions require exact match â€” no wildcard expansion
  if (DESTRUCTIVE_PERMISSIONS.has(permission)) {
    return false;
  }

  // 3. "*" grants all non-destructive permissions
  if (set.has("*")) return true;

  // 4. "resource.*" in set (e.g. "users.*" covers "users.edit")
  const dotIndex = permission.indexOf(".");
  if (dotIndex !== -1) {
    const resource = permission.substring(0, dotIndex);
    const action = permission.substring(dotIndex + 1);

    if (set.has(`${resource}.*`)) return true;

    // 5. "*.action" in set (e.g. "*.view" covers "users.view")
    if (set.has(`*.${action}`)) return true;
  }

  return false;
}

/**
 * Get the required permission for a given pathname.
 * Returns null if the route is not in the map (public route).
 */
export function getRoutePermission(pathname: string): string | "authenticated" | null {
  // Check static routes first
  if (pathname in ROUTE_PERMISSIONS) {
    return ROUTE_PERMISSIONS[pathname];
  }

  // Check dynamic route patterns
  for (const { pattern, permission } of DYNAMIC_ROUTE_PERMISSIONS) {
    if (pattern.test(pathname)) {
      return permission;
    }
  }

  return null;
}
