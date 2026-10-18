import pool from "../config/db.js";

// ========================================
// GET ringkasan satu grup tabungan
// ========================================

export async function getSavingsGroupSummary(groupId) {
  const result = await pool.query(
    `
    SELECT
      sg.id,
      sg.name,
      sg.description,
      sg.target_amount,
      sg.created_by,
      sg.status,
      sg.created_at,

      (
        SELECT COUNT(*)
        FROM savings_members sm
        WHERE sm.group_id = sg.id
          AND sm.status = 'active'
      )::int AS member_count,

      COALESCE(
        (
          SELECT SUM(st.amount)
          FROM savings_transactions st
          WHERE st.group_id = sg.id
            AND st.type = 'deposit'
            AND st.status = 'approved'
        ),
        0
      )::numeric AS total_approved_deposit,

      COALESCE(
        (
          SELECT SUM(st.amount)
          FROM savings_transactions st
          WHERE st.group_id = sg.id
            AND st.type = 'withdrawal'
            AND st.status = 'approved'
        ),
        0
      )::numeric AS total_approved_withdrawal,

      COALESCE(
        (
          SELECT COUNT(*)
          FROM savings_transactions st
          WHERE st.group_id = sg.id
            AND st.status = 'pending'
        ),
        0
      )::int AS pending_transaction_count

    FROM savings_groups sg
    WHERE sg.id = $1
    LIMIT 1
    `,
    [groupId],
  );

  if (!result.rows[0]) {
    return null;
  }

  const row = result.rows[0];

  const totalApprovedDeposit = Number(row.total_approved_deposit);

  const totalApprovedWithdrawal = Number(row.total_approved_withdrawal);

  const targetAmount = Number(row.target_amount);

  const currentBalance = totalApprovedDeposit - totalApprovedWithdrawal;

  let progressPercentage = 0;

  if (targetAmount > 0) {
    progressPercentage = (currentBalance / targetAmount) * 100;
  }

  // Progress tidak boleh kurang dari 0%
  if (progressPercentage < 0) {
    progressPercentage = 0;
  }

  // Progress maksimal 100%
  if (progressPercentage > 100) {
    progressPercentage = 100;
  }

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    target_amount: targetAmount,
    created_by: row.created_by,
    status: row.status,
    created_at: row.created_at,

    member_count: Number(row.member_count),

    total_approved_deposit: totalApprovedDeposit,

    total_approved_withdrawal: totalApprovedWithdrawal,

    current_balance: currentBalance,

    progress_percentage: Number(progressPercentage.toFixed(2)),

    pending_transaction_count: Number(row.pending_transaction_count),
  };
}
