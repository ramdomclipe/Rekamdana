import {
  getAllUsers,
  findUserById,
  updateUserById,
  deleteUserById,
  createUser,
  findUserByEmail,
} from "../models/userModel.js";
import bcrypt from "bcryptjs";

// ========================================
// GET semua pengguna untuk Admin
// ========================================

export async function getAdminUsers(req, res, next) {
  try {
    const users = await getAllUsers();

    // Jangan kirim password ke frontend Admin
    const safeUsers = users.map((user) => {
      const { password, ...userWithoutPassword } = user;

      return userWithoutPassword;
    });

    res.json({
      users: safeUsers,
    });
  } catch (err) {
    console.error("Error fetching admin users:", err);
    next(err);
  }
}

// ========================================
// GET detail satu pengguna untuk Admin
// ========================================

export async function getAdminUserById(req, res, next) {
  try {
    const { id } = req.params;

    const user = await findUserById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Ambil grup yang diikuti pengguna ini
    const { default: pool } = await import("../config/db.js");
    const groupsResult = await pool.query(
      `
      SELECT sg.id, sg.name, sg.status, sg.kategori, sm.role,
             (SELECT COALESCE(SUM(amount), 0) FROM savings_transactions WHERE group_id = sg.id AND user_id = sm.user_id AND type = 'deposit' AND status = 'approved') -
             (SELECT COALESCE(SUM(amount), 0) FROM savings_transactions WHERE group_id = sg.id AND user_id = sm.user_id AND type = 'withdrawal' AND status = 'approved') AS contribution
      FROM savings_groups sg
      INNER JOIN savings_members sm ON sm.group_id = sg.id
      WHERE sm.user_id = $1
    `,
      [id],
    );

    // Ambil aktivitas terkini (transaksi) - gabungan tabungan dan personal
    const activitiesResult = await pool.query(
      `
      (
        SELECT id, type, amount, 'completed' as status, created_at, NULL as group_name, 'personal' as source_type, name as source_name
        FROM transactions
        WHERE user_id = $1
      )
      UNION ALL
      (
        SELECT st.id, st.type, st.amount, st.status, st.created_at, sg.name as group_name, 'savings' as source_type, NULL as source_name
        FROM savings_transactions st
        LEFT JOIN savings_groups sg ON sg.id = st.group_id
        WHERE st.user_id = $1
      )
      ORDER BY created_at DESC
      LIMIT 15
    `,
      [id],
    );

    // Jangan kirim password ke frontend Admin
    const { password, ...userWithoutPassword } = user;

    res.json({
      user: {
        ...userWithoutPassword,
        groups: groupsResult.rows,
        activities: activitiesResult.rows,
      },
    });
  } catch (err) {
    console.error("Error fetching admin user by id:", err);
    next(err);
  }
}

// ========================================
// UPDATE data pengguna oleh Admin
// ========================================

export async function updateAdminUser(req, res, next) {
  try {
    const { id } = req.params;

    // Cek apakah user ada
    const existingUser = await findUserById(id);

    if (!existingUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Hanya field yang diizinkan yang bisa diubah
    const allowedFields = [
      "username",
      "phone_number",
      "email",
      "domisili",
      "status_mahasiswa",
      "jenis_kelamin",
      "role",
      "image",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No valid fields to update",
      });
    }

    if (updateData.status_mahasiswa) {
      if (
        updateData.status_mahasiswa === "Tidak Aktif" ||
        updateData.status_mahasiswa.toLowerCase() === "non-aktif"
      ) {
        updateData.status_mahasiswa = "Non-Aktif";
      }
    }

    const updatedUser = await updateUserById(id, updateData);

    // Jangan kirim password
    const { password, ...safeUser } = updatedUser;

    res.json({
      message: "User updated successfully",
      user: safeUser,
    });
  } catch (err) {
    console.error("Error updating admin user:", err);
    next(err);
  }
}

// ========================================
// DELETE pengguna oleh Admin
// ========================================

export async function deleteAdminUser(req, res, next) {
  try {
    const { id } = req.params;

    // Jangan izinkan Admin menghapus dirinya sendiri
    if (Number(id) === Number(req.user.id)) {
      return res.status(400).json({
        message: "Admin cannot delete their own account",
      });
    }

    const deletedUser = await deleteUserById(id);

    if (!deletedUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Jangan kirim password
    const { password, ...safeUser } = deletedUser;

    res.json({
      message: "User deleted successfully",
      user: safeUser,
    });
  } catch (err) {
    console.error("Error deleting admin user:", err);
    next(err);
  }
}

// ========================================
// RESET PASSWORD pengguna oleh Admin
// ========================================

export async function resetAdminUserPassword(req, res, next) {
  try {
    const { id } = req.params;

    // Check if user exists
    const existingUser = await findUserById(id);
    if (!existingUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Default password is "Password123!" for reset, or a random one
    // We'll set a standard default password like "Password123!" for simplicity or accept from body
    const newPassword = req.body.newPassword || "Password123!";

    // Hash password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updatedUser = await updateUserById(id, { password: hashedPassword });

    res.json({
      message: "Password reset successfully",
      newPassword: newPassword, // return for UI to display to admin
    });
  } catch (err) {
    console.error("Error resetting admin user password:", err);
    next(err);
  }
}

// ========================================
// CREATE admin account
// ========================================

export async function createAdminUser(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required" });
    }

    // Check if email already exists
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createUser({
      username: name,
      phone_number: "-",
      email,
      password: hashedPassword,
    });

    const adminUser = await updateUserById(user.id, {
      role: "admin",
      status_mahasiswa: "Aktif",
    });

    const { password: _, ...safeUser } = adminUser;
    res
      .status(201)
      .json({ message: "Admin created successfully", user: safeUser });
  } catch (err) {
    console.error("Error creating admin:", err);
    next(err);
  }
}
