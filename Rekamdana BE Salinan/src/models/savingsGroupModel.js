import pool from "../config/db.js";

// ========================================
// GET semua grup tabungan
// ========================================

export async function getAllSavingsGroups() {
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
      u.username AS creator_username,
      u.email AS creator_email,
      COALESCE((
        SELECT COUNT(*)
        FROM savings_members sm
        WHERE sm.group_id = sg.id
      ), 0)::int AS members_count,
      COALESCE((
        SELECT SUM(CASE WHEN st.type = 'deposit' AND st.status = 'approved' THEN st.amount WHEN st.type = 'withdrawal' AND st.status = 'approved' THEN -st.amount ELSE 0 END)
        FROM savings_transactions st
        WHERE st.group_id = sg.id
      ), 0)::numeric AS current_amount
    FROM savings_groups sg
    LEFT JOIN users u ON u.id = sg.created_by
    ORDER BY sg.created_at DESC
    `,
  );

  return result.rows;
}

// ========================================
// GET satu grup berdasarkan ID
// ========================================

export async function findSavingsGroupById(id) {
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
      u.username AS creator_username,
      u.email AS creator_email,
      COALESCE((
        SELECT COUNT(*)
        FROM savings_members sm
        WHERE sm.group_id = sg.id
      ), 0)::int AS members_count,
      COALESCE((
        SELECT SUM(CASE WHEN st.type = 'deposit' AND st.status = 'approved' THEN st.amount WHEN st.type = 'withdrawal' AND st.status = 'approved' THEN -st.amount ELSE 0 END)
        FROM savings_transactions st
        WHERE st.group_id = sg.id
      ), 0)::numeric AS current_amount
    FROM savings_groups sg
    LEFT JOIN users u ON u.id = sg.created_by
    WHERE sg.id = $1
    LIMIT 1
    `,
    [id],
  );

  return result.rows[0];
}

// ========================================
// CREATE grup tabungan
// ========================================

export async function createSavingsGroup({
  name,
  description,
  target_amount,
  created_by,
  kategori,
  tanggal_tercapai,
  frekuensi,
  status = "active",
}) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const result = await client.query(
      `
      INSERT INTO savings_groups (
        name,
        description,
        target_amount,
        created_by,
        kategori,
        tanggal_tercapai,
        frekuensi,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
      `,
      [
        name,
        description,
        target_amount,
        created_by,
        kategori,
        tanggal_tercapai,
        frekuensi,
        status,
      ],
    );

    const group = result.rows[0];

    // Otomatis tambahkan pembuat sebagai owner grup di tabel savings_members
    if (group && created_by) {
      await client.query(
        `INSERT INTO savings_members (group_id, user_id, role, status)
         VALUES ($1, $2, 'owner', 'active')
         ON CONFLICT (group_id, user_id) DO NOTHING`,
        [group.id, created_by],
      );
    }

    await client.query("COMMIT");
    return group;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

// ========================================
// UPDATE grup tabungan
// ========================================

export async function updateSavingsGroupById(id, fields) {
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
    UPDATE savings_groups
    SET ${columns.join(", ")}
    WHERE id = $${index}
    RETURNING *
  `;

  values.push(id);

  const result = await pool.query(query, values);

  return result.rows[0];
}

// ========================================
// DELETE grup tabungan
// ========================================

export async function deleteSavingsGroupById(id) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Hapus data anak terlebih dahulu untuk menjamin kebersihan dan menghindari FK error
    await client.query("DELETE FROM savings_transactions WHERE group_id = $1", [id]);
    await client.query("DELETE FROM savings_members WHERE group_id = $1", [id]);
    const result = await client.query(
      `
      DELETE FROM savings_groups
      WHERE id = $1
      RETURNING *
      `,
      [id],
    );
    await client.query("COMMIT");
    return result.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
