import { getUserSavingsGroupTransactions } from "../models/userSavingsTransactionModel.js";

import { createSavingsTransaction } from "../models/savingsTransactionModel.js";

import { findSavingsGroupById } from "../models/savingsGroupModel.js";

import { findMemberByGroupAndUser } from "../models/savingsMemberModel.js";

// ========================================
// GET transaksi Tabungan Bersama untuk User
// ========================================

export async function getUserSavingsGroupTransactionsController(
  req,
  res,
  next,
) {
  try {
    const { groupId } = req.params;
    const userId = req.user.id;

    const transactions = await getUserSavingsGroupTransactions(groupId, userId);

    // User bukan anggota aktif grup
    if (transactions === null) {
      return res.status(404).json({
        message: "Savings group not found or user is not an active member",
      });
    }

    res.json({
      transactions,
    });
  } catch (err) {
    console.error("Error fetching user savings transactions:", err);

    next(err);
  }
}

// ========================================
// AJUKAN transaksi Tabungan Bersama
// ========================================

export async function addUserSavingsTransaction(req, res, next) {
  try {
    const { groupId } = req.params;

    // User diambil dari token JWT
    const userId = req.user.id;

    const { type, amount, note, transaction_date } = req.body;

    // =========================
    // VALIDASI TYPE
    // =========================

    if (!type) {
      return res.status(400).json({
        message: "type is required",
      });
    }

    if (!["deposit", "withdrawal"].includes(type)) {
      return res.status(400).json({
        message: "Type must be deposit or withdrawal",
      });
    }

    // =========================
    // VALIDASI AMOUNT
    // =========================

    if (amount === undefined) {
      return res.status(400).json({
        message: "amount is required",
      });
    }

    const transactionAmount = Number(amount);

    if (Number.isNaN(transactionAmount)) {
      return res.status(400).json({
        message: "amount must be a number",
      });
    }

    if (transactionAmount <= 0) {
      return res.status(400).json({
        message: "amount must be greater than 0",
      });
    }

    // =========================
    // CEK GRUP
    // =========================

    const group = await findSavingsGroupById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Savings group not found",
      });
    }

    // =========================
    // CEK KEANGGOTAAN USER
    // =========================

    const member = await findMemberByGroupAndUser(groupId, userId);

    if (!member) {
      return res.status(403).json({
        message: "You are not a member of this savings group",
      });
    }

    if (member.status !== "active") {
      return res.status(403).json({
        message: "You are not an active member of this savings group",
      });
    }

    // =========================
    // SIMPAN PENGAJUAN
    // =========================

    const transaction = await createSavingsTransaction({
      group_id: groupId,
      user_id: userId,
      type,
      amount: transactionAmount,
      note,
      transaction_date,
    });

    res.status(201).json({
      message: "Savings transaction submitted successfully",
      transaction,
    });
  } catch (err) {
    console.error("Error submitting user savings transaction:", err);

    next(err);
  }
}
