import sys

from sqlalchemy import select

from app.database import Session, engine
from app.models import Matkul


def cetak_sks_tiga(db):
    """no. 2 — semua mata kuliah ber-SKS 3, diurutkan berdasarkan nama."""
    hasil = db.scalars(
        select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    ).all()

    print(f"\n== Mata kuliah ber-SKS 3, urut nama ({len(hasil)} baris) ==")
    for m in hasil:
        print(f"  {m.kode}  {m.nama:<32} {m.sks} SKS")


def tambah_matkul(db, dengan_commit=True):
    """no. 3 dan no. 4 — menambah satu mata kuliah baru.

    `dengan_commit=False` meniru percobaan menghapus db.commit().
    """
    kode = "IF25-21999"

    # Hindari galat UNIQUE kalau dijalankan berulang
    sudah = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if sudah:
        print(f"\n== Tambah matkul ==\n  {kode} sudah ada (id={sudah.id}), dilewati.")
    else:
        baru = Matkul(kode=kode, nama="Sistem Tertanam", sks=3)
        db.add(baru)
        print(f"\n== Tambah matkul ==\n  db.add({kode}) dipanggil")

        if dengan_commit:
            db.commit()          # <- menyimpan permanen ke database
            db.refresh(baru)
            print(f"  db.commit() dipanggil -> tersimpan dengan id={baru.id}")
        else:
            print("  db.commit() DIHAPUS -> perubahan hanya ada di sesi ini")

    # Periksa: apakah data benar-benar ada di database?
    # Sesi BARU, supaya yang dibaca benar-benar isi tabel, bukan cache sesi lama.
    with Session(engine) as sesi_baru:
        ada = sesi_baru.scalar(select(Matkul).where(Matkul.kode == kode))
        if ada:
            print(f"  Dicek dari sesi baru: ADA (id={ada.id})")
        else:
            print("  Dicek dari sesi baru: TIDAK ADA")


def main():
    tanpa_commit = len(sys.argv) > 1 and sys.argv[1] == "tanpa"

    with Session(engine) as db:
        cetak_sks_tiga(db)
        tambah_matkul(db, dengan_commit=not tanpa_commit)

    if tanpa_commit:
        print(
            "\nCatatan: karena db.commit() dihapus, perubahan tidak pernah\n"
            "dikirim permanen. Saat sesi ditutup, SQLAlchemy melakukan rollback\n"
            "sehingga baris itu hilang dari tabel."
        )


if __name__ == "__main__":
    main()