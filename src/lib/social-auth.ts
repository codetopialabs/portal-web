export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
export const GITHUB_CLIENT_ID = process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID;
export const HAS_SOCIAL_PROVIDERS = !!(GOOGLE_CLIENT_ID || GITHUB_CLIENT_ID);

const GITHUB_REQUEST_KEY = "codetopia_github_sign_in";

/**
 * Keep only addresses inside the portal, so a crafted link can't send people
 * to another site after they sign in.
 */
export function safeNextPath(next?: string | null): string | undefined {
  if (!next?.startsWith("/")) return undefined;
  try {
    const base = "https://portal.invalid";
    const url = new URL(next, base);
    if (url.origin !== base) return undefined;
    // Re-checked because "/..//evil.com" only becomes "//evil.com" once parsed.
    const path = `${url.pathname}${url.search}${url.hash}`;
    return path.startsWith("//") ? undefined : path;
  } catch {
    return undefined;
  }
}

/** GitHub sends everyone back to /login, whether they started there or on /signup. */
export function githubRedirectUri(): string {
  return `${window.location.origin}/login`;
}

/** Send the person to GitHub with a one-time value that must come back unchanged. */
export function startGithubSignIn(next?: string): void {
  if (!GITHUB_CLIENT_ID) return;
  const state = crypto.randomUUID();
  sessionStorage.setItem(GITHUB_REQUEST_KEY, JSON.stringify({ state, next }));
  const params = new URLSearchParams({
    client_id: GITHUB_CLIENT_ID,
    redirect_uri: githubRedirectUri(),
    scope: "user:email",
    state,
  });
  window.location.href = `https://github.com/login/oauth/authorize?${params}`;
}

/**
 * Check that a GitHub reply belongs to a sign-in started in this tab. Without
 * this, a link could sign someone in to another person's account. Each request
 * can be used once.
 */
export function finishGithubSignIn(
  returnedState?: string | null
): { valid: true; next?: string } | { valid: false } {
  const saved = sessionStorage.getItem(GITHUB_REQUEST_KEY);
  sessionStorage.removeItem(GITHUB_REQUEST_KEY);
  if (!saved || !returnedState) return { valid: false };
  try {
    const request = JSON.parse(saved) as { state?: string; next?: string };
    if (request.state !== returnedState) return { valid: false };
    return { valid: true, next: safeNextPath(request.next) };
  } catch {
    return { valid: false };
  }
}
