import {
  getAllUsers,
  findUserById,
  updateUserById,
  updatePasswordById,
  updateProfilePictureById,
  deleteUserById,
} from "../models/userModel.js";

import bcrypt from "bcryptjs";
import cloudinary from "../config/cloudinary.js";
import pool from "../config/db.js";
import fs from "fs";
import path from "path";

// Menghapus password dari object user sebelum dikirim ke frontend
function sanitizeUser(user) {
  if (!user) return user;

  const { password, ...safeUser } = user;
  return safeUser;
}

// GET ALL USERS
export async function getUser(req, res) {
  try {
    const users = await getAllUsers();

    const safeUsers = users.map((user) => sanitizeUser(user));

    res.json({ users: safeUsers });
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Error fetching users" });
  }
}

// GET PROFILE
export async function getProfile(req, res, next) {
  try {
    const user = await findUserById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

// GET USER STATS
export async function getUserStats(req, res) {
  try {
    const userId = req.user.id;

    // Total income
    const incomeResult = await pool.query(
      "SELECT COALESCE(SUM(amount), 0) AS income FROM transactions WHERE user_id = $1 AND type = 'income'",
      [userId],
    );

    // Total expense
    const expenseResult = await pool.query(
      "SELECT COALESCE(SUM(amount), 0) AS expense FROM transactions WHERE user_id = $1 AND type = 'expense'",
      [userId],
    );

    const income = Number(incomeResult.rows[0].income);
    const expense = Number(expenseResult.rows[0].expense);

    res.json({
      income,
      expense,
      balance: income - expense,
    });
  } catch (error) {
    console.error("Error fetching user stats:", error);
    res.status(500).json({ message: "Server error" });
  }
}

// UPDATE PROFILE BY ID
export async function updateProfile(req, res) {
  try {
    const incomingData = req.body;

    // Ambil data user lama
    const oldUser = await findUserById(req.user.id);

    if (!oldUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Gabungkan data lama + data baru (partial update)
    const updatedData = {
      username: incomingData.username ?? oldUser.username,
      phone_number: incomingData.phone_number ?? oldUser.phone_number,
      email: incomingData.email ?? oldUser.email,
      domisili: incomingData.domisili ?? oldUser.domisili,
      status_mahasiswa:
        incomingData.status_mahasiswa ?? oldUser.status_mahasiswa,
      jenis_kelamin: incomingData.jenis_kelamin ?? oldUser.jenis_kelamin,
    };

    const updatedUser = await updateUserById(req.user.id, updatedData);

    res.json({
      message: "Profile updated successfully",
      user: sanitizeUser(updatedUser),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error while updating profile",
    });
  }
}

// UPDATE PASSWORD BY ID
export async function updatePassword(req, res) {
  try {
    const { old_password, new_password } = req.body;

    if (!old_password || !new_password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Ambil user saat ini
    const user = await findUserById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Cocokkan old password
    const isMatch = await bcrypt.compare(old_password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Old password is incorrect",
      });
    }

    // Encrypt password baru
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(new_password, salt);

    // Update password
    await updatePasswordById(req.user.id, hashedPassword);

    res.json({
      message: "Password updated successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error while updating password",
    });
  }
}

// UPDATE PROFILE PICTURE
export async function updateProfilePicture(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    // Helper untuk menyimpan file foto profil secara lokal
    const saveLocally = async () => {
      const ext = path.extname(req.file.originalname) || ".jpg";
      const fileName = `profile-${req.user.id}-${Date.now()}${ext}`;
      const uploadDir = path.resolve("uploads", "profile_images");

      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const filePath = path.join(uploadDir, fileName);
      fs.writeFileSync(filePath, req.file.buffer);

      const host = req.get("host") || "localhost:5000";
      const protocol = req.protocol || "http";
      const localUrl = `${protocol}://${host}/uploads/profile_images/${fileName}`;

      const updatedUser = await updateProfilePictureById(req.user.id, localUrl);

      return res.json({
        message: "Profile image updated successfully",
        imageUrl: localUrl,
        user: sanitizeUser(updatedUser),
      });
    };

    const isCloudinaryConfigured =
      process.env.CLOUDINARY_NAME &&
      process.env.CLOUDINARY_NAME !== "your_cloud_name" &&
      process.env.CLOUDINARY_KEY &&
      process.env.CLOUDINARY_KEY !== "your_api_key" &&
      process.env.CLOUDINARY_SECRET &&
      process.env.CLOUDINARY_SECRET !== "your_api_secret";

    if (isCloudinaryConfigured) {
      // Upload ke Cloudinary menggunakan upload_stream
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "profile_images",
        },
        async (error, result) => {
          if (error) {
            console.warn(
              "Cloudinary upload failed, falling back to local storage:",
              error.message,
            );
            try {
              return await saveLocally();
            } catch (fallbackErr) {
              console.error("Local storage fallback error:", fallbackErr);
              return res.status(500).json({
                message: "Cloudinary upload failed and local fallback failed",
              });
            }
          }

          try {
            // Simpan URL foto ke database
            const updatedUser = await updateProfilePictureById(
              req.user.id,
              result.secure_url,
            );

            res.json({
              message: "Profile image updated successfully",
              imageUrl: result.secure_url,
              user: sanitizeUser(updatedUser),
            });
          } catch (err) {
            console.error(err);

            return res.status(500).json({
              message: "Failed to update profile image in database",
            });
          }
        },
      );

      // Convert buffer ke stream
      uploadStream.end(req.file.buffer);
    } else {
      // Cloudinary belum dikonfigurasi, simpan langsung ke local storage
      return await saveLocally();
    }
  } catch (error) {
    console.error("Upload error:", error);

    res.status(500).json({
      message: "Upload failed: " + error.message,
    });
  }
}

// DELETE PROFILE
export async function deleteProfile(req, res) {
  try {
    const deletedUser = await deleteUserById(req.user.id);

    if (!deletedUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      message: "Account deleted successfully",
      deleted_user: sanitizeUser(deletedUser),
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Server error while deleting account",
    });
  }
}
