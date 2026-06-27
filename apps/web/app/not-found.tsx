import Link from "next/link";

export default function NotFound() {
  return (
    <div className="site-page" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
      <div style={{ textAlign: "center", padding: "2rem" }}>
        <h1 style={{ fontSize: "3rem", fontWeight: 700, marginBottom: "0.5rem" }}>404</h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
          Page not found
        </p>
        <Link href="/" className="site-btn site-btn-primary">
          Back to home
        </Link>
      </div>
    </div>
  );
}
