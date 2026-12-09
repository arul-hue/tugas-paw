import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session

load_dotenv()
engine = create_engine(os.environ["DATABASE_URL"])

class Base(DeclarativeBase):
    pass

# TODO selesai: fungsi get_db() yang membuka Session(engine) dan yield
def get_db():
    """Membuka satu sesi database untuk satu permintaan HTTP.

    Pola `try/finally` memastikan sesi selalu ditutup, termasuk
    ketika terjadi galat di tengah permintaan.
    """
    db = Session(engine)
    try:
        yield db
    finally:
        db.close()