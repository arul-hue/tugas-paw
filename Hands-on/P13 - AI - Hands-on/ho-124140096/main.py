"""API Ringkas pengumuman dengan model bahasa.

Tingkat 1 (mode tiruan) membalas contoh tetap tanpa memanggil model.
Tingkat 2 (mode sungguhan) memanggil LLM lewat HTTP dan memvalidasi
keluarannya dengan Pydantic; bila tidak valid, balas 502.
"""

import os
from typing import Literal

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ValidationError

load_dotenv()

MODE = os.environ.get("LLM_MODE", "tiruan")
BASE_URL = os.environ.get("LLM_BASE_URL", "http://localhost:11434/v1")
NAMA_MODEL = os.environ.get("LLM_MODEL", "llama3.2")
KUNCI = os.environ.get("LLM_API_KEY", "")

# A = digit terakhir NIM 124140096 -> 6
A = 6
PANJANG_MAKS = 4000 + 100 * A  # 4600

app = FastAPI(title="API Ringkas")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:3003",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)


# TODO 1: kontrak 
class TeksIn(BaseModel):
    """Masukan: teks pengumuman yang akan diringkas."""

    teks: str = Field(min_length=50, max_length=PANJANG_MAKS)


class Ringkasan(BaseModel):
    """Keluaran terstruktur: 1 sampai 3 poin dengan kategori terbatas."""

    poin: list[str] = Field(min_length=1, max_length=3)
    kategori: Literal["akademik", "kegiatan", "beasiswa", "umum"]


# TODO 2: panggil model 
async def tanya_llm(sistem: str, isi: str) -> str:
    """Mengirim dua pesan (sistem + pengguna) ke LLM, mengembalikan teks mentah."""
    # TODO 2 diisi pada commit berikutnya
    raise NotImplementedError


@app.post("/ringkas", response_model=Ringkasan, tags=["Ringkas"])
async def ringkas(data: TeksIn):
    """Meringkas pengumuman menjadi poin-poin terstruktur."""
    if MODE == "tiruan":
        # Mode tiruan: balasan tetap, tanpa memanggil model.
        return Ringkasan(
            poin=[
                "Pengumuman berisi informasi penting bagi mahasiswa.",
                "Batas waktu dan tempat pelaksanaan perlu diperhatikan.",
                "Hubungi pihak terkait bila ada hal yang belum jelas.",
            ],
            kategori="umum",
        )

    raise HTTPException(status_code=501, detail="Mode sungguhan belum diisi")


@app.get("/", tags=["Beranda"])
def beranda():
    return {"pesan": "API Ringkas berjalan", "mode": MODE, "panjang_maks": PANJANG_MAKS}