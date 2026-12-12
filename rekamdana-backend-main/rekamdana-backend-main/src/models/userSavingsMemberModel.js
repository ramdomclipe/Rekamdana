import pool from "../config/db.js";

// ========================================
// GET anggota grup yang diikuti user
// ========================================

export async function getUserSavingsGroupMembers(groupId, userId) {
  // Cek dulu apakah user adalah anggota aktif grup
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

  const membersResult = await pool.query(
    `
    SELECT
      sm.id,
      sm.group_id,
      sm.user_id,
      sm.role,
      sm.status,
      sm.joined_at,
      u.username,
      u.email,
      u.image
    FROM savings_members sm
    INNER JOIN users u
      ON u.id = sm.user_id
    WHERE sm.group_id = $1
      AND sm.status = 'active'
    ORDER BY sm.joined_at ASC
    `,
    [groupId],
  );

  return membersResult.rows;
}
