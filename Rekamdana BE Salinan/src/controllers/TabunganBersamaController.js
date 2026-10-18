import pool from "../config/db.js";
import jwt from "jsonwebtoken";

// 1. POST: Buat Tabungan Baru
export const createTabungan = async (req, res) => {
  try {
    const {
      owner_id,
      nama,
      name,
      kategori,
      target_total,
      target_amount,
      tanggal_tercapai,
      frekuensi,
    } = req.body;
    const groupName = nama || name;
    const target = target_total || target_amount || 0;

    const query = `
      INSERT INTO savings_groups (created_by, name, kategori, target_amount, tanggal_tercapai, frekuensi) 
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *;
    `;
    const values = [
      owner_id,
      groupName,
      kategori,
      target,
      tanggal_tercapai || null,
      frekuensi || "Mingguan",
    ];

    const newTabungan = await pool.query(query, values);
    const createdGroup = newTabungan.rows[0];

    // Tambahkan creator sebagai owner di savings_members
    if (owner_id) {
      await pool.query(
        `INSERT INTO savings_members (group_id, user_id, role, status) VALUES ($1, $2, 'owner', 'active') ON CONFLICT DO NOTHING`,
        [createdGroup.id, owner_id],
      );
    }

    res
      .status(201)
      .json({ message: "Tabungan berhasil dibuat", data: createdGroup });
  } catch (err) {
    console.error("Error createTabungan:", err.message);
    res.status(500).json({ error: "Server Error" });
  }
};

