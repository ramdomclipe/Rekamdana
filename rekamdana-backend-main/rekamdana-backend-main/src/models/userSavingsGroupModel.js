import pool from "../config/db.js";

// ========================================
// GET grup yang diikuti oleh user
// ========================================

export async function getSavingsGroupsByUserId(userId) {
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
      sg.kategori,
      sg.tanggal_tercapai,
      sg.frekuensi,

      sm.role AS member_role,
      sm.status AS member_status,
      sm.joined_at,

      u.username AS creator_username

    FROM savings_members sm

    INNER JOIN savings_groups sg
      ON sg.id = sm.group_id

    INNER JOIN users u
      ON u.id = sg.created_by

    WHERE sm.user_id = $1
      AND sm.status = 'active'

    ORDER BY sm.joined_at DESC
    `,
    [userId],
  );

  return result.rows;
}

// ========================================
// GET detail grup yang diikuti user
// ========================================

export async function getUserSavingsGroupById(groupId, userId) {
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
      sg.kategori,
      sg.tanggal_tercapai,
      sg.frekuensi,

      sm.role AS member_role,
      sm.status AS member_status,
      sm.joined_at,

      u.username AS creator_username

    FROM savings_members sm

    INNER JOIN savings_groups sg
      ON sg.id = sm.group_id

    INNER JOIN users u
      ON u.id = sg.created_by

    WHERE sg.id = $1
      AND sm.user_id = $2
      AND sm.status = 'active'

    LIMIT 1
    `,
    [groupId, userId],
  );

  return result.rows[0];
}
