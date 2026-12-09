from typing import Sequence, Union

revision: str = "67946253084d"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Tidak ada perubahan: tabel matkul sudah ada dari schema.sql."""
    pass


def downgrade() -> None:
    """Tidak ada yang perlu dibatalkan."""
    pass