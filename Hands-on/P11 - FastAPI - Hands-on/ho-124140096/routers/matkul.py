"""Endpoint /matkul dipindahkan ke sini memakai APIRouter.

APIRouter = "potongan aplikasi" yang bisa ditempel ke app utama.
Dengan prefix="/matkul", semua alamat di bawah otomatis diawali /matkul.
"""

from fastapi import APIRouter, Depends, Header, HTTPException

from schemas import MatkulIn, MatkulOut, DATA, BATAS_BAWAAN

router = APIRouter(prefix="/matkul", tags=["Mata kuliah"])

# Kunci rahasia untuk operasi yang mengubah data (POST/PUT/DELETE).
# Format sesuai lembar: rahasia-NIM
KUNCI = "rahasia-124140096"


def wajib_kunci(x_kunci: str | None = Header(default=None)):
    """Dependency: pemanggil WAJIB mengirim header X-Kunci yang benar.

    Bila tidak dikirim atau salah -> 401 Unauthorized.
    Dipakai hanya pada endpoint yang mengubah data.
    """
    if x_kunci != KUNCI:
        raise HTTPException(
            status_code=401,
            detail="Header X-Kunci tidak ada atau salah",
        )


@router.get("", response_model=list[MatkulOut])
def daftar(sks: int | None = None, batas: int = BATAS_BAWAAN):
    """Daftar mata kuliah. Query `sks` opsional untuk menyaring.

    `batas` bawaan = 5 + A = 11 (A = digit terakhir NIM).
    """
    hasil = [m for m in DATA if sks is None or m["sks"] == sks]
    return hasil[:batas]


@router.get("/{kode}", response_model=MatkulOut)
def detail(kode: str):
    """Satu mata kuliah berdasarkan kode; 404 bila tidak ada."""
    for m in DATA:
        if m["kode"] == kode:
            return m
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")


@router.post(
    "",
    response_model=MatkulOut,
    status_code=201,
    dependencies=[Depends(wajib_kunci)],
)
def tambah(m: MatkulIn):
    """Tambah mata kuliah baru (201). Kode duplikat ditolak 409."""
    if any(x["kode"] == m.kode for x in DATA):
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")
    baru = {"id": max((x["id"] for x in DATA), default=0) + 1, **m.model_dump()}
    DATA.append(baru)
    return baru


@router.put("/{kode}", response_model=MatkulOut, dependencies=[Depends(wajib_kunci)])
def ubah(kode: str, m: MatkulIn):
    """Ubah seluruh data mata kuliah; 404 bila kode tidak ada."""
    for i, x in enumerate(DATA):
        if x["kode"] == kode:
            DATA[i] = {"id": x["id"], **m.model_dump()}
            return DATA[i]
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")


@router.delete("/{kode}", status_code=204, dependencies=[Depends(wajib_kunci)])
def hapus(kode: str):
    """Hapus mata kuliah (204); 404 bila kode tidak ada."""
    for i, x in enumerate(DATA):
        if x["kode"] == kode:
            DATA.pop(i)
            return
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")