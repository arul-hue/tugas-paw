from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware 
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")

app.add_middleware(                                         
    CORSMiddleware,                                          
    allow_origins=["http://localhost:3000"],                 
    allow_methods=["*"],                                     
    allow_headers=["*"],                                     
) 

DATA: list[dict] = [
    {"id":1, "kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"id":2, "kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"id":3, "kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"id":4, "kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]

# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A)
BATAS_BAWAAN = 11

class MatkulIn(BaseModel):
    """Data yang masuk dari pengguna; divalidasi Pydantic."""

    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)

class MatkulOut(MatkulIn):
    """Data yang keluar; menambah id yang dibuat server."""

    id: int

@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}

@app.get("/matkul")
def daftar(sks: int | None = None, batas: int = BATAS_BAWAAN):
    hasil = [m for m in DATA if sks is None or m["sks"] == sks]
    return hasil[:batas]

# TODO 2: GET /matkul/{kode}, 404 bila tidak ada
@app.get("/matkul/{kode}")
def detail(kode: str):
    for m in DATA:
        if m["kode"] == kode:
            return m
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

# TODO 3: model MatkulIn dan POST /matkul (201, 409 bila kode sudah ada)
@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah(m: MatkulIn):
    if any(x["kode"] == m.kode for x in DATA):
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")
    baru = {"id": max((x["id"] for x in DATA), default=0) + 1, **m.model_dump()}
    DATA.append(baru)
    return baru

# TODO 4 selesai: ubah seluruh matkul, 404 bila kode tidak ada
@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah(kode: str, m: MatkulIn):
    for i, x in enumerate(DATA):
        if x["kode"] == kode:
            DATA[i] = {"id": x["id"], **m.model_dump()}
            return DATA[i]
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")


# TODO 4 selesai: hapus matkul, 204, 404 bila kode tidak ada
@app.delete("/matkul/{kode}", status_code=204)
def hapus(kode: str):
    for i, x in enumerate(DATA):
        if x["kode"] == kode:
            DATA.pop(i)
            return
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

