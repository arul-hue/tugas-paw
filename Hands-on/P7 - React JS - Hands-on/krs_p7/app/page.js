"use client";

// TODO 2: tombol Ambil mata kuliah, total SKS di atas, batas 20 + B SKS
// TODO 3: ganti array tetap dengan data dari /matkul.json (useEffect, memuat, gagal)
// A = 6 → 3 + (A mod 3) = 3 kartu · B = 9 → batas 20 + 9 = 29 SKS
import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const JUMLAH_KARTU = 3; // 3 + (A mod 3)
const BATAS_SKS = 29; // 20 + B

export default function Beranda() {
  // --- data dari server ---
  const [data, setData] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  // --- mata kuliah yang sudah diambil ---
  const [diambil, setDiambil] = useState([]);

  // hitung total SKS setiap render (data sedikit, jadi belum perlu useMemo)
  const total = diambil.reduce((a, m) => a + m.sks, 0);

  // TODO 3: ambil data dari /matkul.json lewat useEffect
  useEffect(() => {
    let batal = false;

    async function muat() {
      try {
        const res = await fetch("/matkul.json");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!batal) setData(json);
      } catch (err) {
        if (!batal) setGalat("Gagal memuat mata kuliah. Coba lagi nanti.");
      } finally {
        if (!batal) setMemuat(false);
      }
    }

    muat();
    return () => {
      batal = true; // jangan setState kalau komponen sudah dilepas
    };
  }, []);

  // TODO 2: tambahkan kartu ke daftar ambil
  function ambil(m) {
    setDiambil([...diambil, m]);
  }

  return (
    <main>
      <h1>Mata kuliah</h1>

      <p>
        <strong>Total: {total} SKS</strong> (batas {BATAS_SKS} SKS)
      </p>

      {total > BATAS_SKS && <p role="alert">Batas SKS tercapai</p>}

      {memuat && <p>Memuat mata kuliah...</p>}

      {galat && <p role="alert">{galat}</p>}

      {!memuat &&
        !galat &&
        data.slice(0, JUMLAH_KARTU).map((m) => (
          <div key={m.kode}>
            <KartuMatkul kode={m.kode} nama={m.nama} sks={m.sks} />
            <button
              onClick={() => ambil(m)}
              disabled={total + m.sks > BATAS_SKS}
            >
              Ambil mata kuliah
            </button>
          </div>
        ))}
    </main>
  );
}
