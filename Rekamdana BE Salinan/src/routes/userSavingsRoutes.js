import express from "express";

import { verifyToken } from "../middleware/auth.js";

import {
  getUserSavingsGroups,
  getUserSavingsGroupById,
  createUserSavingsGroup,
} from "../controllers/userSavingsGroupController.js";

import {
  getUserSavingsGroupMembersController,
  inviteUserToSavingsGroup,
  updateUserSavingsMember,
  removeUserSavingsMember,
} from "../controllers/userSavingsMemberController.js";

import {
  getUserSavingsGroupTransactionsController,
  addUserSavingsTransaction,
} from "../controllers/userSavingsTransactionController.js";

import { getUserSavingsSummary } from "../controllers/savingsSummaryController.js";

const router = express.Router();

// ========================================
// USER - TABUNGAN BERSAMA
// ========================================

// GET semua grup yang diikuti user
router.get("/groups", verifyToken, getUserSavingsGroups);

// GET detail grup yang diikuti user
router.get("/groups/:groupId", verifyToken, getUserSavingsGroupById);

// CREATE grup Tabungan Bersama
router.post("/groups", verifyToken, createUserSavingsGroup);

// ========================================
// ANGGOTA
// ========================================

// GET anggota grup
router.get(
  "/groups/:groupId/members",
  verifyToken,
  getUserSavingsGroupMembersController,
);

// INVITE / tambah user ke grup
router.post("/groups/:groupId/members", verifyToken, inviteUserToSavingsGroup);

// UPDATE role/status anggota
router.put(
  "/groups/:groupId/members/:id",
  verifyToken,
  updateUserSavingsMember,
);

// REMOVE anggota dari grup
router.delete(
  "/groups/:groupId/members/:id",
  verifyToken,
  removeUserSavingsMember,
);

// ========================================
// SUMMARY
// ========================================

// GET ringkasan grup untuk User
router.get("/groups/:groupId/summary", verifyToken, getUserSavingsSummary);

// ========================================
// TRANSAKSI
// ========================================

// GET transaksi grup
router.get(
  "/groups/:groupId/transactions",
  verifyToken,
  getUserSavingsGroupTransactionsController,
);

// POST transaksi grup
router.post(
  "/groups/:groupId/transactions",
  verifyToken,
  addUserSavingsTransaction,
);

export default router;
