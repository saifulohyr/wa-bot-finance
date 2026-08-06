// ============================================
// Handler: Rekap via Gemini Flash
// ============================================
import { getRingkasanPeriode, getTransaksiPeriode, getBudgetBulanIni } from '../services/supabase.js'
import { generateRekap } from '../services/gemini.js'
import { getBulanIni, getTahunIni, getHariIni, getAwalMingguIni } from '../utils/formatter.js'

/**
 * Rekap hari ini
 */
export async function handleRekapHari(user) {
  const today = getHariIni()
  const bulan = getBulanIni()
  const budget = await getBudgetBulanIni(user.id, bulan)

  const ringkasan = await getRingkasanPeriode(user.id, today, today)
  const transaksi = await getTransaksiPeriode(user.id, today, today)

  if (!transaksi.length) {
    return `📊 Belum ada transaksi hari ini.\n\nMulai catat dengan:\n• keluar 50rb makan\n• masuk 3jt gaji`
  }

  return await generateRekap({
    periode: 'hari ini',
    income: ringkasan.income,
    expense: ringkasan.expense,
    byCategory: ringkasan.byCategory,
    transactions: transaksi,
    gaji: budget?.monthly_income ? Number(budget.monthly_income) : null,
  })
}

/**
 * Rekap minggu ini
 */
export async function handleRekapMinggu(user) {
  const startDate = getAwalMingguIni()
  const endDate = getHariIni()
  const bulan = getBulanIni()
  const budget = await getBudgetBulanIni(user.id, bulan)

  const ringkasan = await getRingkasanPeriode(user.id, startDate, endDate)
  const transaksi = await getTransaksiPeriode(user.id, startDate, endDate)

  if (!transaksi.length) {
    return `📊 Belum ada transaksi minggu ini.`
  }

  return await generateRekap({
    periode: 'minggu ini',
    income: ringkasan.income,
    expense: ringkasan.expense,
    byCategory: ringkasan.byCategory,
    transactions: transaksi,
    gaji: budget?.monthly_income ? Number(budget.monthly_income) : null,
  })
}

/**
 * Rekap bulan ini
 */
export async function handleRekapBulan(user) {
  const bulan = getBulanIni()
  const [tahun, bln] = bulan.split('-')
  const startDate = `${tahun}-${bln}-01`
  const endDate = getHariIni()
  const budget = await getBudgetBulanIni(user.id, bulan)

  const ringkasan = await getRingkasanPeriode(user.id, startDate, endDate)
  const transaksi = await getTransaksiPeriode(user.id, startDate, endDate)

  const bulanNama = new Date(startDate).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })

  if (!transaksi.length) {
    return `📊 Belum ada transaksi bulan ${bulanNama}.`
  }

  return await generateRekap({
    periode: `bulan ${bulanNama}`,
    income: ringkasan.income,
    expense: ringkasan.expense,
    byCategory: ringkasan.byCategory,
    transactions: transaksi,
    gaji: budget?.monthly_income ? Number(budget.monthly_income) : null,
  })
}

/**
 * Rekap tahun ini
 */
export async function handleRekapTahun(user) {
  const tahun = getTahunIni()
  const startDate = `${tahun}-01-01`
  const endDate = getHariIni()

  const ringkasan = await getRingkasanPeriode(user.id, startDate, endDate)
  const transaksi = await getTransaksiPeriode(user.id, startDate, endDate)

  if (!transaksi.length) {
    return `📊 Belum ada transaksi tahun ${tahun}.`
  }

  return await generateRekap({
    periode: `tahun ${tahun}`,
    income: ringkasan.income,
    expense: ringkasan.expense,
    byCategory: ringkasan.byCategory,
    transactions: transaksi,
    gaji: null,
  })
}
