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