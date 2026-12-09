"use client";

// Halaman KRS: daftar mata kuliah dalam tabel + formulir terkendali.
// Data masih dari /matkul.json; di P11 alamatnya diganti ke API FastAPI.
import { useEffect, useState } from "react";

export default function Krs() {
  const [data, setData] = useState([]);
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");
  const [pesanKode, setPesanKode] = useState("");
  const [pesanNama, setPesanNama] = useState("");
  const [pesanSks, setPesanSks] = useState("");
  const [pesanSukses, setPesanSukses] = useState("");

  useEffect(() => {
    fetch("/matkul.json")
      .then((res) => res.json())
      .then(setData)
      .catch(() => setData([]));
  }, []);

  // Validasi di browser: cepat, tapi BUKAN pengaman terakhir
  function kirim(e) {
    e.preventDefault();
    setPesanKode("");
    setPesanNama("");
    setPesanSks("");
    setPesanSukses("");

    let sah = true;

    if (!/^IF\d{2}-\d{5}$/.test(kode)) {
      setPesanKode("Kode harus berpola IF00-00000.");
      sah = false;
    } else if (data.some((m) => m.kode === kode)) {
      setPesanKode("Kode mata kuliah sudah ada.");
      sah = false;
    }

    if (nama.trim().length < 3) {
      setPesanNama("Nama minimal 3 huruf.");
      sah = false;
    }

    const angka = Number(sks);
    if (!Number.isInteger(angka) || angka < 1 || angka > 6) {
      setPesanSks("SKS harus bilangan bulat 1 sampai 6.");
      sah = false;
    }

    if (!sah) return;

    setData([...data, { kode, nama, sks: angka }]);
    setPesanSukses("Mata kuliah berhasil ditambahkan.");
    setKode("");
    setNama("");
    setSks("");
  }

  return (
    <main>
      <h1>Kartu Rencana Studi</h1>

      <h2>Daftar mata kuliah</h2>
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
            <p role="alert" style={galat}>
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
            <p role="alert" style={galat}>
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
            <p role="alert" style={galat}>
              {pesanSks}
            </p>
          )}
        </div>

        <button type="submit">Simpan</button>
        {pesanSukses && <p role="status">{pesanSukses}</p>}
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
const galat = { color: "#8C1515", fontSize: 14, marginTop: 4 };
