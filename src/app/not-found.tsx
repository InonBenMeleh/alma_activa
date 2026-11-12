import Link from "next/link";
import { Mark } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <div className="container section" style={{ display: "grid", justifyItems: "center", gap: 16, textAlign: "center" }}>
      <Mark style={{ width: 56, height: 56 }} title="Alma Activa" />
      <p className="eyebrow">404</p>
      <h1 className="page-title">This page drifted away.</h1>
      <p className="muted">The link may be old, or the page has moved.</p>
      <Link href="/shop" className="btn btn-primary">
        Shop the collection
      </Link>
    </div>
  );
}
