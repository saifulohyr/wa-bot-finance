// ============================================
// Gemini NLU — Natural Language Understanding
// Memahami pesan bebas bahasa Indonesia
// ============================================
import 'dotenv/config'
import Groq from 'groq-sdk'

let groq = null

if (process.env.GROQ_API_KEY) {
  groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
  console.log('✅ Groq NLU aktif — bot bisa paham bahasa bebas')
}

/**
 * Hasil parsing NLU
 * @typedef {Object} NLUResult
 * @property {string} intent - CATAT_KELUAR | CATAT_MASUK | SALDO | LIST | HAPUS | SET_GAJI | REKAP_HARI | REKAP_MINGGU | REKAP_BULAN | REKAP_TAHUN | BANTUAN | UNKNOWN
 * @property {number|null} amount - nominal dalam rupiah (null jika bukan transaksi)
 * @property {string|null} note - catatan/keterangan transaksi
 * @property {string|null} category - kategori (food, transport, shopping, dll)
 * @property {number|null} list_count - jumlah item untuk LIST (null = default 5)
 */

const SYSTEM_PROMPT = `
Kamu adalah parser intent untuk bot keuangan WhatsApp berbahasa Indonesia.
Tugasmu: analisis pesan pengguna dan kembalikan JSON terstruktur.

Intent yang tersedia:
- CATAT_KELUAR: pengeluaran/bayar/beli/habis uang
- CATAT_MASUK: pemasukan/terima/dapat uang
- SALDO: ingin tahu saldo/sisa uang
- LIST: mau lihat daftar/riwayat transaksi
- HAPUS: ingin hapus/batalkan transaksi terakhir
- SET_GAJI: mau set gaji/income bulanan referensi
- REKAP_HARI: rekap hari ini
- REKAP_MINGGU: rekap minggu ini
- REKAP_BULAN: rekap bulan ini (default kalau hanya "rekap")
- REKAP_TAHUN: rekap tahun ini
- BANTUAN: minta bantuan/menu/info bot
- UNKNOWN: tidak relevan dengan keuangan

Kategori pengeluaran (pilih persis salah satu key ini):
- makan: makan, minum, kopi, snack, warung, restoran, sarapan
- transport: bensin, ojek, gojek, grab, toll, parkir, angkot
- belanja: belanja, baju, sepatu, elektronik, indomaret, alfamart
- tagihan: listrik, air, internet, wifi, pulsa, token, sewa
- kesehatan: dokter, obat, apotek, rs, rumah sakit
- hiburan: nonton, bioskop, game, netflix, main
- pendidikan: kursus, buku, spp, kuliah
- lainnya: selain di atas

Format output JSON:
{
  "intent": "CATAT_KELUAR",
  "amount": 35000,
  "note": "makan siang",
  "category": "makan",
  "list_count": null
}

Aturan penting:
- amount selalu dalam rupiah (bulat, tanpa desimal)
- rb/ribu = x1000, k = x1000, jt/juta = x1000000
- Kalau tidak ada nominal → amount: null
- Kalau bukan transaksi → note: null, category: null
- list_count hanya diisi untuk intent LIST (misal "list 10" → 10)
- Kalau ragu antara REKAP_BULAN dan lainnya → REKAP_BULAN
`.trim()

/**
 * Parse pesan bebas dengan Gemini NLU
 * @param {string} text - pesan dari user
 * @returns {Promise<NLUResult|null>} null jika NLU tidak tersedia (pakai fallback)
 */
export async function parseWithNLU(text) {
  if (!groq) return null // Tidak ada API key → pakai regex fallback

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Pesan: "${text}"` },
      ],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
      temperature: 0.1,
    })

    const raw = chatCompletion.choices[0]?.message?.content?.trim()
    const parsed = JSON.parse(raw)

    // Validasi minimal
    if (!parsed.intent) return null

    return {
      intent: parsed.intent,
      amount: parsed.amount ?? null,
      note: parsed.note ?? null,
      category: parsed.category ?? null,
      list_count: parsed.list_count ?? null,
    }
  } catch (err) {
    console.error('NLU error, fallback ke regex:', err.message)
    return null // Fallback ke regex
  }
}

export const nluAvailable = () => groq !== null
