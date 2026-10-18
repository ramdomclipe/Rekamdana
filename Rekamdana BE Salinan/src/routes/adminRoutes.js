import express from "express";

import { verifyToken } from "../middleware/auth.js";

import { requireAdmin } from "../middleware/role.js";

import {
  getAdminUsers,
  getAdminUserById,
  updateAdminUser,
  deleteAdminUser,
  resetAdminUserPassword,
  createAdminUser,
} from "../controllers/adminController.js";

import {
  getSavingsGroups,
  getSavingsGroupById,
  addSavingsGroup,
  updateSavingsGroup,
  deleteSavingsGroup,
} from "../controllers/savingsGroupController.js";

import {
  getSavingsGroupMembers,
  getSavingsMemberById,
  addMemberToSavingsGroup,
  updateSavingsMember,
  deleteSavingsMember,
} from "../controllers/savingsMemberController.js";

import {
  getSavingsGroupTransactions,
  getSavingsTransactionById,
  addSavingsTransaction,
  updateSavingsTransactionApproval,
  deleteSavingsTransaction,
} from "../controllers/savingsTransactionController.js";

import { getAdminDashboard } from "../controllers/adminDashboardController.js";

import { getSavingsSummary } from "../controllers/savingsSummaryController.js";

const router = express.Router();

// =========================
// TEST ENDPOINT UNTUK ADMIN
// =========================

router.get("/test", verifyToken, requireAdmin, (req, res) => {
  res.json({
    message: "Admin API is working",
    user: req.user,
  });
});

// =========================
// DASHBOARD ADMIN
// =========================

// GET statistik Dashboard Admin
router.get("/dashboard", verifyToken, requireAdmin, getAdminDashboard);

// =========================
// KELOLA PENGGUNA
// =========================

// POST (Tambah) Admin Baru
router.post("/admins", verifyToken, requireAdmin, createAdminUser);

// GET semua pengguna
router.get("/users", verifyToken, requireAdmin, getAdminUsers);

// GET detail satu pengguna
router.get("/users/:id", verifyToken, requireAdmin, getAdminUserById);

// UPDATE data pengguna
router.put("/users/:id", verifyToken, requireAdmin, updateAdminUser);

// DELETE pengguna
router.delete("/users/:id", verifyToken, requireAdmin, deleteAdminUser);

// RESET PASSWORD pengguna
router.put(
  "/users/:id/reset-password",
  verifyToken,
  requireAdmin,
  resetAdminUserPassword,
);

// =========================
// GRUP TABUNGAN
// =========================

// GET semua grup tabungan
router.get("/savings/groups", verifyToken, requireAdmin, getSavingsGroups);

// GET detail grup tabungan
router.get(
  "/savings/groups/:id",
  verifyToken,
  requireAdmin,
  getSavingsGroupById,
);

// GET ringkasan grup tabungan
router.get(
  "/savings/groups/:groupId/summary",
  verifyToken,
  requireAdmin,
  getSavingsSummary,
);

// CREATE grup tabungan
router.post("/savings/groups", verifyToken, requireAdmin, addSavingsGroup);

// UPDATE grup tabungan
router.put(
  "/savings/groups/:id",
  verifyToken,
  requireAdmin,
  updateSavingsGroup,
);

// DELETE grup tabungan
router.delete(
  "/savings/groups/:id",
  verifyToken,
  requireAdmin,
  deleteSavingsGroup,
);

// =========================
// ANGGOTA GRUP TABUNGAN
// =========================

// GET semua anggota dalam satu grup
router.get(
  "/savings/groups/:groupId/members",
  verifyToken,
  requireAdmin,
  getSavingsGroupMembers,
);

// GET detail satu anggota
router.get(
  "/savings/members/:id",
  verifyToken,
  requireAdmin,
  getSavingsMemberById,
);

// CREATE / tambah anggota ke grup
router.post(
  "/savings/groups/:groupId/members",
  verifyToken,
  requireAdmin,
  addMemberToSavingsGroup,
);

// UPDATE anggota
router.put(
  "/savings/members/:id",
  verifyToken,
  requireAdmin,
  updateSavingsMember,
);

// DELETE anggota
router.delete(
  "/savings/members/:id",
  verifyToken,
  requireAdmin,
  deleteSavingsMember,
);

// =========================
// TRANSAKSI TABUNGAN
// =========================

// GET semua transaksi dalam satu grup
router.get(
  "/savings/groups/:groupId/transactions",
  verifyToken,
  requireAdmin,
  getSavingsGroupTransactions,
);

// GET detail satu transaksi
router.get(
  "/savings/transactions/:id",
  verifyToken,
  requireAdmin,
  getSavingsTransactionById,
);

// CREATE transaksi tabungan
router.post(
  "/savings/groups/:groupId/transactions",
  verifyToken,
  requireAdmin,
  addSavingsTransaction,
);

// APPROVE / REJECT transaksi
router.patch(
  "/savings/transactions/:id/approval",
  verifyToken,
  requireAdmin,
  updateSavingsTransactionApproval,
);

// DELETE transaksi
router.delete(
  "/savings/transactions/:id",
  verifyToken,
  requireAdmin,
  deleteSavingsTransaction,
);

export default router;
