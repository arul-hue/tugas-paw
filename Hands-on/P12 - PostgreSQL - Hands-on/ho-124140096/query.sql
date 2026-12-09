-- Kumpulan query Hands-on P12
-- NIM 124140096 · A = 6 · B = 9
-- Database: krs_124140096

-- ---------- Bagian 1 no. 1: memeriksa hasil schema.sql & seed.sql ----------
\dt
SELECT * FROM matkul;
SELECT * FROM mahasiswa;
SELECT * FROM krs;

-- Bagian 1 no. 2 — data diri dan tiga mata kuliah

-- Tambahkan diri sendiri ke tabel mahasiswa.
-- NIM 124140096, nama sesuai KTP.
INSERT INTO mahasiswa (nim, nama)
VALUES ('124140096', 'Syahrul Afwan');

-- Ambil id mahasiswa yang baru dimasukkan.
-- (dipakai untuk INSERT ke krs di bawah, karena krs memakai mahasiswa_id)
SELECT id, nim, nama FROM mahasiswa WHERE nim = '124140096';

-- Ambil tiga mata kuliah di semester 3.
-- id 1 = Pengembangan Aplikasi Web, 2 = Pengembangan Aplikasi Mobile, 3 = Basis Data
INSERT INTO krs (mahasiswa_id, matkul_id, semester) VALUES
  ((SELECT id FROM mahasiswa WHERE nim = '124140096'), 1, 3),
  ((SELECT id FROM mahasiswa WHERE nim = '124140096'), 2, 3),
  ((SELECT id FROM mahasiswa WHERE nim = '124140096'), 3, 3);

-- Periksa: tiga baris KRS milik NIM sendiri
SELECT k.mahasiswa_id, m.nim, m.nama, k.matkul_id, k.semester
FROM krs k
JOIN mahasiswa m ON m.id = k.mahasiswa_id
WHERE m.nim = '124140096';

-- Bagian 1 no. 3 — query KRS lengkap semester 3 (JOIN tiga tabel)
SELECT
  m.nim,
  m.nama          AS mahasiswa,
  mk.kode,
  mk.nama         AS mata_kuliah,
  mk.sks,
  k.semester
FROM krs k
JOIN mahasiswa m  ON m.id  = k.mahasiswa_id
JOIN matkul    mk ON mk.id = k.matkul_id
WHERE k.semester = 3
ORDER BY m.nim, mk.kode;