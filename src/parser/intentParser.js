// ============================================
// Intent Parser — Deteksi jenis pesan
// ============================================

export const INTENT = {
  CATAT_KELUAR: 'CATAT_KELUAR',
  CATAT_MASUK: 'CATAT_MASUK',
  HAPUS: 'HAPUS',
  LIST: 'LIST',
  SALDO: 'SALDO',
  SET_GAJI: 'SET_GAJI',
  REKAP_HARI: 'REKAP_HARI',
  REKAP_MINGGU: 'REKAP_MINGGU',
  REKAP_BULAN: 'REKAP_BULAN',
  REKAP_TAHUN: 'REKAP_TAHUN',
  BANTUAN: 'BANTUAN',
  UNKNOWN: 'UNKNOWN',
}

const PATTERNS = [
  // Hapus/undo
  { intent: INTENT.HAPUS, patterns: [/^(hapus|undo|batalkan|batal|cancel)(\s+terakhir)?$/i] },

  // List transaksi
  { intent: INTENT.LIST, patterns: [/^(list|daftar|riwayat|history)(\s+\d+)?$/i] },

  // Saldo
  { intent: INTENT.SALDO, patterns: [/^(saldo|cek\s+saldo|cek\s+uang|berapa\s+(saldo|uang|sisa))$/i] },

  // Set gaji
  {
    intent: INTENT.SET_GAJI,
    patterns: [
      /^(gaji|income|pemasukan\s+referensi|set\s+gaji|atur\s+gaji)\s+[\d.,jkrb]+/i,
    ],
  },

  // Rekap - urutan dari yang paling spesifik ke umum
  { intent: INTENT.REKAP_TAHUN, patterns: [/\b(tahun|tahunan|setahun|year)\b/i] },
  { intent: INTENT.REKAP_MINGGU, patterns: [/\b(minggu|mingguan|seminggu|week)\b/i] },
  { intent: INTENT.REKAP_HARI, patterns: [/\b(hari\s*ini|harian|today)\b/i] },
  {
    intent: INTENT.REKAP_BULAN,
    patterns: [/^(rekap|laporan|ringkasan|report|summary)(\s+bulan(\s+ini)?)?$/i, /\b(bulan|bulanan|month)\b/i],
  },

  // Bantuan
  { intent: INTENT.BANTUAN, patterns: [/^(bantuan|help|menu|info|halo|hi|hello|hai|bot)$/i] },

  // Catat keluar (pengeluaran)
  {
    intent: INTENT.CATAT_KELUAR,
    patterns: [
      /^[-–]\s*[\d.,jkrb]+/i,           // - 50rb, -200k
      /^keluar\s+/i,                      // keluar 50rb
      /^bayar\s+/i,                       // bayar listrik 150rb
      /^beli\s+/i,                        // beli kopi 25k
      /^belanja\s+/i,                     // belanja 200rb
      /^pengeluaran\s+/i,                 // pengeluaran 50000
      /^out\s+/i,                         // out 50rb
    ],
  },

  // Catat masuk (pemasukan)
  {
    intent: INTENT.CATAT_MASUK,
    patterns: [
      /^[+]\s*[\d.,jkrb]+/i,             // + 3jt
      /^masuk\s+/i,                       // masuk 3jt
      /^terima\s+/i,                      // terima 500rb
      /^dapat\s+/i,                       // dapat 1jt
      /^income\s+/i,                      // income 5jt
      /^pemasukan\s+/i,                   // pemasukan 3jt
    ],
  },
]

/**
 * Deteksi intent dari pesan
 * @param {string} text
 * @returns {string} INTENT value
 */
export function detectIntent(text) {
  const trimmed = text.trim()

  for (const { intent, patterns } of PATTERNS) {
    for (const pattern of patterns) {
      if (pattern.test(trimmed)) return intent
    }
  }

  // Coba deteksi transaksi tanpa prefix — jika dimulai dengan nominal
  // Contoh: "50rb bensin", "200000 makan"
  if (/^[\d.,]+\s*(rb|ribu|k|jt|juta|m|rp|rupiah)?/i.test(trimmed)) {
    return INTENT.CATAT_KELUAR // default tanpa prefix = pengeluaran
  }

  return INTENT.UNKNOWN
}
