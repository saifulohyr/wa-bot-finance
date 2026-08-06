-- ============================================
-- Schema Database Supabase
-- Jalankan di Supabase SQL Editor
-- ============================================

-- Tabel users
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone       TEXT UNIQUE NOT NULL,
  name        TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Tabel transactions
CREATE TABLE IF NOT EXISTS transactions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  amount      NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
  category    TEXT NOT NULL DEFAULT 'lainnya',
  note        TEXT DEFAULT '',
  date        DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Tabel budgets (gaji referensi per bulan)
CREATE TABLE IF NOT EXISTS budgets (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  monthly_income  NUMERIC(15, 2),
  month           TEXT NOT NULL,   -- Format: 'YYYY-MM'
  created_at      TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, month)
);

-- Index untuk performa query
CREATE INDEX IF NOT EXISTS idx_transactions_user_date
  ON transactions (user_id, date);

CREATE INDEX IF NOT EXISTS idx_transactions_user_created
  ON transactions (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_budgets_user_month
  ON budgets (user_id, month);

-- Row Level Security (opsional, untuk keamanan extra)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

-- Policy: service_role bisa akses semua (untuk bot)
CREATE POLICY "service_role_all" ON users FOR ALL USING (true);
CREATE POLICY "service_role_all" ON transactions FOR ALL USING (true);
CREATE POLICY "service_role_all" ON budgets FOR ALL USING (true);
