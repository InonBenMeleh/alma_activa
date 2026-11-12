import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthPanel } from "@/components/auth/auth-panel";
import { isEmailPasswordEnabled, isGoogleConfigured } from "@/lib/auth";
import { safeNextPath } from "@/lib/safe-redirect";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Alma Activa with Google to check out faster and track your orders.",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: false },
};

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function LoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const next = safeNextPath(typeof params.next === "string" ? params.next : undefined);
  const error = typeof params.error === "string" ? "Sign-in didn't complete. Please try again." : null;

  const session = await getSession();
  if (session) redirect(next);

  return (
    <div className="container section" style={{ paddingTop: 40 }}>
      <AuthPanel next={next} googleEnabled={isGoogleConfigured} emailEnabled={isEmailPasswordEnabled} initialError={error} />
    </div>
  );
}
