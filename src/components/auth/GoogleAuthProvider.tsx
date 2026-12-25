import { GoogleOAuthProvider } from "@react-oauth/google";
import type { ReactNode } from "react";
import { GOOGLE_CLIENT_ID } from "@/lib/social-auth";

/** Loads Google's sign-in script only when Google sign-in is set up. */
export function GoogleAuthProvider({ children }: { children: ReactNode }) {
  if (!GOOGLE_CLIENT_ID) return children;
  return <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>{children}</GoogleOAuthProvider>;
}
