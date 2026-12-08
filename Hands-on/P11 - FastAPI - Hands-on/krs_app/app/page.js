import Link from "next/link";

export default function Home() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 24 }}>
      <h1>Tugas P11 — FastAPI + Next.js</h1>
      <p style={{ marginTop: 8 }}>
        Halaman ini adalah sisi client (Next.js). Data mata kuliah diambil dari
        API FastAPI di <code>http://localhost:8000</code>.
      </p>
      <p style={{ marginTop: 16 }}>
        <Link
          href="/krs"
          style={{ color: "royalblue", textDecoration: "underline" }}
        >
          Buka halaman KRS
        </Link>
      </p>
    </main>
  );
}
