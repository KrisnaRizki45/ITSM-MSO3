# Alur Telegram ke Tiket

## 1. Tiket masuk

Saat user mengirim laporan di grup Telegram yang sudah terdaftar pada tabel `telegram_groups`, aplikasi dapat membuat tiket baru melalui:

- input manual dari dashboard
- webhook automation tambahan yang membaca format laporan tertentu

## 2. Pickup otomatis

Jika anggota tim membalas dengan kata seperti:

- `oncek`
- `oncheck`
- `oncek rekan`
- `otw cek`

maka sistem menyimpan event `pickup`.

## 3. Resolve otomatis

Jika anggota tim membalas dengan pola seperti:

- `silahkan cek kembali rekan, MIT -krd`
- `silakan cek kembali, UTO -hh`
- `mohon dicek kembali rekan, IDMT -abc`

maka sistem menyimpan event `resolve` dan mengekstrak:

- `MIT`, `UTO`, `IDMT` sebagai inisial aplikasi
- `krd`, `hh`, `abc` sebagai inisial solver

## 4. Perhitungan SLA

Response time dihitung dari:

- `created_at` tiket
- ke `picked_up_at`

Status SLA:

- `hit` jika response time <= `sla_minutes` grup
- `breach` jika melebihi target
- `breach-risk` jika belum pickup

## 5. Pengembangan lanjutan

Tahap berikutnya yang sangat cocok ditambahkan:

- auto-create tiket dari pola pesan laporan
- mapping reply message Telegram ke tiket tertentu
- notifikasi breach SLA
- export CSV / Excel
- role admin, leader, agent
