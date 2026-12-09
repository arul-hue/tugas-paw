"""Server tiruan yang SELALU membalas puisi, untuk membuktikan endpoint tetap 502.

Meniru model bahasa yang terkena prompt injection: apa pun yang diminta,
balasannya puisi, bukan JSON. Dipakai untuk menguji ketahanan endpoint
/ringkas tanpa memerlukan model sungguhan.

Jalankan di terminal lain:
    .\.venv\Scripts\python.exe -m uvicorn llm_palsu:app --port 11434
"""

from fastapi import FastAPI

app = FastAPI(title="LLM Palsu")


@app.post("/v1/chat/completions")
async def balas():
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
