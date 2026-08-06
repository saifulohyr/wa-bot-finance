// ============================================
// Handler: Catat, Hapus, List Transaksi
// ============================================
import {
  catatTransaksi,
  hapusTransaksiTerakhir,
  getTransaksiTerbaru,
  getBudgetBulanIni,
  getRingkasanPeriode,
} from '../services/supabase.js'
import { parseTransaksi } from '../parser/transaksiParser.js'
import { formatRupiah, formatTanggal, getBulanIni, getHariIni, budgetEmoji } from '../utils/formatter.js'
import { getCategoryLabel } from '../utils/categories.js'

/**
 * Catat transaksi (pengeluaran atau pemasukan)
 */
export async function handleCatat(user, text, type, nluResult = null) {
  // Gunakan hasil NLU kalau ada, fallback ke regex parser
  const parsed = nluResult?.amount
    ? { amount: nluResult.amount, note: nluResult.note || '', category: nluResult.category || 'other' }
    : parseTransaksi(text, type)

  if (!parsed || !parsed.amount) {
    return `❓ Maaf, nominal tidak ketemu.\n\nContoh yang bisa kamu kirim:\n• tadi makan siang habis 35rb\n• bayar bensin 50k\n• baru dapet gaji 5jt\n\nKetik *bantuan* untuk menu lengkap.`
  }

  const today = getHariIni()
  const transaksi = await catatTransaksi({
    userId: user.id,
    type,
    amount: parsed.amount,
    category: parsed.category,
    note: parsed.note,
    date: today,
  })

  // Hitung saldo bulan ini
  const bulan = getBulanIni()
  const [tahun, bln] = bulan.split('-')
  const startDate = `${tahun}-${bln}-01`
  const endDate = today

  const ringkasan = await getRingkasanPeriode(user.id, startDate, endDate)
  const budget = await getBudgetBulanIni(user.id, bulan)
  const saldo = ringkasan.income - ringkasan.expense

  const typeEmoji = type === 'income' ? '💚 Masuk' : '❤️ Keluar'
  const typeLabel = type === 'income' ? 'Pemasukan' : 'Pengeluaran'

  const lines = [
    `✨ *Tercatat*`,
    ``,
    `Nominal   : ${type === 'income' ? '+' : '-'}${formatRupiah(parsed.amount)}`,
    `Kategori  : ${getCategoryLabel(parsed.category)}`,
    parsed.note ? `Keterangan: ${parsed.note}` : null,
    ``,
    `Sisa saldo: *${formatRupiah(saldo)}*`,
  ]

  // Tampilkan persentase budget jika gaji sudah diset
  if (budget?.monthly_income) {
    const gaji = Number(budget.monthly_income)
    const persen = Math.round((ringkasan.expense / gaji) * 100)
    const emoji = budgetEmoji(persen)
    lines.push(`${emoji} Pengeluaran: ${persen}% dari gaji (${formatRupiah(gaji)})`)
  }

  // Notifikasi overspending
  const notif = await checkOverspending(user.id, ringkasan.expense, budget)
  if (notif) {
    lines.push(``)
    lines.push(notif)
  }

  return lines.filter((l) => l !== null).join('\n')
}

/**
 * Hapus transaksi terakhir
 */
export async function handleHapus(user) {
  const deleted = await hapusTransaksiTerakhir(user.id)

  if (!deleted) {
    return `ℹ️ Tidak ada transaksi yang bisa dihapus.`
  }

  const typeLabel = deleted.type === 'income' ? 'Pemasukan' : 'Pengeluaran'
  return [
    `✨ *Dihapus*`,
    ``,
    `Nominal   : ${typeLabel} ${formatRupiah(Number(deleted.amount))}`,
    `Kategori  : ${getCategoryLabel(deleted.category)}`,
    deleted.note ? `Keterangan: ${deleted.note}` : null,
  ]
    .filter((l) => l !== null)
    .join('\n')
}

/**
 * List transaksi terbaru
 */
export async function handleList(user, text, nluListCount = null) {
  // Gunakan count dari NLU, atau cari dari teks, atau default 5
  const limitMatch = text.match(/(\d+)/)
  const limit = nluListCount
    ? Math.min(nluListCount, 20)
    : limitMatch ? Math.min(parseInt(limitMatch[1]), 20) : 5

  const transaksi = await getTransaksiTerbaru(user.id, limit)

  if (!transaksi.length) {
    return `📋 Belum ada transaksi yang tercatat.\n\nMulai dengan ketik:\n• keluar 50rb makan\n• masuk 3jt gaji`
  }

  const lines = [`📋 *Riwayat Transaksi*`, ``]

  for (const t of transaksi) {
    const sign = t.type === 'income' ? '+' : '-'
    lines.push(`▪ ${sign}${formatRupiah(Number(t.amount))} — ${getCategoryLabel(t.category)}`)
    if (t.note) lines.push(`  └ ${t.note}`)
  }

  return lines.join('\n').trim()
}

/**
 * Cek overspending dan return pesan notifikasi jika perlu
 */
async function checkOverspending(userId, totalExpense, budget) {
  if (!budget?.monthly_income) return null

  const gaji = Number(budget.monthly_income)
  const persen = Math.round((totalExpense / gaji) * 100)

  if (persen >= 100) {
    return `⚠️ *PERINGATAN!* Pengeluaran sudah MELEBIHI pemasukan!\nSisakan uang untuk kebutuhan mendesak ya 🙏`
  }
  if (persen >= 90) {
    const sisa = gaji - totalExpense
    return `⚠️ *Hati-hati!* Pengeluaran sudah 90% dari gaji.\nSisa: ${formatRupiah(sisa)} untuk akhir bulan.`
  }
  if (persen >= 75) {
    return `💡 Pengeluaran sudah 75% dari gaji. Mulai hemat ya!`
  }

  return null
}
