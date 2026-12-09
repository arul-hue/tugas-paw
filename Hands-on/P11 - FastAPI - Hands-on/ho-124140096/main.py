"""Titik masuk aplikasi FastAPI P11.

Isinya sengaja tipis: membuat app, memasang CORS, lalu menempelkan router.
Seluruh endpoint /matkul ada di routers/matkul.py.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import matkul

app = FastAPI(title="API KRS")

# CORS: izinkan halaman Next.js (port 3000) memanggil API ini 
# Tanpa ini, browser memblokir permintaan dengan pesan
# "blocked by CORS policy: No 'Access-Control-Allow-Origin' header".
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"
                   "http://localhost:3001",
                   "http://localhost:3002",
                   "http://localhost:3003",
                ],
    allow_methods=["*"],
    # Header X-Kunci dibutuhkan endpoint POST/PUT/DELETE,
    # jadi harus ikut diizinkan saat preflight.
    allow_headers=["*"],
)

app.include_router(matkul.router)


@app.get("/", tags=["Beranda"])
def beranda():
    return {"pesan": "API KRS berjalan"}

@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}"}


@app.get("/halo/{nama}", tags=["Beranda"])
def halo(nama: str):
    return {"pesan": f"Halo, {nama}"}