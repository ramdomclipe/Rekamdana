import pool from "../config/db.js";

// ========================================
// Statistik pengguna
// ========================================

export async function getAdminUserStats() {
  const result = await pool.query(`
    SELECT
      COUNT(*)::int AS total_users,
      COUNT(*) FILTER (WHERE role = 'admin')::int AS total_admins,
      COUNT(*) FILTER (WHERE role = 'user')::int AS total_regular_users
    FROM users
  `);

  return result.rows[0];
}

// ========================================
// Statistik grup tabungan
// ========================================

export async function getAdminSavingsGroupStats() {
  const result = await pool.query(`
    SELECT
      COUNT(*)::int AS total_groups,
      COUNT(*) FILTER (WHERE status = 'active')::int AS active_groups,
      COUNT(*) FILTER (WHERE status = 'completed')::int AS completed_groups,
      COUNT(*) FILTER (WHERE status = 'cancelled')::int AS cancelled_groups
    FROM savings_groups
  `);

  return result.rows[0];
}

// ========================================
// Statistik transaksi tabungan
// ========================================

export async function getAdminSavingsTransactionStats() {
  const result = await pool.query(`
    SELECT
      COUNT(*)::int AS total_transactions,

      COUNT(*) FILTER (
        WHERE status = 'pending'
      )::int AS pending_transactions,

      COUNT(*) FILTER (
        WHERE status = 'approved'
      )::int AS approved_transactions,

      COUNT(*) FILTER (
        WHERE status = 'rejected'
      )::int AS rejected_transactions,

      COALESCE(
        SUM(amount) FILTER (
          WHERE type = 'deposit'
          AND status = 'approved'
        ),
        0
      )::numeric AS total_approved_deposit,

      COALESCE(
        SUM(amount) FILTER (
          WHERE type = 'withdrawal'
          AND status = 'approved'
        ),
        0
      )::numeric AS total_approved_withdrawal

    FROM savings_transactions
  `);

  return result.rows[0];
}
