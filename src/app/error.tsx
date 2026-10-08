"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container section" style={{ display: "grid", justifyItems: "center", gap: 16, textAlign: "center" }}>
      <p className="eyebrow">Something went wrong</p>
      <h1 className="page-title">We hit a wave.</h1>
      <p className="muted">Please try again — if it keeps happening, let us know.</p>
      <button type="button" className="btn btn-primary" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
