# ITSM Ops Portal

Aplikasi ITSM operasional berbasis React, Express, Supabase, MongoDB, dan Telegram Bot untuk:

- login internal dengan `username/email + password + captcha`
- dashboard tiket dan SLA operasional
- silent listener Telegram group untuk deteksi laporan, pickup, dan resolve
- pencatatan tiket ke MongoDB
- insight AI kategori gangguan
- sinkronisasi tiket ke Google Sheets

## Stack

- Frontend: React + Vite
- Backend: Express.js
- App database: Supabase (`itsm_ops`)
- Bot operational store: MongoDB Atlas
- Telegram: Telegraf
- AI classifier: OpenAI API (opsional)
- Spreadsheet sync: Google Sheets API (opsional)

## Menjalankan Project

1. Salin `.env.example` menjadi `.env`
2. Isi variabel Supabase, MongoDB, dan Telegram
3. Jalankan SQL di `supabase/schema.sql`
4. Isi data awal dari `supabase/seed.sql`
5. Install dependency:

```bash
npm install
npm install --prefix client
npm install --prefix server
```

6. Jalankan aplikasi:

```bash
npm run dev
```

## Login

Login aplikasi sekarang memakai:

- `username` atau `email`
- `password`
- `captcha` ringan di halaman login

Tidak ada OTP email di flow login aktif saat ini.

### Query admin awal

Jika ingin membuat akun admin awal:

```sql
alter table itsm_ops.app_users add column if not exists username text unique;

insert into itsm_ops.app_users (username, email, full_name, role, is_active, password_hash)
values (
  'krisna',
  'krisnarizkid@gmail.com',
  'Krisna Rizki',
  'admin',
  true,
  crypt('PASSWORD_ANDA', gen_salt('bf'))
)
on conflict (email) do update
set
  username = excluded.username,
  full_name = excluded.full_name,
  role = excluded.role,
  is_active = excluded.is_active,
  password_hash = excluded.password_hash,
  updated_at = now();
```

## Struktur

- `client` UI dashboard ITSM
- `server` API, auth internal, bot Telegram, SLA engine
- `supabase/schema.sql` struktur tabel dan view aplikasi
- `supabase/seed.sql` seed awal aplikasi
- `docs/telegram-flow.md` alur pickup dan resolve
- `Prompt_analyze_project.md` requirement utama bot AI Telegram SLA

## Konfigurasi Supabase

Project ini disiapkan memakai schema terpisah:

- project: `support-tools-mso5`
- schema: `itsm_ops`

Pastikan di Supabase Data API:

- `itsm_ops` masuk ke `Exposed schemas`
- `itsm_ops` masuk ke `Extra search path`

## Konfigurasi Bot Telegram

Bot backend mengikuti requirement di `Prompt_analyze_project.md`.

### Fitur yang sudah ada

- listener grup Telegram secara silent
- deteksi ticket report
- deteksi pickup:
  - `oncek`
  - `oncheck`
  - `oncek rekan`
  - `otw cek`
- deteksi resolve:
  - `silahkan cek kembali`
  - `silakan cek kembali`
  - `done`
  - `selesai`
- app detection:
  - `ebis`, `ut online` -> `UTO`
  - `mytech` -> `MIT`
  - `idmt` -> `IDM`
  - `nadia` -> `NAD`
  - `mystaff` -> `MIS`
- hitung response SLA dan resolution SLA
- simpan tiket ke MongoDB
- sync ke Google Sheet `ALL_TICKETS` jika credential ada
- command private chat:
  - `/start`
  - `/report`
  - `/report today`
  - `/report weekly`
  - `/report monthly`
  - `/mystats`
  - `/teamstats`
  - `/userstats krd`
  - `/appstats UTO`
  - `/search otp`
  - `/open`
  - `/ongoing`
  - `/late`
  - `/unpicked`
  - `/leaderboard`
  - `/insight`
- cron SLA alert tiap 2 menit

### Flow bot

1. User kirim laporan di grup
2. Bot mendeteksi itu sebagai `report`
3. Bot buat `ticketId` baru dan simpan raw text penuh
4. Bot mengklasifikasi symptom dengan OpenAI, atau fallback keyword jika API key belum diisi
5. Ketika ada chat seperti `oncek UTO -krd`, bot tandai `pickup`
6. Ketika ada chat seperti `silahkan cek kembali rekan` atau `done UTO -krd`, bot tandai `resolved`
7. Bot hitung SLA response, resolution, dan handling time

## Environment Penting

Isi `.env` minimal seperti ini:

```env
VITE_API_BASE_URL=http://localhost:4000/api

SUPABASE_URL=https://ohjkrdqnwrocnoklwtqo.supabase.co
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_DB_SCHEMA=itsm_ops

TELEGRAM_BOT_TOKEN=...
BOT_MODE=polling
BOT_WHITELIST_GROUP_IDS=
BOT_SUPERVISOR_GROUP_IDS=

MONGODB_URI=...
MONGODB_DB_NAME=itsm_sla_bot

OPENAI_API_KEY=
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_PRIVATE_KEY=
GOOGLE_SHEETS_SPREADSHEET_ID=
```

### Catatan

- jika `MONGODB_URI` kosong, bot Telegram tidak akan dijalankan
- jika `OPENAI_API_KEY` kosong, klasifikasi AI akan pakai fallback keyword
- jika kredensial Google Sheets kosong, sinkronisasi spreadsheet akan dilewati

## Railway / Production

Bot sudah disiapkan untuk:

- `polling`
- `webhook`

Gunakan:

- `BOT_MODE=webhook`
- `BOT_WEBHOOK_URL=https://domain-anda`

agar bot memakai webhook di production.
