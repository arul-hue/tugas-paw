"use client";

// A = 6 → 3 + (A mod 3) = 3 kartu · B = 9 → batas 20 + 9 = 29 SKS
import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";
import { useKrs } from "./KrsProvider";

const API = "http://localhost:8000";
const JUMLAH_KARTU = 3;
const BATAS_SKS = 29;

export default function Beranda() {
  const [data, setData] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  // total dan aksi ambil berasal dari Context, bukan state lokal
  const { diambil, kirim, total } = useKrs();

  useEffect(() => {
    let batal = false;

    async function muat() {
      try {
        const res = await fetch(`${API}/matkul`);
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
      batal = true;
    };
  }, []);

  function ambil(m) {
    kirim({ type: "ambil", matkul: m });
  }

  return (
    <main>
      <h1>Mata kuliah</h1>

      <p>
        <strong>Total: {total} SKS</strong> (batas {BATAS_SKS} SKS) ·{" "}
        {diambil.length} mata kuliah diambil
      </p>

      {total > BATAS_SKS && <p role="alert">Batas SKS tercapai</p>}

      {memuat && <p>Memuat mata kuliah...</p>}

      {galat && <p role="alert">{galat}</p>}

      {!memuat &&
        !galat &&
        data.slice(0, JUMLAH_KARTU).map((m) => (
          <div key={m.kode} style={{ marginBottom: 16 }}>
            <KartuMatkul kode={m.kode} nama={m.nama} sks={m.sks} />
            <button
              onClick={() => ambil(m)}
              disabled={total + m.sks > BATAS_SKS}
              style={{ marginTop: 8 }}
            >
              Ambil mata kuliah
            </button>
          </div>
        ))}
    </main>
  );
}
