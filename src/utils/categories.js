// ============================================
// Kategori transaksi dan keyword mapping
// ============================================

export const CATEGORIES = {
  makan: {
    label: '🍽 Makan & Minum',
    keywords: [
      'makan', 'minum', 'resto', 'restoran', 'warung', 'kafe', 'cafe', 'coffee',
      'bakso', 'nasi', 'ayam', 'soto', 'mie', 'pizza', 'burger', 'snack',
      'camilan', 'jajan', 'boba', 'es', 'kopi', 'teh', 'susu', 'roti',
      'siang', 'malam', 'pagi', 'sarapan', 'mcd', 'kfc', 'geprek',
    ],
  },
  transport: {
    label: '🚗 Transport',
    keywords: [
      'grab', 'gojek', 'gofood', 'grabfood', 'bensin', 'bbm', 'pertamax',
      'parkir', 'toll', 'tol', 'bus', 'ojek', 'commuter', 'krl', 'mrt',
      'angkot', 'taxi', 'taksi', 'motor', 'mobil', 'sopir',
    ],
  },
  belanja: {
    label: '🛒 Belanja',
    keywords: [
      'indomaret', 'alfamart', 'tokped', 'tokopedia', 'shopee', 'lazada',
      'market', 'supermarket', 'hypermart', 'carrefour', 'giant', 'belanja',
      'beli', 'baju', 'sepatu', 'tas', 'elektronik', 'hp', 'laptop',
    ],
  },
  tagihan: {
    label: '📱 Tagihan',
    keywords: [
      'listrik', 'air', 'pdam', 'wifi', 'internet', 'pulsa', 'data',
      'netflix', 'spotify', 'youtube', 'disney', 'tagihan', 'cicilan',
      'kredit', 'pinjaman', 'iuran', 'arisan', 'bpjs', 'asuransi',
    ],
  },
  kesehatan: {
    label: '🏥 Kesehatan',
    keywords: [
      'dokter', 'obat', 'apotek', 'rumah sakit', 'rs', 'klinik',
      'vitamin', 'suplemen', 'konsultasi', 'periksa', 'check up',
    ],
  },
  hiburan: {
    label: '🎮 Hiburan',
    keywords: [
      'bioskop', 'cinema', 'game', 'nonton', 'mall', 'karaoke',
      'liburan', 'wisata', 'hotel', 'tiket', 'konser', 'event',
    ],
  },
  pendidikan: {
    label: '📚 Pendidikan',
    keywords: [
      'buku', 'kursus', 'les', 'sekolah', 'kuliah', 'kampus',
      'spp', 'ukt', 'ujian', 'pelatihan', 'seminar', 'kelas',
    ],
  },
  lainnya: {
    label: '📦 Lainnya',
    keywords: [],
  },
}

/**
 * Deteksi kategori dari teks catatan
 * @param {string} text
 * @returns {string} category key
 */
export function detectCategory(text) {
  const lowerText = text.toLowerCase()
  for (const [key, { keywords }] of Object.entries(CATEGORIES)) {
    if (key === 'lainnya') continue
    if (keywords.some((kw) => lowerText.includes(kw))) {
      return key
    }
  }
  return 'lainnya'
}

export function getCategoryLabel(key) {
  return CATEGORIES[key]?.label ?? CATEGORIES.lainnya.label
}
