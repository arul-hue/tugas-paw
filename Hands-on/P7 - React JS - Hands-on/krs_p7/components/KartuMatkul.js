// TODO 1.1: komponen KartuMatkul({ kode, nama, sks }) berupa <article> bergaya kartu.module.css
// Komponen kartu satu mata kuliah.
// Menerima props kode, nama, dan sks dari komponen induk.
import Link from "next/link";
import gaya from "./kartu.module.css";

export default function KartuMatkul({ kode, nama, sks }) {
  return (
    <article className={gaya.kartu}>
      <h3 className={gaya.judul}>
        {/* nama di kartu menjadi Link ke halaman detail */}
        <Link href={`/matkul/${kode}`}>{nama}</Link>
      </h3>
      <p className={gaya.meta}>
        {kode} · {sks} SKS
      </p>
    </article>
  );
}
