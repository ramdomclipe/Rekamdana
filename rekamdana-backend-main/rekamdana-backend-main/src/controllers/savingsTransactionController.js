import {
  getTransactionsByGroupId,
  findSavingsTransactionById,
  createSavingsTransaction,
  updateSavingsTransactionStatus,
  deleteSavingsTransactionById,
} from "../models/savingsTransactionModel.js";

import { findSavingsGroupById } from "../models/savingsGroupModel.js";
import { findUserById } from "../models/userModel.js";
import { findMemberByGroupAndUser } from "../models/savingsMemberModel.js";

// ========================================
// GET semua transaksi dalam satu grup
// ========================================

export async function getSavingsGroupTransactions(req, res, next) {
  try {
    const { groupId } = req.params;

    // Pastikan grup ada
    const group = await findSavingsGroupById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Savings group not found",
      });
    }

    const transactions = await getTransactionsByGroupId(groupId);

    res.json({
      group: {
        id: group.id,
        name: group.name,
      },
      transactions,
    });
  } catch (err) {
    console.error("Error fetching savings group transactions:", err);

    next(err);
  }
}

// ========================================
// GET detail satu transaksi
// ========================================

export async function getSavingsTransactionById(req, res, next) {
  try {
    const { id } = req.params;

    const transaction = await findSavingsTransactionById(id);

    if (!transaction) {
      return res.status(404).json({
        message: "Savings transaction not found",
      });
    }

    res.json({
      transaction,
    });
  } catch (err) {
    console.error("Error fetching savings transaction:", err);

    next(err);
  }
}

// ========================================
// CREATE transaksi tabungan
// ========================================

export async function addSavingsTransaction(req, res, next) {
  try {
    const { groupId } = req.params;

    const { user_id, type, amount, note, transaction_date } = req.body;

    // =========================
    // VALIDASI DASAR
    // =========================

    if (user_id === undefined) {
      return res.status(400).json({
        message: "user_id is required",
      });
    }

    if (!type) {
      return res.status(400).json({
        message: "type is required",
      });
    }

    if (amount === undefined) {
      return res.status(400).json({
        message: "amount is required",
      });
    }

    // Type hanya deposit / withdrawal
    if (!["deposit", "withdrawal"].includes(type)) {
      return res.status(400).json({
        message: "Type must be deposit or withdrawal",
      });
    }

    // Amount harus angka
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
    // CEK USER
    // =========================

    const user = await findUserById(user_id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // =========================
    // CEK KEANGGOTAAN
    // =========================

    const member = await findMemberByGroupAndUser(groupId, user_id);

    if (!member) {
      return res.status(400).json({
        message: "User is not a member of this group",
      });
    }

    if (member.status !== "active") {
      return res.status(400).json({
        message: "User is not an active member of this group",
      });
    }

    // =========================
    // CREATE TRANSACTION
    // =========================

    const transaction = await createSavingsTransaction({
      group_id: groupId,
      user_id,
      type,
      amount: transactionAmount,
      note,
      transaction_date,
    });

    res.status(201).json({
      message: "Savings transaction created successfully",
      transaction,
    });
  } catch (err) {
    console.error("Error creating savings transaction:", err);

    next(err);
  }
}

// ========================================
// APPROVE / REJECT TRANSAKSI
// ========================================

export async function updateSavingsTransactionApproval(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // =========================
    // VALIDASI STATUS
    // =========================

    if (!status) {
      return res.status(400).json({
        message: "status is required",
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be approved or rejected",
      });
    }

    // =========================
    // CEK TRANSAKSI
    // =========================

    const existingTransaction = await findSavingsTransactionById(id);

    if (!existingTransaction) {
      return res.status(404).json({
        message: "Savings transaction not found",
      });
    }

    // Hanya transaksi pending yang boleh diproses
    if (existingTransaction.status !== "pending") {
      return res.status(400).json({
        message: "Only pending transactions can be processed",
      });
    }

    // =========================
    // CEK ADMIN
    // =========================

    const admin = await findUserById(req.user.id);

    if (!admin) {
      return res.status(404).json({
        message: "Admin user not found",
      });
    }

    const updatedTransaction = await updateSavingsTransactionStatus(
      id,
      status,
      req.user.id,
    );

    res.json({
      message:
        status === "approved"
          ? "Savings transaction approved successfully"
          : "Savings transaction rejected successfully",
      transaction: updatedTransaction,
    });
  } catch (err) {
    console.error("Error updating savings transaction approval:", err);

    next(err);
  }
}

// ========================================
// DELETE transaksi
// ========================================

export async function deleteSavingsTransaction(req, res, next) {
  try {
    const { id } = req.params;

    const deletedTransaction = await deleteSavingsTransactionById(id);

    if (!deletedTransaction) {
      return res.status(404).json({
        message: "Savings transaction not found",
      });
    }

    res.json({
      message: "Savings transaction deleted successfully",
      transaction: deletedTransaction,
    });
  } catch (err) {
    console.error("Error deleting savings transaction:", err);

    next(err);
  }
}
