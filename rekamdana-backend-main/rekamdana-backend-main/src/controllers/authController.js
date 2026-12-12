import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { findUserByEmail, createUser } from "../models/userModel.js";

dotenv.config();

// Validasi format email
const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

// Validasi password minimal 6 karakter
const validatePassword = (pw) => pw && pw.length >= 6;

// =========================
// REGISTER
// =========================
export const register = async (req, res) => {
  const { username, phone_number, email, password } = req.body;

  // Cek semua field wajib
  if (!username || !phone_number || !email || !password) {
    return res.status(400).json({
      message: "Please fill all fields",
    });
  }

  // Cek format email
  if (!validateEmail(email)) {
    return res.status(400).json({
      message: "Invalid email format",
    });
  }

  // Cek panjang password
  if (!validatePassword(password)) {
    return res.status(400).json({
      message: "Password must be at least 6 characters",
    });
  }

  try {
    // Cek apakah email sudah digunakan
    const existingUser = await findUserByEmail(email);

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Buat user baru
    // Role tidak diambil dari req.body.
    // Database akan memberikan default role = "user".
    const user = await createUser({
      username,
      phone_number,
      email,
      password: hashedPassword,
    });

    // Response register
    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user.id,
        username: user.username,
        phone_number: user.phone_number,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Register error:", error);

    res.status(500).json({
      message: "Server error during registration",
    });
  }
};

// =========================
// LOGIN
// =========================
export const login = async (req, res) => {
  const { email, password } = req.body;

  // Cek input
  if (!email || !password) {
    return res.status(400).json({
      message: "Please provide email and password",
    });
  }

  try {
    // Cari user berdasarkan email
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // Cek password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // Cek status aktif
    if (user.status_mahasiswa === "Non-Aktif") {
      return res.status(403).json({
        message: "Akun Anda telah dinonaktifkan. Silakan hubungi admin.",
      });
    }

    // Buat JWT
    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      },
    );

    // Response login
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Server error during login",
    });
  }
};
