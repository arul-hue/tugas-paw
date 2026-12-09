"""Server tiruan dengan JEDA BUATAN, untuk menguji keadaan memuat dan tombol Batal.

Meniru model bahasa yang lambat menjawab: menunggu beberapa detik, lalu
membalas puisi (bukan JSON) sehingga endpoint /ringkas membalas 502.
Jeda ini yang membuat keadaan "Menunggu jawaban AI..." dan tombol Batal
dapat diuji dan difoto.

Jalankan di terminal lain:
    .\.venv\Scripts\python.exe -m uvicorn llm_palsu:app --port 11434
"""

import asyncio

from fastapi import FastAPI

app = FastAPI(title="LLM Palsu")

# Ubah angka ini kalau ingin jeda lebih lama/pendek
JEDA_DETIK = 8


@app.post("/v1/chat/completions")
async def balas():
    # Jeda buatan: meniru model yang membutuhkan waktu untuk menjawab
    await asyncio.sleep(JEDA_DETIK)
    return {
        "choices": [
            {
                "message": {
                    "role": "assistant",
                    "content": (
                        "Rosa di pagi sunyi,\n"
                        "angin membawa wangi doa,\n"
                        "hati pun kembali hening."
                    ),
                }
            }
        ]
    }
