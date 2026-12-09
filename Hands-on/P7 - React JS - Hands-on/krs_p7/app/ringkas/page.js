"use client";

// Halaman Ringkas pengumuman dengan AI.
// Memanggil API P13 (POST /ringkas) yang membalas JSON terstruktur:
// { "poin": ["..."], "kategori": "akademik" }
import { useEffect, useRef, useState } from "react";

// Port 8013 supaya tidak bentrok dengan API P12 (8000)
const API = "http://localhost:8013";

// Perkiraan waktu tunggu, ditampilkan apa adanya ke pengguna
const PERKIRAAN_DETIK = 8;

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [detik, setDetik] = useState(0);
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState(null); // { poin: [], kategori: "" }
  const [poin, setPoin] = useState([]); // salinan yang bisa diedit
  const [kategori, setKategori] = useState("");
  const [statusUmpan, setStatusUmpan] = useState(""); // pesan setelah menekan tombol umpan balik

  // AbortController disimpan di ref supaya bisa dibatalkan dari tombol
  const pembatal = useRef(null);

  // Penghitung waktu selama menunggu
  useEffect(() => {
    if (!memuat) return;
    setDetik(0);
    const jam = setInterval(() => setDetik((d) => d + 1), 1000);
    return () => clearInterval(jam);
  }, [memuat]);

  // Bersihkan permintaan yang masih jalan bila pengguna pindah halaman
  useEffect(() => {
    return () => pembatal.current?.abort();
  }, []);

  async function ringkas(e) {
    e.preventDefault();
    setGalat("");
    setHasil(null);

    if (teks.trim().length < 50) {
      setGalat("Teks minimal 50 karakter. Saat ini " + teks.trim().length + ".");
      return;
    }

    const kontrol = new AbortController();
    pembatal.current = kontrol;
    setMemuat(true);

    try {
      const res = await fetch(`${API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: kontrol.signal, // <- inilah yang membuat tombol Batal bekerja
      });

      if (res.status === 422) {
        const isi = await res.json();
        setGalat(
          "Teks ditolak validasi: " +
            (isi.detail?.[0]?.msg ?? "panjang teks tidak sesuai"),
        );
        return;
      }

      if (res.status === 502) {
        setGalat(
          "AI gagal memberi jawaban yang bisa dipakai (502). " +
            "Coba ringkas ulang atau pendekkan teksnya.",
        );
        return;
      }

      if (res.status === 504) {
        setGalat("AI terlalu lama menjawab (504). Coba lagi sebentar.");
        return;
      }

      if (!res.ok) {
        setGalat(`Gagal meringkas (status ${res.status}).`);
        return;
      }

      const data = await res.json();
      setHasil(data);
      setPoin(data.poin);
      setKategori(data.kategori);
    } catch (err) {
      // AbortError muncul saat tombol Batal ditekan — bukan kegagalan
      if (err.name === "AbortError") {
        setGalat("Permintaan dibatalkan. Tidak ada data yang ditampilkan.");
        return;
      }
      // Gagal koneksi: server FastAPI mati
      setGalat(
        "Tidak bisa menghubungi server AI di localhost:8013. " +
          "Pastikan server FastAPI menyala.",
      );
    } finally {
      setMemuat(false);
      pembatal.current = null;
    }
  }

  function batalkan() {
    pembatal.current?.abort();
  }

  function ubahPoin(i, nilai) {
    setPoin((lama) => lama.map((p, j) => (j === i ? nilai : p)));
  }

  // Pengayaan: kirim umpan balik ke POST /umpan-balik (disimpan di PostgreSQL)
  async function kirimUmpan(berguna) {
    setStatusUmpan("Mengirim…");
    try {
      const res = await fetch(`${API}/umpan-balik`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ berguna, kategori, catatan: null }),
      });
      if (!res.ok) {
        setStatusUmpan("Gagal mengirim umpan balik (status " + res.status + ").");
        return;
      }
      setStatusUmpan(
        "Terima kasih, umpan balik tersimpan: " +
          (berguna ? "berguna" : "tidak berguna") +
          ".",
      );
    } catch {
      setStatusUmpan("Tidak bisa mengirim umpan balik. Server AI mati?");
    }
  }

  return (
    <main>
      <h1>Ringkas pengumuman</h1>
      <p style={{ fontSize: 14, color: "#555" }}>
        Tempel teks pengumuman (minimal 50 karakter). Hasil ringkasan dibuat
        oleh AI dan <strong>tetap bisa kamu sunting</strong> sebelum dipakai.
      </p>

      <form onSubmit={ringkas}>
        <label htmlFor="teks">Teks pengumuman</label>
        <br />
        <textarea
          id="teks"
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          rows={8}
          style={{ width: "100%", maxWidth: 720, padding: 8 }}
          disabled={memuat}
        />
        <p style={{ fontSize: 13, color: "#666" }}>
          {teks.trim().length} karakter
        </p>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {/* Tombol Ringkas MATI saat memuat */}
          <button type="submit" disabled={memuat}>
            {memuat ? "Meringkas…" : "Ringkas"}
          </button>

          {/* Tombol Batal hanya muncul saat memuat */}
          {memuat && (
            <button type="button" onClick={batalkan}>
              Batal
            </button>
          )}
        </div>
      </form>

      {/* Teks status dengan perkiraan waktu */}
      {memuat && (
        <p role="status" style={{ color: "#555" }}>
          Menunggu jawaban AI… {detik} detik (perkiraan {PERKIRAAN_DETIK} detik).
        </p>
      )}

      {galat && <p role="alert">{galat}</p>}

      {/* Hasil: berlabel "Dibuat AI" dan bisa diedit */}
      {hasil && (
        <section style={kotakHasil}>
          <p style={{ marginTop: 0 }}>
            <span style={labelAi}>Dibuat AI</span>{" "}
            <span style={{ fontSize: 13, color: "#666" }}>
              Kategori: <strong>{hasil.kategori}</strong>
            </span>
          </p>
          <p style={{ fontSize: 13, color: "#666", marginTop: 0 }}>
            Periksa dan sunting sebelum dipakai. Hasil AI bisa salah.
          </p>

          {poin.map((p, i) => (
            <div key={i} style={{ marginBottom: 8 }}>
              <label htmlFor={`poin-${i}`}>Poin {i + 1}</label>
              <br />
              <textarea
                id={`poin-${i}`}
                value={p}
                onChange={(e) => ubahPoin(i, e.target.value)}
                rows={2}
                style={{ width: "100%", maxWidth: 720, padding: 8 }}
              />
            </div>
          ))}

          <label htmlFor="kategori">Kategori</label>
          <br />
          <select
            id="kategori"
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            style={{ padding: 6 }}
          >
            <option value="akademik">akademik</option>
            <option value="kegiatan">kegiatan</option>
            <option value="beasiswa">beasiswa</option>
            <option value="umum">umum</option>
          </select>

          {/* Pengayaan: umpan balik berguna / tidak berguna */}
          <div style={{ marginTop: 16, paddingTop: 12, borderTop: "1px dashed #ccc" }}>
            <p style={{ margin: "0 0 8px", fontSize: 13, color: "#666" }}>
              Apakah ringkasan ini berguna?
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" onClick={() => kirimUmpan(true)}>
                Berguna
              </button>
              <button type="button" onClick={() => kirimUmpan(false)}>
                Tidak berguna
              </button>
            </div>
            {statusUmpan && (
              <p role="status" style={{ fontSize: 13, marginBottom: 0 }}>
                {statusUmpan}
              </p>
            )}
          </div>
        </section>
      )}
    </main>
  );
}

const kotakHasil = {
  marginTop: 20,
  padding: 16,
  border: "1px solid var(--utama)",
  borderRadius: 8,
  background: "#fffaf2",
  color: "#111",
};

const labelAi = {
  background: "var(--utama)",
  color: "white",
  fontSize: 12,
  padding: "2px 8px",
  borderRadius: 10,
};
