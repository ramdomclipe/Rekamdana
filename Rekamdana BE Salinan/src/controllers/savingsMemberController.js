import {
  getMembersByGroupId,
  findSavingsMemberById,
  findMemberByGroupAndUser,
  addSavingsMember,
  updateSavingsMemberById,
  deleteSavingsMemberById,
} from "../models/savingsMemberModel.js";

import { findSavingsGroupById } from "../models/savingsGroupModel.js";
import { findUserById } from "../models/userModel.js";

// ========================================
// GET semua anggota dalam satu grup
// ========================================

export async function getSavingsGroupMembers(req, res, next) {
  try {
    const { groupId } = req.params;

    // Pastikan grup ada
    const group = await findSavingsGroupById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Savings group not found",
      });
    }

    const members = await getMembersByGroupId(groupId);

    res.json({
      group: {
        id: group.id,
        name: group.name,
      },
      members,
    });
  } catch (err) {
    console.error("Error fetching savings group members:", err);
    next(err);
  }
}

// ========================================
// GET detail satu anggota
// ========================================

export async function getSavingsMemberById(req, res, next) {
  try {
    const { id } = req.params;

    const member = await findSavingsMemberById(id);

    if (!member) {
      return res.status(404).json({
        message: "Savings member not found",
      });
    }

    res.json({
      member,
    });
  } catch (err) {
    console.error("Error fetching savings member:", err);
    next(err);
  }
}

// ========================================
// TAMBAH anggota ke grup
// ========================================

export async function addMemberToSavingsGroup(req, res, next) {
  try {
    const { groupId } = req.params;
    const { user_id, role } = req.body;

    // Validasi user_id
    if (user_id === undefined) {
      return res.status(400).json({
        message: "user_id is required",
      });
    }

    // Pastikan grup ada
    const group = await findSavingsGroupById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Savings group not found",
      });
    }

    // Pastikan user ada
    const user = await findUserById(user_id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Cegah user yang sama masuk dua kali
    const existingMember = await findMemberByGroupAndUser(groupId, user_id);

    if (existingMember) {
      return res.status(400).json({
        message: "User is already a member of this group",
      });
    }

    // Role hanya owner/member
    const memberRole = role || "member";

    if (!["owner", "member"].includes(memberRole)) {
      return res.status(400).json({
        message: "Role must be owner or member",
      });
    }

    const member = await addSavingsMember({
      group_id: groupId,
      user_id,
      role: memberRole,
    });

    res.status(201).json({
      message: "Member added successfully",
      member,
    });
  } catch (err) {
    console.error("Error adding savings member:", err);
    next(err);
  }
}

// ========================================
// UPDATE anggota
// ========================================

export async function updateSavingsMember(req, res, next) {
  try {
    const { id } = req.params;

    const existingMember = await findSavingsMemberById(id);

    if (!existingMember) {
      return res.status(404).json({
        message: "Savings member not found",
      });
    }

    const allowedFields = ["role", "status"];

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

    // Validasi role
    if (updateData.role !== undefined) {
      if (!["owner", "member"].includes(updateData.role)) {
        return res.status(400).json({
          message: "Role must be owner or member",
        });
      }
    }

    // Validasi status
    if (updateData.status !== undefined) {
      if (!["active", "left"].includes(updateData.status)) {
        return res.status(400).json({
          message: "Status must be active or left",
        });
      }
    }

    const updatedMember = await updateSavingsMemberById(id, updateData);

    res.json({
      message: "Savings member updated successfully",
      member: updatedMember,
    });
  } catch (err) {
    console.error("Error updating savings member:", err);
    next(err);
  }
}

// ========================================
// DELETE anggota
// ========================================

export async function deleteSavingsMember(req, res, next) {
  try {
    const { id } = req.params;

    const deletedMember = await deleteSavingsMemberById(id);

    if (!deletedMember) {
      return res.status(404).json({
        message: "Savings member not found",
      });
    }

    res.json({
      message: "Savings member deleted successfully",
      member: deletedMember,
    });
  } catch (err) {
    console.error("Error deleting savings member:", err);
    next(err);
  }
}
