import {
  getSavingsGroupsByUserId,
  getUserSavingsGroupById as findUserSavingsGroupById,
} from "../models/userSavingsGroupModel.js";

import { createSavingsGroup } from "../models/savingsGroupModel.js";

import { addSavingsMember } from "../models/savingsMemberModel.js";

// ========================================
// GET grup Tabungan Bersama milik user
// ========================================

export async function getUserSavingsGroups(req, res, next) {
  try {
    const userId = req.user.id;

    const groups = await getSavingsGroupsByUserId(userId);

    res.json({
      groups,
    });
  } catch (err) {
    console.error("Error fetching user savings groups:", err);

    next(err);
  }
}

// ========================================
// GET detail grup Tabungan Bersama milik user
// ========================================

export async function getUserSavingsGroupById(req, res, next) {
  try {
    const { groupId } = req.params;
    const userId = req.user.id;

    const group = await findUserSavingsGroupById(groupId, userId);

    if (!group) {
      return res.status(404).json({
        message: "Savings group not found",
      });
    }

    res.json({
      group,
    });
  } catch (err) {
    console.error("Error fetching user savings group:", err);

    next(err);
  }
}

// ========================================
// CREATE Tabungan Bersama
// ========================================

export async function createUserSavingsGroup(req, res, next) {
  try {
    const userId = req.user.id;

    const {
      name,
      nama,
      description,
      target_amount,
      target_total,
      kategori,
      tanggal_tercapai,
      frekuensi,
    } = req.body;

    // ========================================
    // Gunakan nama yang dikirim FE
    // Bisa menerima "name" atau "nama"
    // ========================================

    const groupName = name || nama;

    if (!groupName) {
      return res.status(400).json({
        message: "Name is required",
      });
    }

    // ========================================
    // Bisa menerima target_amount atau target_total
    // ========================================

    const rawTargetAmount =
      target_amount !== undefined ? target_amount : target_total;

    if (rawTargetAmount === undefined) {
      return res.status(400).json({
        message: "target_amount is required",
      });
    }

    const targetAmount = Number(rawTargetAmount);

    if (Number.isNaN(targetAmount)) {
      return res.status(400).json({
        message: "target_amount must be a number",
      });
    }

    if (targetAmount < 0) {
      return res.status(400).json({
        message: "target_amount cannot be negative",
      });
    }

    // ========================================
    // Validasi tanggal
    // ========================================

    if (
      tanggal_tercapai !== undefined &&
      tanggal_tercapai !== null &&
      tanggal_tercapai !== ""
    ) {
      const datePattern = /^\d{4}-\d{2}-\d{2}$/;

      if (!datePattern.test(tanggal_tercapai)) {
        return res.status(400).json({
          message: "tanggal_tercapai must use YYYY-MM-DD format",
        });
      }
    }

    // ========================================
    // CREATE grup
    // ========================================

    const group = await createSavingsGroup({
      name: groupName,
      description: description || null,
      target_amount: targetAmount,
      created_by: userId,
      kategori: kategori || null,
      tanggal_tercapai: tanggal_tercapai || null,
      frekuensi: frekuensi || null,
    });

    // ========================================
    // Pembuat otomatis menjadi OWNER
    // ========================================

    const ownerMember = await addSavingsMember({
      group_id: group.id,
      user_id: userId,
      role: "owner",
    });

    // ========================================
    // Response
    // ========================================

    res.status(201).json({
      message: "Savings group created successfully",
      group,
      member: ownerMember,
    });
  } catch (err) {
    console.error("Error creating user savings group:", err);

    next(err);
  }
}
