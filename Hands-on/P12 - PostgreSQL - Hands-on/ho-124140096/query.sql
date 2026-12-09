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

-- Bagian 1 no. 4 — total SKS per mahasiswa di atas 6 + B
-- B = 9  →  batas = 6 + 9 = 15

-- (a) Query pokok soal: GROUP BY + HAVING
SELECT
  m.nim,
  m.nama,
  COUNT(k.matkul_id) AS jumlah_matkul,
  SUM(mk.sks)        AS total_sks
FROM krs k
JOIN mahasiswa m  ON m.id  = k.mahasiswa_id
JOIN matkul    mk ON mk.id = k.matkul_id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(mk.sks) > 15
ORDER BY total_sks DESC;


-- (b) data uji agar HAVING terbukti bekerja
-- Seed bawaan hanya memberi total tertinggi 9 SKS, sehingga query (a)
-- menghasilkan 0 baris. Data uji ini membuat satu mahasiswa ber-total 18 SKS.

INSERT INTO mahasiswa (nim, nama) VALUES ('999999999', 'Uji Batas');

INSERT INTO krs (mahasiswa_id, matkul_id, semester) VALUES
  ((SELECT id FROM mahasiswa WHERE nim = '999999999'), 1, 3),
  ((SELECT id FROM mahasiswa WHERE nim = '999999999'), 2, 3),
  ((SELECT id FROM mahasiswa WHERE nim = '999999999'), 3, 3),
  ((SELECT id FROM mahasiswa WHERE nim = '999999999'), 4, 3),
  ((SELECT id FROM mahasiswa WHERE nim = '999999999'), 5, 3),
  ((SELECT id FROM mahasiswa WHERE nim = '999999999'), 1, 4),
  ((SELECT id FROM mahasiswa WHERE nim = '999999999'), 2, 4),
  ((SELECT id FROM mahasiswa WHERE nim = '999999999'), 3, 4),
  ((SELECT id FROM mahasiswa WHERE nim = '999999999'), 4, 4),
  ((SELECT id FROM mahasiswa WHERE nim = '999999999'), 5, 4);

-- jalankan ulang query (a): sekarang harus muncul satu baris total 30 SKS
SELECT
  m.nim,
  m.nama,
  COUNT(k.matkul_id) AS jumlah_matkul,
  SUM(mk.sks)        AS total_sks
FROM krs k
JOIN mahasiswa m  ON m.id  = k.mahasiswa_id
JOIN matkul    mk ON mk.id = k.matkul_id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(mk.sks) > 15
ORDER BY total_sks DESC;

-- (c) bersihkan data uji supaya database kembali seperti semula
DELETE FROM krs
WHERE mahasiswa_id = (SELECT id FROM mahasiswa WHERE nim = '999999999');
DELETE FROM mahasiswa WHERE nim = '999999999';