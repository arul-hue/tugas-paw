// TODO 1.2: tampilkan 3 + (A mod 3) KartuMatkul dengan map dan key
import KartuMatkul from "../components/KartuMatkul";

const matkul = [
  { kode: "IF25-22014", nama: "Pengembangan Aplikasi Web", sks: 3 },
  { kode: "IF25-22017", nama: "Pengembangan Aplikasi Mobile", sks: 3 },
  { kode: "IF25-21012", nama: "Basis Data", sks: 3 },
];

const JUMLAH_KARTU = 3; // 3 + (A mod 3), A = 6

export default function Beranda() {
  return (
    <main>
      <h1>Mata kuliah</h1>

      {matkul.slice(0, JUMLAH_KARTU).map((m) => (
        <KartuMatkul key={m.kode} kode={m.kode} nama={m.nama} sks={m.sks} />
      ))}
    </main>
  );
}

// TODO 2: tombol Ambil mata kuliah, total SKS di atas, batas 20 + B SKS (butuh "use client")
// TODO 3: ganti array tetap dengan data dari /matkul.json (useEffect, teks memuat, pesan gagal)
