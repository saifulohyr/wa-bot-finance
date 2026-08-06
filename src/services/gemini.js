// ============================================
// Gemini Flash Service
// ============================================
import { formatRupiah } from '../utils/formatter.js'
import { getCategoryLabel } from '../utils/categories.js'
import 'dotenv/config'
import Groq from 'groq-sdk'

// Lazy init — hanya aktif jika GROQ_API_KEY tersedia
let groq = null
if (process.env.GROQ_API_KEY) {
  groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
  console.log('✅ Groq AI aktif untuk rekap')
} else {
  console.log('⚠️  GROQ_API_KEY tidak diset — rekap tanpa AI')
}

/**
 * Generate rekap keuangan dengan Gemini Flash
 * @param {object} params
 * @param {string} params.periode - "hari ini" | "minggu ini" | "bulan ini" | "tahun ini"
 * @param {number} params.income - total pemasukan
 * @param {number} params.expense - total pengeluaran
 * @param {object} params.byCategory - pengeluaran per kategori
 * @param {Array}  params.transactions - semua transaksi mentah
 * @param {number|null} params.gaji - gaji/income referensi (bisa null)
 * @returns {string} rekap dalam format WhatsApp
 */
export async function generateRekap({ periode, income, expense, byCategory, transactions, gaji }) {
  const saldo = income - expense
  const persen = gaji ? Math.round((expense / gaji) * 100) : null

  // Format data per kategori untuk prompt
  const categoryDetails = Object.entries(byCategory)
    .sort(([, a], [, b]) => b - a)
    .map(([cat, amt]) => `- ${getCategoryLabel(cat)}: ${formatRupiah(amt)}`)
    .join('\n')

const prompt = `
Kamu adalah "AI Uang", asisten keuangan pribadi yang elegan, minimalis, dan profesional.
Tugasmu membuat rekap keuangan ${periode} berdasarkan data berikut.

DATA KEUANGAN:
Pemasukan   : ${formatRupiah(income)}
Pengeluaran : ${formatRupiah(expense)}
Sisa Saldo  : ${formatRupiah(saldo)}
${gaji ? `Target Gaji : ${formatRupiah(gaji)}` : ''}
${persen !== null ? `Rasio Pengeluaran : ${persen}% dari target` : ''}

RINCIAN PENGELUARAN:
${categoryDetails || '- Belum ada pengeluaran'}

Total Transaksi: ${transactions.length}

INSTRUKSI FORMAT REKAP:
1. Format harus elegan, bersih, dan langsung pada intinya. Hindari gaya bahasa chatbot AI yang bertele-tele atau over-enthusiastic ("halo semuanya", "semangat", dll).
2. Tampilkan rangkuman angka dengan rapi.
3. Berikan maksimal 2 kalimat saran finansial atau ringkasan eksekutif yang logis, tajam, dan berkelas di akhir laporan.
4. Gunakan sedikit emoji (hanya 1-2 sebagai ornamen estetik).
5. Format teks biasa, padat, tidak lebih dari 15 baris.
`.trim()

  // Kalau tidak ada API key, langsung pakai fallback
  if (!groq) {
    return generateRekapFallback({ periode, income, expense, byCategory, saldo, gaji })
  }

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'user', content: prompt }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.5,
    });
    return chatCompletion.choices[0]?.message?.content;
  } catch (err) {
    console.error('Groq error:', err)
    // Fallback ke format teks biasa jika AI gagal
    return generateRekapFallback({ periode, income, expense, byCategory, saldo, gaji })
  }
}

/**
 * Fallback rekap tanpa AI
 */
function generateRekapFallback({ periode, income, expense, byCategory, saldo, gaji }) {
  const lines = [
    `📊 Rekap ${periode}`,
    '',
    `💚 Pemasukan: ${formatRupiah(income)}`,
    `❤️ Pengeluaran: ${formatRupiah(expense)}`,
  ]

  if (Object.keys(byCategory).length > 0) {
    lines.push('')
    lines.push('Rincian pengeluaran:')
    for (const [cat, amt] of Object.entries(byCategory).sort(([, a], [, b]) => b - a)) {
      lines.push(`  ${getCategoryLabel(cat)}: ${formatRupiah(amt)}`)
    }
  }

  lines.push('')
  lines.push(`💰 Saldo: ${formatRupiah(saldo)}`)

  if (gaji) {
    const persen = Math.round((expense / gaji) * 100)
    lines.push(`📊 Terpakai ${persen}% dari gaji`)
  }

  return lines.join('\n')
}
