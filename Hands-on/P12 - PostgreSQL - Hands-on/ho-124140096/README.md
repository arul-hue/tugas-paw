# Hands-on P12 — PostgreSQL

**NIM:** 124140096 · **A** (digit terakhir) = 6 · **B** (digit kedua dari belakang) = 9

**Database:** `krs_124140096`

## Prasyarat

- PostgreSQL 18 (`C:\Program Files\PostgreSQL\18\bin`)
- Python 3.12 + venv

## Persiapan

```powershell
# 1. buat basis data
createdb -U postgres krs_124140096

# 2. jalankan skema dan data contoh
psql -U postgres -d krs_124140096 -f schema.sql
psql -U postgres -d krs_124140096 -f seed.sql

# 3. pasang pustaka Python
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Menjalankan API
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

## 2. Perintah yang dijalankan

### 2.1 Buat database

```powershell
$env:PGPASSWORD="12345678"
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -U postgres -h localhost krs_124140096
Kalau berhasil, tidak ada output (di PowerShell diam = sukses).
```
