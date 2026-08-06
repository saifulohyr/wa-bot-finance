// ============================================
// Message Router — routing semua pesan masuk ke handler yang tepat
// Urutan: NLU (Gemini) → Regex Fallback → Handler
// ============================================
import { detectIntent, INTENT } from '../parser/intentParser.js'
import { parseWithNLU, nluAvailable } from '../services/geminiNLU.js'
import { getOrCreateUser } from '../services/supabase.js'
import { handleCatat, handleHapus, handleList } from '../handlers/transaksi.js'
import { handleSaldo, handleSetGaji } from '../handlers/saldo.js'
import { handleRekapHari, handleRekapMinggu, handleRekapBulan, handleRekapTahun } from '../handlers/rekap.js'
import { handleBantuan } from '../handlers/bantuan.js'

/**
 * Handle pesan masuk dari user WA
 * @param {string} phone - nomor WA pengirim (tanpa +)
 * @param {string} text - isi pesan
 * @returns {string} pesan balasan
 */
export async function routeMessage(phone, text) {
  try {
    // Auto register atau ambil user
    const user = await getOrCreateUser(phone)

    let intent = INTENT.UNKNOWN
    let nluResult = null

    // ── Coba NLU Gemini dulu ─────────────────────────────────────────────────
    if (nluAvailable()) {
      nluResult = await parseWithNLU(text)
      if (nluResult) {
        intent = nluResult.intent
        console.log(`🧠 NLU: ${intent} | amount=${nluResult.amount} | note="${nluResult.note}"`)
      }
    }

    // ── Fallback ke regex jika NLU tidak tersedia/gagal ──────────────────────
    if (intent === INTENT.UNKNOWN && !nluResult) {
      intent = detectIntent(text)
      console.log(`📝 Regex: ${intent}`)
    }

    // ── Routing ke handler ───────────────────────────────────────────────────
    switch (intent) {
      case INTENT.CATAT_KELUAR:
        return await handleCatat(user, text, 'expense', nluResult)

      case INTENT.CATAT_MASUK:
        return await handleCatat(user, text, 'income', nluResult)

      case INTENT.HAPUS:
        return await handleHapus(user)

      case INTENT.LIST:
        return await handleList(user, text, nluResult?.list_count)

      case INTENT.SALDO:
        return await handleSaldo(user)

      case INTENT.SET_GAJI:
        return await handleSetGaji(user, text, nluResult)

      case INTENT.REKAP_HARI:
        return await handleRekapHari(user)

      case INTENT.REKAP_MINGGU:
        return await handleRekapMinggu(user)

      case INTENT.REKAP_BULAN:
        return await handleRekapBulan(user)

      case INTENT.REKAP_TAHUN:
        return await handleRekapTahun(user)

      case INTENT.BANTUAN:
        return handleBantuan()

      case INTENT.UNKNOWN:
      default:
        return [
          `❓ Maaf, pesan tidak dikenali.`,
          ``,
          `Contoh yang bisa dicoba:`,
          `• tadi makan siang habis 35rb`,
          `• baru bayar kosan 1.5jt`,
          `• dapet THR 3 juta`,
          `• saldo`,
          `• rekap`,
          ``,
          `Ketik *bantuan* untuk menu lengkap.`,
        ].join('\n')
    }
  } catch (err) {
    console.error('Error routing message:', err)
    return `⚠️ Terjadi kesalahan. Coba lagi beberapa saat.\n\n_Error: ${err.message}_`
  }
}
