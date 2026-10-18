import { getSavingsGroupSummary } from "../models/savingsSummaryModel.js";

import { findMemberByGroupAndUser } from "../models/savingsMemberModel.js";

// ========================================
// GET ringkasan satu grup tabungan
// Digunakan oleh Admin
// ========================================

export async function getSavingsSummary(req, res, next) {
  try {
    const { groupId } = req.params;

    const summary = await getSavingsGroupSummary(groupId);

    if (!summary) {
      return res.status(404).json({
        message: "Savings group not found",
      });
    }

    res.json({
      summary,
    });
  } catch (err) {
    console.error("Error fetching savings group summary:", err);

    next(err);
  }
}

// ========================================
// GET ringkasan grup untuk User
// ========================================

export async function getUserSavingsSummary(req, res, next) {
  try {
    const { groupId } = req.params;
    const userId = req.user.id;

    // ========================================
    // Pastikan user adalah anggota grup
    // ========================================

    const member = await findMemberByGroupAndUser(groupId, userId);

    if (!member) {
      return res.status(404).json({
        message: "Savings group not found or user is not a member",
      });
    }

    if (member.status !== "active") {
      return res.status(403).json({
        message: "You are not an active member of this savings group",
      });
    }

    // ========================================
    // Ambil summary grup
    // ========================================

    const summary = await getSavingsGroupSummary(groupId);

    if (!summary) {
      return res.status(404).json({
        message: "Savings group not found",
      });
    }

    res.json({
      summary,
    });
  } catch (err) {
    console.error("Error fetching user savings group summary:", err);

    next(err);
  }
}
