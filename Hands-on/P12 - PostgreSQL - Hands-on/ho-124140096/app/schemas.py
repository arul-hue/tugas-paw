"""Model Pydantic untuk validasi request dan response."""

from pydantic import BaseModel, ConfigDict, Field


class MatkulIn(BaseModel):
    """Data yang masuk dari pengguna; divalidasi Pydantic."""

    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(MatkulIn):
    """Data yang keluar; menambah id yang dibuat database."""

    id: int

    # Supaya Pydantic bisa membaca objek ORM (Matkul), bukan hanya dict
    model_config = ConfigDict(from_attributes=True)