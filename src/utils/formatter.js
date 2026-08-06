// ============================================
// Formatter — format angka, tanggal, pesan WA
// ============================================

/**
 * Format angka ke Rupiah
 * @param {number} amount
 * @returns {string} "Rp 1.500.000"
 */
export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Format tanggal ke bahasa Indonesia
 * @param {Date|string} date
 * @returns {string} "Selasa, 5 Agustus 2026"
 */
export function formatTanggal(date) {
  const d = new Date(date)
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })
}

/**
 * Format tanggal pendek
 * @param {Date|string} date
 * @returns {string} "5 Agu 2026"
 */
export function formatTanggalPendek(date) {
  const d = new Date(date)
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })
}

/**
 * Dapat bulan & tahun sekarang dalam format 'YYYY-MM'
 */
export function getBulanIni() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

/**
 * Dapat tahun sekarang
 */
export function getTahunIni() {
  return String(new Date().getFullYear())
}

/**
 * Dapat tanggal hari ini dalam format 'YYYY-MM-DD'
 */
export function getHariIni() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })
}

/**
 * Dapat tanggal awal minggu ini (Senin)
 */
export function getAwalMingguIni() {
  const now = new Date()
  const day = now.getDay() // 0=Minggu, 1=Senin, ...
  const diff = (day === 0 ? -6 : 1) - day
  const monday = new Date(now)
  monday.setDate(now.getDate() + diff)
  return monday.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })
}

/**
 * Format persentase
 */
export function formatPersen(value, total) {
  if (!total || total === 0) return '0%'
  return `${Math.round((value / total) * 100)}%`
}

/**
 * Emoji persentase penggunaan budget
 */
export function budgetEmoji(persen) {
  if (persen >= 100) return '🔴'
  if (persen >= 90) return '🟠'
  if (persen >= 75) return '🟡'
  return '🟢'
}
