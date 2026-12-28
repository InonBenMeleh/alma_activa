"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Mark } from "@/components/brand/logo";
import { authClient } from "@/lib/auth-client";
import styles from "./auth-panel.module.css";

type Props = {
  next: string;
  googleEnabled: boolean;
  emailEnabled: boolean;
  initialError?: string | null;
};

export function AuthPanel({ next, googleEnabled, emailEnabled, initialError = null }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [showEmail, setShowEmail] = useState(!googleEnabled);
  const [busy, setBusy] = useState<"google" | "email" | null>(null);
  const [error, setError] = useState<string | null>(initialError);

  const continueWithGoogle = async () => {
    setError(null);
    setBusy("google");
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: next });
    if (error) {
      setError(error.message ?? "Google sign-in failed. Please try again.");
      setBusy(null);
    }
    // On success the browser is redirected to Google.
  };

  const submitEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setBusy("email");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "").trim();

    const { error } =
      mode === "signup"
        ? await authClient.signUp.email({ email, password, name: name || email.split("@")[0] })
        : await authClient.signIn.email({ email, password });

    if (error) {
      setError(error.message ?? "Something went wrong. Please try again.");
      setBusy(null);
      return;
    }
    router.replace(next);
    router.refresh();
  };

  return (
    <div className={styles.panel}>
      <Mark className={styles.mark} />
      <h1 className={styles.title}>{mode === "signup" ? "Create your account" : "Sign in to Alma Activa"}</h1>
      <p className={styles.subtitle}>Check out faster and keep every order in one place.</p>

      {error ? (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      ) : null}

      {googleEnabled ? (
        <button type="button" className={`btn btn-primary btn-block ${styles.google}`} onClick={continueWithGoogle} disabled={busy !== null} data-needs-launch>
          {busy === "google" ? "Redirecting to Google…" : "Continue with Google"}
        </button>
      ) : (
        <p className="notice notice-warning">
          Google sign-in isn&apos;t configured yet. Add <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> to
          enable it.
        </p>
      )}

      {emailEnabled ? (
        showEmail ? (
          <>
            {googleEnabled ? <div className={styles.divider}>or use your email</div> : null}
            <form className={styles.form} onSubmit={submitEmail}>
              {mode === "signup" ? (
                <label className={styles.field}>
                  <span>Name</span>
                  <input name="name" type="text" autoComplete="name" placeholder="Your name" />
                </label>
              ) : null}
              <label className={styles.field}>
                <span>Email</span>
                <input name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
              </label>
              <label className={styles.field}>
                <span>Password</span>
                <input
                  name="password"
                  type="password"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  required
                  minLength={8}
                  placeholder="At least 8 characters"
                />
              </label>
              <button type="submit" className="btn btn-outline btn-block" disabled={busy !== null} data-needs-launch>
                {busy === "email" ? "One moment…" : mode === "signup" ? "Create account" : "Sign in with email"}
              </button>
            </form>
            <p className={styles.switch}>
              {mode === "signup" ? "Already have an account?" : "New to Alma Activa?"}{" "}
              <button type="button" onClick={() => setMode(mode === "signup" ? "signin" : "signup")}>
                {mode === "signup" ? "Sign in" : "Create an account"}
              </button>
            </p>
          </>
        ) : (
          <button type="button" className={styles.emailToggle} onClick={() => setShowEmail(true)}>
            Use email instead
          </button>
        )
      ) : null}

      <p className={styles.fineprint}>By continuing you agree to receive order updates by email. We never share your details.</p>
    </div>
  );
}
