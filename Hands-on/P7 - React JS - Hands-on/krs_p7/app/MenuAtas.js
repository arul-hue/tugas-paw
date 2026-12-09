"use client";

// Menu atas: tampil di setiap halaman dan selalu menampilkan total SKS.
import Link from "next/link";
import { useKrs } from "./KrsProvider";

export default function MenuAtas() {
  const { total } = useKrs();

  return (
    <nav
      style={{
        display: "flex",
        gap: 16,
        alignItems: "center",
        borderBottom: "2px solid var(--utama)",
        paddingBottom: 8,
        marginBottom: 16,
      }}
    >
      <Link href="/">Beranda</Link>
      <Link href="/krs">KRS</Link>
      <Link href="/ringkas">Ringkas AI</Link>
      <span style={{ marginLeft: "auto" }}>
        <strong>Total: {total} SKS</strong>
      </span>
    </nav>
  );
}
