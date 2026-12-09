# TODO selesai: class Matkul(Base) untuk tabel matkul: id, kode, nama, sks
from sqlalchemy import String, Integer
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


class Matkul(Base):
    """Memetakan tabel `matkul` di PostgreSQL menjadi class Python."""

    __tablename__ = "matkul"

    id: Mapped[int] = mapped_column(primary_key=True)
    kode: Mapped[str] = mapped_column(String(12), unique=True, nullable=False)
    nama: Mapped[str] = mapped_column(nullable=False)
    sks: Mapped[int] = mapped_column(Integer, nullable=False)

    # Kolom baru (Bagian 3 no. 2) — boleh kosong
    deskripsi: Mapped[str | None] = mapped_column(nullable=True)