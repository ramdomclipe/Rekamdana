import pool from "../config/db.js";

// ========================================
// GET semua transaksi dalam satu grup
// ========================================

export async function getTransactionsByGroupId(groupId) {
  const result = await pool.query(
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
      u.email,
      approver.username AS approver_username
    FROM savings_transactions st
    INNER JOIN users u
      ON u.id = st.user_id
    LEFT JOIN users approver
      ON approver.id = st.approved_by
    WHERE st.group_id = $1
    ORDER BY st.created_at DESC
    `,
    [groupId],
  );

  return result.rows;
}

// ========================================
// GET satu transaksi berdasarkan ID
// ========================================

export async function findSavingsTransactionById(id) {
  const result = await pool.query(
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
      u.email,
      approver.username AS approver_username
    FROM savings_transactions st
    INNER JOIN users u
      ON u.id = st.user_id
    LEFT JOIN users approver
      ON approver.id = st.approved_by
    WHERE st.id = $1
    LIMIT 1
    `,
    [id],
  );

  return result.rows[0];
}

// ========================================
// CREATE transaksi tabungan
// ========================================

export async function createSavingsTransaction({
  group_id,
  user_id,
  type,
  amount,
  note,
  transaction_date,
}) {
  const result = await pool.query(
    `
    INSERT INTO savings_transactions (
      group_id,
      user_id,
      type,
      amount,
      note,
      transaction_date
    )
    VALUES ($1, $2, $3, $4, $5, COALESCE($6, CURRENT_TIMESTAMP))
    RETURNING *
    `,
    [group_id, user_id, type, amount, note || null, transaction_date || null],
  );

  return result.rows[0];
}

// ========================================
// UPDATE status transaksi
// ========================================

export async function updateSavingsTransactionStatus(id, status, approvedBy) {
  const result = await pool.query(
    `
    UPDATE savings_transactions
    SET
      status = $1,
      approved_by = $2
    WHERE id = $3
    RETURNING *
    `,
    [status, approvedBy, id],
  );

  return result.rows[0];
}

// ========================================
// DELETE transaksi
// ========================================

export async function deleteSavingsTransactionById(id) {
  const result = await pool.query(
    `
    DELETE FROM savings_transactions
    WHERE id = $1
    RETURNING *
    `,
    [id],
  );

  return result.rows[0];
}
