-- ============================================================
-- Pengayaan P13: tabel umpan_balik
-- NIM 124140096 · Database: krs_124140096
-- ============================================================

CREATE TABLE IF NOT EXISTS umpan_balik (
  id          SERIAL PRIMARY KEY,
  berguna     BOOLEAN NOT NULL,
  kategori    VARCHAR(20)
              CHECK (kategori IN ('akademik', 'kegiatan', 'beasiswa', 'umum')),
  catatan     VARCHAR(500),
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_umpan_balik_dibuat
  ON umpan_balik (dibuat_pada DESC);
