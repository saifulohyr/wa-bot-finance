# FinanceBot — Bot WhatsApp Pencatatan Keuangan

Bot WhatsApp untuk mencatat keuangan keluarga: kirim pesan transaksi lewat chat, bot menyimpan dan membuat rekapnya.

## Fitur

- Pencatatan pemasukan dan pengeluaran lewat pesan WhatsApp
- Kategorisasi transaksi otomatis berbasis kata kunci
- Rekap berkala yang diringkas model bahasa
- Pengingat terjadwal

## Tech Stack

- Node.js dengan Baileys untuk koneksi WhatsApp
- Supabase (PostgreSQL) untuk penyimpanan
- Gemini untuk ringkasan rekap

## Menjalankan Lokal

1. Buat proyek Supabase, lalu jalankan isi `supabase_schema.sql` di SQL Editor.
2. Salin `.env.example` menjadi `.env` dan isi `SUPABASE_URL`, `SUPABASE_ANON_KEY`, serta `GEMINI_API_KEY`.
3. Jalankan bot:

```bash
npm install
npm start
```

Pindai QR code yang muncul di terminal dengan WhatsApp yang akan dipakai bot.
