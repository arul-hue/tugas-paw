"use client";

// Halaman KRS: daftar mata kuliah dalam tabel + formulir terkendali.
// Data diambil dari API FastAPI P11 (bukan lagi /matkul.json).
import { useEffect, useState } from "react";

const API = "http://localhost:8000";

export default function Krs() {
  const [data, setData] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");
  const [pesanKode, setPesanKode] = useState("");
  const [pesanNama, setPesanNama] = useState("");
  const [pesanSks, setPesanSks] = useState("");
  const [pesanUmum, setPesanUmum] = useState("");
  const [pesanSukses, setPesanSukses] = useState("");
  const [sedangKirim, setSedangKirim] = useState(false);

  // GET /matkul
  async function muatDaftar() {
    setMemuat(true);
    setGalat("");
    try {
      const res = await fetch(`${API}/matkul`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData(await res.json());
    } catch (err) {
      setGalat("Gagal memuat daftar. Pastikan API di localhost:8000 menyala.");
    } finally {
      setMemuat(false);
    }
  }

  useEffect(() => {
    muatDaftar();
  }, []);

  function bersihkanPesan() {
    setPesanKode("");
    setPesanNama("");
    setPesanSks("");
    setPesanUmum("");
    setPesanSukses("");
  }

  // POST /matkul
  async function kirim(e) {
    e.preventDefault();
    bersihkanPesan();
    setSedangKirim(true);
    try {
      const res = await fetch(`${API}/matkul`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Kunci": "rahasia-124140096", // wajib sejak Pengayaan P11
        },
        body: JSON.stringify({ kode, nama, sks: Number(sks) }),
      });

      if (res.status === 422) {
        // FastAPI mengirim detail: array berisi loc dan msg
        const { detail } = await res.json();
        for (const d of detail) {
          const kolom = d.loc[d.loc.length - 1];
          if (kolom === "kode") setPesanKode(d.msg);
          else if (kolom === "nama") setPesanNama(d.msg);
          else if (kolom === "sks") setPesanSks(d.msg);
          else setPesanUmum(d.msg);
        }
        return;
      }

      if (res.status === 409) {
        const { detail } = await res.json();
        setPesanKode(detail);
        return;
      }

      if (res.status === 401) {
        setPesanUmum("Ditolak: header X-Kunci salah atau tidak ada.");
        return;
      }

      if (!res.ok) {
        setPesanUmum("Gagal menyimpan. Coba lagi.");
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
    <main>
      <h1>Kartu Rencana Studi</h1>

      <h2>Daftar mata kuliah</h2>

      {memuat && <p role="status">Memuat mata kuliah…</p>}

      {galat && (
        <p role="alert" style={galatTeks}>
          {galat}
        </p>
      )}

      {!memuat && !galat && (
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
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
          {pesanKode && (
            <p role="alert" style={galatTeks}>
              {pesanKode}
            </p>
          )}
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
          {pesanNama && (
            <p role="alert" style={galatTeks}>
              {pesanNama}
            </p>
          )}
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
          {pesanSks && (
            <p role="alert" style={galatTeks}>
              {pesanSks}
            </p>
          )}
        </div>

        <button type="submit" disabled={sedangKirim}>
          {sedangKirim ? "Menyimpan…" : "Simpan"}
        </button>

        {pesanUmum && (
          <p role="alert" style={galatTeks}>
            {pesanUmum}
          </p>
        )}
        {pesanSukses && (
          <p role="status" style={{ color: "green" }}>
            {pesanSukses}
          </p>
        )}
      </form>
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
const galatTeks = { color: "#8C1515", fontSize: 14, marginTop: 4 };
