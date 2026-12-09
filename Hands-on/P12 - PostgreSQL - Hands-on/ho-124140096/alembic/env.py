import os
import sys
from logging.config import fileConfig

from dotenv import load_dotenv
from sqlalchemy import engine_from_config, pool

from alembic import context

# 1. Tambahkan folder induk ke sys.path supaya `app` bisa diimpor 
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# 2. Baca DATABASE_URL dari .env 
load_dotenv()

# 3. Impor model supaya Base.metadata terisi 
from app.database import Base
from app import models  # noqa: F401  (wajib diimpor agar tabel terdaftar)

config = context.config

# Kalau DATABASE_URL ada di .env, pakai itu.
# Tanda %% perlu diganti % karena alembic.ini memakai ConfigParser.
if os.getenv("DATABASE_URL"):
    config.set_main_option("sqlalchemy.url", os.environ["DATABASE_URL"])

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# 4. Metadata yang dipakai autogenerate 
target_metadata = Base.metadata


def run_migrations_offline() -> None:
    """Jalankan migrasi tanpa koneksi database (menghasilkan SQL saja)."""
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Jalankan migrasi dengan koneksi database sungguhan."""
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()