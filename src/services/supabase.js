// ============================================
// Supabase Client
// ============================================
import { createClient } from '@supabase/supabase-js'
import 'dotenv/config'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('❌ SUPABASE_URL dan SUPABASE_ANON_KEY harus diisi di .env')
}

export const supabase = createClient(supabaseUrl, supabaseKey)

// ── User Operations ─────────────────────────────────────────────────────────

/**
 * Cari atau buat user baru berdasarkan nomor WA
 */
export async function getOrCreateUser(phone) {
  const { data: existing, error: fetchErr } = await supabase
    .from('users')
    .select('*')
    .eq('phone', phone)
    .single()

  if (existing) return existing

  const { data: newUser, error: createErr } = await supabase
    .from('users')
    .insert({ phone })
    .select()
    .single()

  if (createErr) throw new Error(`Gagal buat user: ${createErr.message}`)
  return newUser
}

// ── Transaksi Operations ─────────────────────────────────────────────────────

/**
 * Catat transaksi baru
 */
export async function catatTransaksi({ userId, type, amount, category, note, date }) {
  const { data, error } = await supabase
    .from('transactions')
    .insert({ user_id: userId, type, amount, category, note, date })
    .select()
    .single()

  if (error) throw new Error(`Gagal catat transaksi: ${error.message}`)
  return data
}

/**
 * Ambil transaksi terbaru
 */
export async function getTransaksiTerbaru(userId, limit = 5) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error(`Gagal ambil transaksi: ${error.message}`)
  return data
}

/**
 * Hapus transaksi terakhir
 */
export async function hapusTransaksiTerakhir(userId) {
  const { data: last, error: fetchErr } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (fetchErr || !last) return null

  const { error: deleteErr } = await supabase
    .from('transactions')
    .delete()
    .eq('id', last.id)

  if (deleteErr) throw new Error(`Gagal hapus transaksi: ${deleteErr.message}`)
  return last
}

/**
 * Hitung total income dan expense berdasarkan periode
 */
export async function getRingkasanPeriode(userId, startDate, endDate) {
  const { data, error } = await supabase
    .from('transactions')
    .select('type, amount, category')
    .eq('user_id', userId)
    .gte('date', startDate)
    .lte('date', endDate)

  if (error) throw new Error(`Gagal ambil ringkasan: ${error.message}`)

  const result = {
    income: 0,
    expense: 0,
    byCategory: {},
    transactions: data,
  }

  for (const t of data) {
    if (t.type === 'income') {
      result.income += Number(t.amount)
    } else {
      result.expense += Number(t.amount)
      result.byCategory[t.category] = (result.byCategory[t.category] ?? 0) + Number(t.amount)
    }
  }

  return result
}

/**
 * Ambil semua transaksi dalam periode (untuk prompt AI)
 */
export async function getTransaksiPeriode(userId, startDate, endDate) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: true })

  if (error) throw new Error(`Gagal ambil transaksi: ${error.message}`)
  return data
}

// ── Budget Operations ────────────────────────────────────────────────────────

/**
 * Set atau update gaji bulan ini
 */
export async function setGaji(userId, amount, month) {
  const { data, error } = await supabase
    .from('budgets')
    .upsert(
      { user_id: userId, monthly_income: amount, month },
      { onConflict: 'user_id,month' }
    )
    .select()
    .single()

  if (error) throw new Error(`Gagal set gaji: ${error.message}`)
  return data
}

/**
 * Ambil budget bulan ini
 */
export async function getBudgetBulanIni(userId, month) {
  const { data } = await supabase
    .from('budgets')
    .select('*')
    .eq('user_id', userId)
    .eq('month', month)
    .single()

  return data // bisa null kalau belum diset
}
