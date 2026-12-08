"""Model (skema) Pydantic dan data sementara.

Dipisah dari main.py dan routers/ agar bisa diimpor keduanya
tanpa terjadi impor melingkar (circular import).
"""

from pydantic import BaseModel, Field

# TODO 1 selesai: batas bawaan = 5 + A, A = digit terakhir NIM 124140096 = 6
BATAS_BAWAAN = 11

# Data sementara di memori (P12 memindahkannya ke PostgreSQL).
DATA: list[dict] = [
    {"id": 1, "kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"id": 2, "kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"id": 3, "kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"id": 4, "kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]


class MatkulIn(BaseModel):
    """Data yang masuk dari pengguna; divalidasi Pydantic."""

    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)


class MatkulOut(MatkulIn):
    """Data yang keluar; menambah id yang dibuat server."""

    id: int