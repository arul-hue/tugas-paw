from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .database import get_db
from .models import Matkul
from .schemas import MatkulIn, MatkulOut

app = FastAPI(title="API KRS dengan PostgreSQL")

# --- CORS: izinkan halaman Next.js memanggil API ini ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Tipe singkat untuk dependency sesi database
DB = Annotated[Session, Depends(get_db)]


@app.get("/", tags=["Beranda"])
def beranda():
    return {"pesan": "API KRS dengan PostgreSQL berjalan"}


# ---------------- GET /matkul ----------------
@app.get("/matkul", response_model=list[MatkulOut], tags=["Mata kuliah"])
def daftar(db: DB, sks: int | None = None):
    """Daftar mata kuliah, opsional disaring berdasarkan SKS."""
    query = select(Matkul).order_by(Matkul.kode)
    if sks is not None:
        query = query.where(Matkul.sks == sks)
    return db.scalars(query).all()


# ---------------- GET /matkul/{kode} ----------------
@app.get("/matkul/{kode}", response_model=MatkulOut, tags=["Mata kuliah"])
def detail(kode: str, db: DB):
    """Satu mata kuliah berdasarkan kode; 404 bila tidak ada."""
    m = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if m is None:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
    return m


# ---------------- POST /matkul ----------------
@app.post("/matkul", response_model=MatkulOut, status_code=201, tags=["Mata kuliah"])
def tambah(m: MatkulIn, db: DB):
    """Tambah mata kuliah baru (201). Kode duplikat ditolak 409."""
    # Cek dulu supaya pesannya jelas
    if db.scalar(select(Matkul).where(Matkul.kode == m.kode)):
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")

    baru = Matkul(**m.model_dump())
    db.add(baru)
    try:
        db.commit()
    except IntegrityError:
        # Jaring pengaman: constraint UNIQUE di database tetap menolak
        db.rollback()
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")

    db.refresh(baru)
    return baru


# ---------------- PUT /matkul/{kode} (Pengayaan) ----------------
@app.put("/matkul/{kode}", response_model=MatkulOut, tags=["Mata kuliah"])
def ubah(kode: str, m: MatkulIn, db: DB):
    """Ubah seluruh data mata kuliah; 404 bila kode tidak ada."""
    lama = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if lama is None:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

    lama.kode = m.kode
    lama.nama = m.nama
    lama.sks = m.sks
    lama.deskripsi = m.deskripsi

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")

    db.refresh(lama)
    return lama


# ---------------- DELETE /matkul/{kode} (Pengayaan) ----------------
@app.delete("/matkul/{kode}", status_code=204, tags=["Mata kuliah"])
def hapus(kode: str, db: DB):
    """Hapus mata kuliah (204); 404 bila kode tidak ada."""
    m = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if m is None:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

    db.delete(m)
    db.commit()
    return None