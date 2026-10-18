import pool from "../config/db.js";

// ========================================
// GET semua anggota dalam satu grup
// ========================================

export async function getMembersByGroupId(groupId) {
  const result = await pool.query(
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
      u.phone_number,
      u.image
    FROM savings_members sm
    INNER JOIN users u ON u.id = sm.user_id
    WHERE sm.group_id = $1
    ORDER BY sm.joined_at ASC
    `,
    [groupId],
  );

  return result.rows;
}

// ========================================
// GET satu anggota berdasarkan ID
// ========================================

export async function findSavingsMemberById(id) {
  const result = await pool.query(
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
      u.phone_number,
      u.image
    FROM savings_members sm
    INNER JOIN users u ON u.id = sm.user_id
    WHERE sm.id = $1
    LIMIT 1
    `,
    [id],
  );

  return result.rows[0];
}

// ========================================
// CEK apakah user sudah menjadi anggota grup
// ========================================

export async function findMemberByGroupAndUser(groupId, userId) {
  const result = await pool.query(
    `
    SELECT *
    FROM savings_members
    WHERE group_id = $1
      AND user_id = $2
    LIMIT 1
    `,
    [groupId, userId],
  );

  return result.rows[0];
}

// ========================================
// TAMBAH anggota ke grup
// ========================================

export async function addSavingsMember({ group_id, user_id, role = "member" }) {
  const result = await pool.query(
    `
    INSERT INTO savings_members (
      group_id,
      user_id,
      role
    )
    VALUES ($1, $2, $3)
    RETURNING *
    `,
    [group_id, user_id, role],
  );

  return result.rows[0];
}

// ========================================
// UPDATE anggota
// ========================================

export async function updateSavingsMemberById(id, fields) {
  const columns = [];
  const values = [];
  let index = 1;

  for (const key in fields) {
    columns.push(`${key} = $${index}`);
    values.push(fields[key]);
    index++;
  }

  if (columns.length === 0) {
    return null;
  }

  const query = `
    UPDATE savings_members
    SET ${columns.join(", ")}
    WHERE id = $${index}
    RETURNING *
  `;

  values.push(id);

  const result = await pool.query(query, values);

  return result.rows[0];
}

// ========================================
// HAPUS anggota dari grup
// ========================================

export async function deleteSavingsMemberById(id) {
  const result = await pool.query(
    `
    DELETE FROM savings_members
    WHERE id = $1
    RETURNING *
    `,
    [id],
  );

  return result.rows[0];
}
