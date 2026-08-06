// ============================================
// Entry Point — Bot WhatsApp dengan Baileys
// ============================================
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
} from '@whiskeysockets/baileys'
import { Boom } from '@hapi/boom'
import qrcode from 'qrcode-terminal'
import pino from 'pino'
import 'dotenv/config'

import { routeMessage } from './messageRouter.js'

const logger = pino({ level: 'silent' }) // Matikan log Baileys yang berisik

async function startBot(attempt = 0) {
  console.log('🤖 FinanceBot starting...')

  const { state, saveCreds } = await useMultiFileAuthState('./auth_info')
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    logger,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    printQRInTerminal: false,
    browser: ['FinanceBot', 'Chrome', '120.0.0'],
    connectTimeoutMs: 60_000,
    keepAliveIntervalMs: 30_000, // Kirim ping tiap 30s agar koneksi stabil
    retryRequestDelayMs: 250,
    maxMsgRetryCount: 5,
  })

  // ── Event: Connection Update ───────────────────────────────────────────────
  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update

    if (qr) {
      console.log('\n📱 Scan QR code di bawah dengan WhatsApp kamu:\n')
      qrcode.generate(qr, { small: true })
      console.log('\nBuka WhatsApp → Perangkat Tertaut → Tautkan Perangkat\n')
    }

    if (connection === 'close') {
      const reason = new Boom(lastDisconnect?.error)?.output?.statusCode
      console.log('⚡ Koneksi terputus, alasan:', reason)

      if (reason === DisconnectReason.loggedOut) {
        console.log('❌ Terlogout! Hapus folder auth_info dan restart.')
        process.exit(1)
      } else {
        // Exponential backoff: 5s, 10s, 20s, 40s, max 120s
        const delay = Math.min(5000 * Math.pow(2, attempt), 120_000)
        console.log(`🔄 Reconnecting dalam ${delay / 1000}s... (attempt ${attempt + 1})`)

        // Stop jika sudah terlalu banyak reconnect (WA akan logout)
        if (attempt >= 10) {
          console.log('❌ Terlalu banyak reconnect. Hapus auth_info dan restart manual.')
          process.exit(1)
        }

        setTimeout(() => startBot(attempt + 1), delay)
      }
    }

    if (connection === 'open') {
      console.log('✅ FinanceBot terhubung ke WhatsApp!')
      console.log(`📞 Nomor: ${sock.user?.id}`)
      attempt = 0 // reset counter setelah berhasil konek
    }
  })

  // ── Event: Credentials Update ─────────────────────────────────────────────
  sock.ev.on('creds.update', saveCreds)

  // ── Event: Pesan Masuk ────────────────────────────────────────────────────
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    // Hanya proses pesan baru (bukan notifikasi history)
    if (type !== 'notify') return

    for (const msg of messages) {
      // Skip pesan dari bot sendiri
      if (msg.key.fromMe) continue

      // Skip pesan dari grup
      if (msg.key.remoteJid?.endsWith('@g.us')) continue

      // Ambil teks pesan
      const text =
        msg.message?.conversation ||
        msg.message?.extendedTextMessage?.text ||
        msg.message?.ephemeralMessage?.message?.conversation ||
        ''

      if (!text.trim()) continue

      // Ambil nomor pengirim (bersihkan suffix)
      const phone = msg.key.remoteJid?.replace('@s.whatsapp.net', '') ?? ''
      if (!phone) continue

      console.log(`📨 Pesan dari ${phone}: ${text}`)

      try {
        // Tandai sebagai sudah dibaca
        await sock.readMessages([msg.key])

        // Kirim "typing..." indicator
        await sock.sendPresenceUpdate('composing', msg.key.remoteJid)

        // Proses pesan
        const reply = await routeMessage(phone, text)

        // Kirim balasan
        await sock.sendMessage(msg.key.remoteJid, { text: reply })

        console.log(`✅ Reply dikirim ke ${phone}`)
      } catch (err) {
        console.error(`❌ Error handle pesan dari ${phone}:`, err)
        try {
          await sock.sendMessage(msg.key.remoteJid, {
            text: '⚠️ Terjadi kesalahan. Coba lagi nanti ya.',
          })
        } catch {}
      }
    }
  })

  return sock
}

// ── Handle process signals ────────────────────────────────────────────────────
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err)
})

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason)
})

// ── Start ─────────────────────────────────────────────────────────────────────
startBot().catch(console.error)
