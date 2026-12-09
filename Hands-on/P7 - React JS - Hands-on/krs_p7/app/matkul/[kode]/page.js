// Halaman detail mata kuliah. Folder [kode] membuat URL dinamis:
// /matkul/IF25-22014 → kode = "IF25-22014"
// Datanya sekarang diambil dari API FastAPI P11, bukan dari /matkul.json.
import Link from "next/link";

const API = "http://localhost:8000";

export default async function DetailMatkul({ params }) {
  // Next.js 16: params berupa Promise, jadi harus di-await
  const { kode } = await params;

  const res = await fetch(`${API}/matkul/${kode}`, { cache: "no-store" });

  // API membalas 404 bila kode tidak ada
  if (!res.ok) {
    return (
      <main>
        <h1>Mata kuliah tidak ditemukan</h1>
        <p>Kode: {kode}</p>
        <Link href="/">← Kembali ke daftar</Link>
      </main>
    );
  }

  const matkul = await res.json();

  return (
    <main>
      <h1>{matkul.nama}</h1>
      <p>Kode: {matkul.kode}</p>
      <p>SKS: {matkul.sks}</p>
      <Link href="/">← Kembali ke daftar</Link>
    </main>
  );
}
