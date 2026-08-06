// ============================================
// Transaksi Parser — ekstrak nominal, tipe, kategori, catatan
// ============================================
import { detectCategory } from '../utils/categories.js'

/**
 * Parse nominal dari berbagai format Indonesia
 * Contoh: 50rb, 2.5jt, 200k, 1500000, 1jt5, 2rb5
 * @param {string} text
 * @returns {number|null}
 */
export function parseNominal(text) {
  const t = text.toLowerCase().replace(/\s/g, '').replace(/[rp,]/g, '')

  // Pattern: angka + satuan (rb/k/jt/m)
  const match = t.match(/^([\d.]+)(rb|ribu|k|jt|juta|m)?(.*)$/)
  if (!match) return null

  const [, numStr, satuan] = match
  const num = parseFloat(numStr)
  if (isNaN(num)) return null

  if (satuan === 'jt' || satuan === 'juta') return Math.round(num * 1_000_000)
  if (satuan === 'rb' || satuan === 'ribu' || satuan === 'k') return Math.round(num * 1_000)
  if (satuan === 'm') return Math.round(num * 1_000_000) // 'm' bisa juta

  return Math.round(num)
}

/**
 * Parse pesan transaksi lengkap
 * Format yang didukung:
 *   "keluar 50rb makan siang"
 *   "- 200k belanja indomaret"
 *   "masuk 3jt gajian"
 *   "+ 500rb freelance"
 *   "50000 bensin"           → default keluar
 *   "bayar listrik 150ribu"  → nominal bisa di tengah/akhir
 *   "gaji 5jt" / "set gaji 3000000"
 *
 * @param {string} text
 * @param {'income'|'expense'} defaultType
 * @returns {{ amount: number, category: string, note: string } | null}
 */
export function parseTransaksi(text, defaultType = 'expense') {
  let cleaned = text.trim()

  // Hapus prefix type
  cleaned = cleaned
    .replace(/^[-–]\s*/i, '')
    .replace(/^[+]\s*/i, '')
    .replace(/^(keluar|out|bayar|beli|belanja|pengeluaran)\s*/i, '')
    .replace(/^(masuk|terima|dapat|income|pemasukan)\s*/i, '')
    .replace(/^(gaji|set\s+gaji|atur\s+gaji)\s*/i, '')

  // Coba cari pola nominal di dalam teks (bisa ada di mana saja)
  // Pola: [digit][opsional: .,][opsional: rb/k/jt/m]
  const nominalRegex = /(\d[\d.,]*(rb|ribu|k|jt|juta|m)?)/gi
  const matches = [...cleaned.matchAll(nominalRegex)]

  if (!matches.length) return null

  // Ambil match nominal pertama yang valid
  let amount = null
  let nominalMatch = null

  for (const m of matches) {
    const parsed = parseNominal(m[0])
    if (parsed && parsed >= 100) { // minimal Rp 100
      amount = parsed
      nominalMatch = m
      break
    }
  }

  if (!amount) return null

  // Sisanya (setelah hapus nominal) = catatan
  const note = cleaned
    .replace(nominalMatch[0], '')
    .replace(/\s+/g, ' ')
    .trim()

  const category = detectCategory(note || cleaned)

  return { amount, category, note: note || cleaned }
}

/**
 * Parse nominal untuk set gaji
 */
export function parseGaji(text) {
  const cleaned = text
    .trim()
    .replace(/^(gaji|income|set\s+gaji|atur\s+gaji|pemasukan\s+referensi)\s*/i, '')
  return parseNominal(cleaned.replace(/\s/g, ''))
}
