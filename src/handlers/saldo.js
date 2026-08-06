// ============================================
// Handler: Saldo & Budget
// ============================================
import { getRingkasanPeriode, getBudgetBulanIni, setGaji } from '../services/supabase.js'
import { parseGaji } from '../parser/transaksiParser.js'
import { formatRupiah, getBulanIni, getHariIni, budgetEmoji } from '../utils/formatter.js'

/**
 * Cek saldo bulan ini
 */
export async function handleSaldo(user) {
  const bulan = getBulanIni()
  const [tahun, bln] = bulan.split('-')
  const startDate = `${tahun}-${bln}-01`
  const endDate = getHariIni()

  const ringkasan = await getRingkasanPeriode(user.id, startDate, endDate)
  const budget = await getBudgetBulanIni(user.id, bulan)
  const saldo = ringkasan.income - ringkasan.expense

  const bulanNama = new Date(startDate).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })

  const lines = [
    `💰 Saldo Bulan ${bulanNama}`,
    ``,
    `💚 Pemasukan: ${formatRupiah(ringkasan.income)}`,
    `❤️ Pengeluaran: ${formatRupiah(ringkasan.expense)}`,
    ``,
    `💵 Saldo: ${formatRupiah(saldo)}`,
  ]

  if (budget?.monthly_income) {
    const gaji = Number(budget.monthly_income)
    const persen = Math.round((ringkasan.expense / gaji) * 100)
    const emoji = budgetEmoji(persen)
    lines.push(``)
    lines.push(`📊 Referensi gaji: ${formatRupiah(gaji)}`)
    lines.push(`${emoji} Pengeluaran: ${persen}% dari gaji`)
    lines.push(`💡 Sisa gaji: ${formatRupiah(Math.max(0, gaji - ringkasan.expense))}`)
  } else {
    lines.push(``)
    lines.push(`ℹ️ Belum set gaji referensi.`)
    lines.push(`Ketik: *gaji 5jt* untuk mengatur.`)
  }

  return lines.join('\n')
}

/**
 * Set gaji/income referensi bulan ini
 */
export async function handleSetGaji(user, text, nluResult = null) {
  // Gunakan amount dari NLU kalau ada, fallback ke regex
  const amount = nluResult?.amount || parseGaji(text)

  if (!amount || amount < 1000) {
    return `❓ Format tidak valid.\n\nContoh:\n• gaji 5jt\n• set gaji 3 juta\n• income bulanan 2.5jt`
  }

  const bulan = getBulanIni()
  await setGaji(user.id, amount, bulan)

  return [
    `✅ Gaji referensi berhasil diset!`,
    ``,
    `💰 Gaji bulan ini: ${formatRupiah(amount)}`,
    ``,
    `Bot akan memberikan notifikasi jika pengeluaran mendekati atau melebihi gaji kamu.`,
  ].join('\n')
}
