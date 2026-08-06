# 🤖 FinanceBot — Bot WhatsApp Pencatatan Keuangan

Bot WhatsApp untuk mencatat keuangan keluarga dengan AI Gemini Flash untuk rekap yang cerdas.

## Stack

- **WhatsApp**: Baileys (tanpa Chrome)
- **Database**: Supabase (PostgreSQL)
- **AI**: Gemini Flash (untuk rekap)
- **Deploy**: Oracle Cloud (free forever)

---

## 🚀 Setup Lokal

### 1. Clone & Install

```bash
git clone <repo-url>
cd wa-finance-bot
npm install
```

### 2. Setup Supabase

1. Buat project di [supabase.com](https://supabase.com) (gratis)
2. Buka **SQL Editor** → paste isi file `supabase_schema.sql` → Run
3. Salin **Project URL** dan **anon key** dari Settings → API

### 3. Dapatkan Gemini API Key

1. Buka [aistudio.google.com](https://aistudio.google.com)
2. Klik **Get API Key** → Create API Key (gratis)

### 4. Setup .env

```bash
cp .env.example .env
```

Edit `.env`:

```env
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
GEMINI_API_KEY=AIza...
```

### 5. Jalankan Bot

```bash
npm start
```

Scan QR code yang muncul di terminal dengan WhatsApp kamu.

---

## ☁️ Deploy ke Oracle Cloud (Gratis Selamanya)

### 1. Buat VM Oracle Cloud

1. Daftar di [oracle.com/cloud/free](https://oracle.com/cloud/free)
2. Buat instance: **VM.Standard.A1.Flex** (ARM, always free)
   - Shape: 1 OCPU, 6 GB RAM
   - OS: Ubuntu 22.04

### 2. Setup VM

```bash
# SSH ke VM
ssh ubuntu@<IP-VM>

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 (process manager)
sudo npm install -g pm2

# Clone repo
git clone <repo-url>
cd wa-finance-bot
npm install

# Setup .env
cp .env.example .env
nano .env  # isi dengan credentials kamu
```

### 3. Jalankan dengan PM2

```bash
# Start bot
pm2 start src/bot/index.js --name finance-bot

# Agar auto-start saat VM restart
pm2 startup
pm2 save
```

### 4. Scan QR (pertama kali)

```bash
# Lihat log untuk scan QR
pm2 logs finance-bot
```

Setelah scan, session tersimpan di folder `auth_info/` — bot tidak perlu scan lagi.

---

## 💬 Cara Pakai

| Pesan | Fungsi |
|---|---|
| `keluar 50rb makan siang` | Catat pengeluaran |
| `masuk 3jt gajian` | Catat pemasukan |
| `- 200k belanja` | Pengeluaran (format minus) |
| `+ 500rb freelance` | Pemasukan (format plus) |
| `saldo` | Cek saldo bulan ini |
| `gaji 5jt` | Set gaji referensi |
| `rekap` | Rekap bulan ini (AI) |
| `rekap hari ini` | Rekap hari ini |
| `rekap minggu ini` | Rekap minggu ini |
| `rekap tahun ini` | Rekap tahunan |
| `list` | 5 transaksi terakhir |
| `hapus` | Hapus transaksi terakhir |
| `bantuan` | Tampilkan menu |

---

## 📁 Struktur Folder

```
wa-finance-bot/
├── src/
│   ├── bot/
│   │   ├── index.js          # Entry point Baileys
│   │   └── messageRouter.js  # Router pesan
│   ├── handlers/
│   │   ├── transaksi.js      # Catat, hapus, list
│   │   ├── rekap.js          # Rekap harian/mingguan/bulanan/tahunan
│   │   ├── saldo.js          # Saldo & set gaji
│   │   └── bantuan.js        # Help menu
│   ├── services/
│   │   ├── supabase.js       # Database queries
│   │   └── gemini.js         # AI rekap
│   ├── parser/
│   │   ├── intentParser.js   # Deteksi jenis pesan
│   │   └── transaksiParser.js # Parse nominal & kategori
│   └── utils/
│       ├── formatter.js      # Format Rupiah & tanggal
│       └── categories.js     # Kategori & keyword mapping
├── supabase_schema.sql        # Schema database
├── .env.example
└── package.json
```
