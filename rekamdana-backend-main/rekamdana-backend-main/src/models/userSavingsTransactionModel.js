import pool from "../config/db.js";

// ========================================
// GET transaksi grup untuk User
// ========================================

export async function getUserSavingsGroupTransactions(groupId, userId) {
  // Cek apakah user merupakan anggota aktif grup
  const membershipResult = await pool.query(
    `
    SELECT
      id,
      group_id,
      user_id,
      role,
      status,
      joined_at
    FROM savings_members
    WHERE group_id = $1
      AND user_id = $2
      AND status = 'active'
    LIMIT 1
    `,
    [groupId, userId],
  );

  if (!membershipResult.rows[0]) {
    return null;
  }

  // Ambil transaksi grup
  const transactionsResult = await pool.query(
    `
    SELECT
      st.id,
      st.group_id,
      st.user_id,
      st.type,
      st.amount,
      st.note,
      st.status,
      st.approved_by,
      st.transaction_date,
      st.created_at,
      u.username,
      u.email
    FROM savings_transactions st
    INNER JOIN users u
      ON u.id = st.user_id
    WHERE st.group_id = $1
    ORDER BY st.created_at DESC
    `,
    [groupId],
  );

  return transactionsResult.rows;
}