// 1b. PUT: Update Tabungan
export const updateTabungan = async (req, res) => {
  const { id } = req.params;
  const {
    nama,
    name,
    target_total,
    target_amount,
    tanggal_tercapai,
    deskripsi,
    description,
  } = req.body;

  try {
    // Cek apakah tabungan ada
    const groupCheck = await pool.query(
      `SELECT id FROM savings_groups WHERE id = $1`,
      [id],
    );
    if (groupCheck.rows.length === 0) {
      return res.status(404).json({ message: "Tabungan tidak ditemukan" });
    }

    const groupName = nama !== undefined ? nama : name;
    const target = target_total !== undefined ? target_total : target_amount;
    const desc = description !== undefined ? description : deskripsi;

    // Build dynamic update query
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (groupName !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(groupName);
    }
    if (target !== undefined) {
      updates.push(`target_amount = $${paramIndex++}`);
      values.push(target);
    }
    if (tanggal_tercapai !== undefined) {
      updates.push(`tanggal_tercapai = $${paramIndex++}`);
      values.push(tanggal_tercapai || null);
    }
    if (desc !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      values.push(desc || null);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: "Tidak ada data yang diubah" });
    }

    values.push(id);
    const query = `UPDATE savings_groups SET ${updates.join(", ")} WHERE id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);

    res.status(200).json({
      message: "Tabungan berhasil diperbarui",
      data: result.rows[0],
    });
  } catch (err) {
    console.error("Error updateTabungan:", err.message);
    res.status(500).json({ error: "Server Error", message: err.message });
  }
};

// 2. GET: Ambil Semua Daftar Tabungan
export const getAllTabungan = async (req, res) => {
  try {
    const allTabungan = await pool.query(`
      SELECT sg.*, sg.name as nama, sg.target_amount as target_total,
        COALESCE((
          SELECT SUM(CASE WHEN st.type = 'deposit' AND st.status = 'approved' THEN st.amount WHEN st.type = 'withdrawal' AND st.status = 'approved' THEN -st.amount ELSE 0 END)
          FROM savings_transactions st
          WHERE st.group_id = sg.id
        ), 0) as terkumpul
      FROM savings_groups sg 
      ORDER BY sg.created_at DESC
    `);

    const totalSaldoResult = await pool.query(`
      SELECT COALESCE(SUM(CASE WHEN type = 'deposit' AND status = 'approved' THEN amount WHEN type = 'withdrawal' AND status = 'approved' THEN -amount ELSE 0 END), 0) as total 
      FROM savings_transactions
    `);
    const totalSaldo = Number(totalSaldoResult.rows[0]?.total || 0);

    res.json({ daftarTabungan: allTabungan.rows, totalSaldo });
  } catch (err) {
    console.error("Error getAllTabungan:", err.message);
    res.status(500).json({ error: "Server Error" });
  }
};

// 3. GET: Ambil Detail Tabungan beserta Anggota dan Riwayatnya
export const getDetailTabungan = async (req, res) => {
  const { id } = req.params;
  try {
    const tabunganQuery = await pool.query(
      `SELECT sg.*, u.username as owner_name 
       FROM savings_groups sg 
       LEFT JOIN users u ON sg.created_by = u.id 
       WHERE sg.id = $1`,
      [id],
    );

    if (tabunganQuery.rows.length === 0) {
      return res.status(404).json({ message: "Tabungan tidak ditemukan" });
    }

    const group = tabunganQuery.rows[0];

    // Ambil Saldo Terkumpul
    const balanceResult = await pool.query(
      `SELECT COALESCE(SUM(
         CASE 
           WHEN type = 'deposit' AND status = 'approved' THEN amount 
           WHEN type = 'withdrawal' AND status = 'approved' THEN -amount 
           ELSE 0 
         END
       ), 0) AS total 
       FROM savings_transactions 
       WHERE group_id = $1`,
      [id],
    );
    const terkumpul = Number(balanceResult.rows[0]?.total || 0);

    // Ambil Anggota beserta total kontribusi masing-masing
    const anggotaQuery = await pool.query(
      `SELECT sm.id, sm.role, sm.status, sm.joined_at, u.id as user_id, u.username as name, u.email as email_anggota, u.image,
              COALESCE(
                (
                  SELECT SUM(CASE WHEN st.type = 'deposit' AND st.status = 'approved' THEN st.amount WHEN st.type = 'withdrawal' AND st.status = 'approved' THEN -st.amount ELSE 0 END)
                  FROM savings_transactions st
                  WHERE st.group_id = sm.group_id AND st.user_id = u.id
                ), 0
              )::numeric as kontribusi
       FROM savings_members sm 
       JOIN users u ON sm.user_id = u.id 
       WHERE sm.group_id = $1
       ORDER BY (CASE WHEN sm.role = 'owner' THEN 1 WHEN sm.role = 'admin' THEN 2 ELSE 3 END), sm.joined_at ASC`,
      [id],
    );

    // Ambil Riwayat Transaksi
    const riwayatQuery = await pool.query(
      `SELECT st.id, st.amount as nominal, st.note as catatan, st.created_at, st.transaction_date, 
              st.type, st.status, u.username as nama_penyetor, 'Tabungan' as sumber_dana
       FROM savings_transactions st 
       LEFT JOIN users u ON st.user_id = u.id 
       WHERE st.group_id = $1 
       ORDER BY st.created_at DESC LIMIT 10`,
      [id],
    );

    const detailData = {
      ...group,
      nama: group.name,
      target_total: Number(group.target_amount),
      terkumpul,
      anggota: anggotaQuery.rows,
      riwayat: riwayatQuery.rows,
    };

    res.status(200).json(detailData);
  } catch (error) {
    console.error("Error getDetailTabungan:", error.message);
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
};

// 4. POST: Tambah Transaksi / Saldo Tabungan
export const addTransaksiTabungan = async (req, res) => {
  const { id } = req.params;
  const { nominal, tanggal, sumberDana, catatan, user_id } = req.body;

  try {
    const groupCheck = await pool.query(
      `SELECT id FROM savings_groups WHERE id = $1`,
      [id],
    );
    if (groupCheck.rows.length === 0) {
      return res.status(404).json({ message: "Tabungan tidak ditemukan" });
    }

    const note =
      [sumberDana, catatan].filter(Boolean).join(" - ") ||
      "Setoran Tabungan Bersama";

    const insertResult = await pool.query(
      `INSERT INTO savings_transactions (group_id, user_id, type, amount, status, note, transaction_date) 
       VALUES ($1, $2, 'deposit', $3, 'approved', $4, COALESCE($5::timestamptz, CURRENT_TIMESTAMP)) 
       RETURNING *`,
      [id, user_id, nominal, note, tanggal || null],
    );

    res
      .status(200)
      .json({
        message: "Transaksi berhasil dicatat",
        data: insertResult.rows[0],
      });
  } catch (error) {
    console.error("Error addTransaksiTabungan:", error.message);
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
};

// 5. POST: Kirim Undangan via Email
export const inviteMember = async (req, res) => {
  const { id } = req.params;
  const { email_anggota, role = "member", pengundang } = req.body;

  try {
    const tabunganCek = await pool.query(
      `SELECT name FROM savings_groups WHERE id = $1`,
      [id],
    );
    if (tabunganCek.rows.length === 0) {
      return res.status(404).json({ message: "Tabungan tidak ditemukan" });
    }
    const namaTabungan = tabunganCek.rows[0].name;

    // Cari user berdasarkan email
    const userCek = await pool.query(
      `SELECT id, email FROM users WHERE email = $1`,
      [email_anggota],
    );
    if (userCek.rows.length === 0) {
      return res.status(404).json({
        message: `Pengguna dengan email "${email_anggota}" belum terdaftar di aplikasi. Pastikan teman Anda sudah mendaftar terlebih dahulu.`,
      });
    }

    const targetUserId = userCek.rows[0].id;
    const memberRole =
      (role || "member").toLowerCase() === "admin" ? "admin" : "member";

    // Cek apakah sudah jadi anggota
    const memberCek = await pool.query(
      `SELECT * FROM savings_members WHERE group_id = $1 AND user_id = $2`,
      [id, targetUserId],
    );
    if (memberCek.rows.length > 0) {
      return res
        .status(400)
        .json({
          message: `Email "${email_anggota}" sudah menjadi anggota grup tabungan ini.`,
        });
    }

    await pool.query(
      `INSERT INTO savings_members (group_id, user_id, role, status) VALUES ($1, $2, $3, 'active')`,
      [id, targetUserId, memberRole],
    );

    // Kirim email notifikasi jika konfigurasi email ada
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        const nodemailerModule = await import("nodemailer");
        const nodemailer = nodemailerModule.default || nodemailerModule;
        const token = jwt.sign(
          { tabunganId: id, email: email_anggota, role: memberRole },
          process.env.JWT_SECRET,
          { expiresIn: "3d" },
        );
        const inviteLink = `${process.env.FRONTEND_URL || "http://localhost:3000"}/detail-tabungan?id=${id}`;

        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
        });

        const mailOptions = {
          from: `"${pengundang || "MoneyTracker"} (via MoneyTracker)" <${process.env.EMAIL_USER}>`,
          to: email_anggota,
          subject: `Undangan Menabung Bersama: ${namaTabungan}`,
          html: `<p>Anda telah diundang untuk bergabung ke grup tabungan <b>${namaTabungan}</b>.</p><p><a href="${inviteLink}">Klik disini untuk melihat detail</a></p>`,
        };

        await transporter.sendMail(mailOptions);
      } catch (mailErr) {
        console.warn(
          "Gagal mengirim email undangan, namun anggota berhasil ditambahkan:",
          mailErr.message,
        );
      }
    }

    res
      .status(200)
      .json({
        message: `Berhasil menambahkan ${email_anggota} ke grup tabungan!`,
      });
  } catch (error) {
    console.error("Error inviteMember:", error.message);
    res
      .status(500)
      .json({ message: "Terjadi kesalahan saat memproses undangan" });
  }
};

// 6. POST: Gabung ke Tabungan via Link Langsung
export const joinTabungan = async (req, res) => {
  const { id } = req.params;
  const { user_id } = req.body;

  try {
    if (!user_id) {
      return res
        .status(400)
        .json({ message: "User ID diperlukan untuk bergabung" });
    }

    const groupCheck = await pool.query(
      `SELECT id, name FROM savings_groups WHERE id = $1`,
      [id],
    );
    if (groupCheck.rows.length === 0) {
      return res.status(404).json({ message: "Tabungan tidak ditemukan" });
    }

    // Cek apakah sudah jadi anggota
    const memberCheck = await pool.query(
      `SELECT * FROM savings_members WHERE group_id = $1 AND user_id = $2`,
      [id, user_id],
    );

    if (memberCheck.rows.length > 0) {
      return res
        .status(400)
        .json({ message: "Anda sudah menjadi anggota di tabungan ini." });
    }

    await pool.query(
      `INSERT INTO savings_members (group_id, user_id, role, status) VALUES ($1, $2, 'member', 'active')`,
      [id, user_id],
    );

    res
      .status(200)
      .json({ message: "Selamat, Anda berhasil bergabung ke grup tabungan!" });
  } catch (error) {
    console.error("Error joinTabungan:", error.message);
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
};

// 6. PUT: Update Peran Anggota
export const updateMemberRole = async (req, res) => {
  const { id, email } = req.params;
  const { newRole } = req.body;

  try {
    const userQuery = await pool.query(
      `SELECT id FROM users WHERE email = $1`,
      [email],
    );
    if (userQuery.rows.length === 0) {
      return res.status(404).json({ message: "Anggota tidak ditemukan" });
    }

    const memberRole =
      (newRole || "member").toLowerCase() === "admin" ? "admin" : "member";

    const updateQuery = await pool.query(
      `UPDATE savings_members SET role = $1 WHERE group_id = $2 AND user_id = $3 RETURNING *`,
      [memberRole, id, userQuery.rows[0].id],
    );

    if (updateQuery.rows.length === 0) {
      return res
        .status(404)
        .json({ message: "Anggota tidak ditemukan di grup ini" });
    }

    res
      .status(200)
      .json({ message: "Peran berhasil diubah", data: updateQuery.rows[0] });
  } catch (error) {
    console.error("Error updateMemberRole:", error.message);
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
};

// 7. DELETE: Hapus Akses Anggota
export const removeMember = async (req, res) => {
  const { id, email } = req.params;

  try {
    const userQuery = await pool.query(
      `SELECT id FROM users WHERE email = $1`,
      [email],
    );
    if (userQuery.rows.length === 0) {
      return res.status(404).json({ message: "Anggota tidak ditemukan" });
    }

    const deleteQuery = await pool.query(
      `DELETE FROM savings_members WHERE group_id = $1 AND user_id = $2 RETURNING *`,
      [id, userQuery.rows[0].id],
    );

    if (deleteQuery.rows.length === 0) {
      return res
        .status(404)
        .json({ message: "Anggota tidak ditemukan di grup ini" });
    }

    res.status(200).json({ message: "Anggota berhasil dihapus" });
  } catch (error) {
    console.error("Error removeMember:", error.message);
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
};
