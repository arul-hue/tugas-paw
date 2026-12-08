"use client";

import { useEffect, useState } from "react";

// Halaman KRS P7 yang disambungkan ke API FastAPI P11.
const API = "http://localhost:8000";

export default function Krs() {
  // --- data daftar mata kuliah ---
  const [data, setData] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState(null);

  // --- isian formulir ---
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");
  const [sedangKirim, setSedangKirim] = useState(false);

  // --- pesan untuk pengguna ---
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanUmum, setPesanUmum] = useState("");

  // Ambil daftar dari API (GET /matkul)
  async function muatDaftar() {
    setMemuat(true);
    setGalat(null);
    try {
      const res = await fetch(`${API}/matkul`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData(await res.json());
    } catch (err) {
      setGalat(
        "Gagal memuat daftar. Pastikan API di http://localhost:8000 menyala.",
      );
    } finally {
      setMemuat(false);
    }
  }

  useEffect(() => {
    muatDaftar();
  }, []);

  // Kirim data baru (POST /matkul)
  async function kirim(e) {
    e.preventDefault();
    setPesanSukses("");
    setPesanUmum("");
    setSedangKirim(true);
    try {
      const res = await fetch(`${API}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kode, nama, sks: Number(sks) }),
      });

      if (!res.ok) {
        setPesanUmum(`Gagal menyimpan (kode ${res.status}).`);
        return;
      }

      // 201 Created
      setPesanSukses("Mata kuliah berhasil disimpan.");
      setKode("");
      setNama("");
      setSks("");
      await muatDaftar();
    } catch (err) {
      setPesanUmum("Tidak bisa menghubungi server. Pastikan API menyala.");
    } finally {
      setSedangKirim(false);
    }
  }

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 24 }}>
      <h1>Kartu Rencana Studi</h1>

      <section style={{ marginTop: 16 }}>
        <h2>Daftar mata kuliah</h2>

        {memuat && <p role="status">Memuat mata kuliah…</p>}

        {galat && (
          <p role="alert" style={{ color: "crimson" }}>
            {galat}
          </p>
        )}

        {!memuat && !galat && data.length === 0 && (
          <p>Belum ada mata kuliah. Tambahkan lewat formulir di bawah.</p>
        )}

        {!memuat && !galat && data.length > 0 && (
          <table
            style={{ borderCollapse: "collapse", width: "100%", marginTop: 8 }}
          >
            <thead>
              <tr>
                <th style={selJudul}>Kode</th>
                <th style={selJudul}>Nama</th>
                <th style={selJudul}>SKS</th>
              </tr>
            </thead>
            <tbody>
              {data.map((m) => (
                <tr key={m.kode}>
                  <td style={sel}>{m.kode}</td>
                  <td style={sel}>{m.nama}</td>
                  <td style={sel}>{m.sks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Tambah mata kuliah</h2>
        <form onSubmit={kirim}>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="kode">Kode (contoh: IF25-21030)</label>
            <br />
            <input
              id="kode"
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              style={isian}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label htmlFor="nama">Nama</label>
            <br />
            <input
              id="nama"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              style={isian}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label htmlFor="sks">SKS (1 sampai 6)</label>
            <br />
            <input
              id="sks"
              type="number"
              value={sks}
              onChange={(e) => setSks(e.target.value)}
              style={isian}
            />
          </div>

          <button type="submit" disabled={sedangKirim}>
            {sedangKirim ? "Menyimpan…" : "Simpan"}
          </button>

          {pesanUmum && (
            <p role="alert" style={{ color: "crimson" }}>
              {pesanUmum}
            </p>
          )}
          {pesanSukses && (
            <p role="status" style={{ color: "green" }}>
              {pesanSukses}
            </p>
          )}
        </form>
      </section>
    </main>
  );
}

const selJudul = {
  border: "1px solid #ccc",
  padding: "8px 12px",
  textAlign: "left",
  background: "#f3f3f3",
};
const sel = { border: "1px solid #ccc", padding: "8px 12px" };
const isian = { padding: 6, width: "100%", maxWidth: 360 };
