import { getUserSavingsGroupMembers } from "../models/userSavingsMemberModel.js";

import { findSavingsGroupById } from "../models/savingsGroupModel.js";

import {
  findMemberByGroupAndUser,
  findSavingsMemberById,
  addSavingsMember,
  updateSavingsMemberById,
} from "../models/savingsMemberModel.js";

import { findUserByEmailOrUsername } from "../models/userModel.js";

// ========================================
// GET anggota grup Tabungan Bersama untuk User
// ========================================

export async function getUserSavingsGroupMembersController(req, res, next) {
  try {
    const { groupId } = req.params;
    const userId = req.user.id;

    const members = await getUserSavingsGroupMembers(groupId, userId);

    // User bukan anggota aktif grup
    if (members === null) {
      return res.status(404).json({
        message: "Savings group not found or user is not an active member",
      });
    }

    res.json({
      members,
    });
  } catch (err) {
    console.error("Error fetching user savings group members:", err);

    next(err);
  }
}

// ========================================
// INVITE / TAMBAH user ke grup
// ========================================

export async function inviteUserToSavingsGroup(req, res, next) {
  try {
    const { groupId } = req.params;
    const inviterId = req.user.id;

    const { email, username, identifier } = req.body;

    // ========================================
    // Tentukan identifier yang digunakan
    // Bisa email, username, atau identifier
    // ========================================

    const targetIdentifier = identifier || email || username;

    if (!targetIdentifier) {
      return res.status(400).json({
        message: "email, username, or identifier is required",
      });
    }

    // ========================================
    // Pastikan grup ada
    // ========================================

    const group = await findSavingsGroupById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Savings group not found",
      });
    }

    // ========================================
    // Pastikan pengundang adalah anggota aktif
    // ========================================

    const inviterMember = await findMemberByGroupAndUser(groupId, inviterId);

    if (!inviterMember) {
      return res.status(403).json({
        message: "You are not a member of this savings group",
      });
    }

    if (inviterMember.status !== "active") {
      return res.status(403).json({
        message: "You are not an active member of this savings group",
      });
    }

    // ========================================
    // Cari user berdasarkan email / username
    // ========================================

    const targetUser = await findUserByEmailOrUsername(targetIdentifier);

    if (!targetUser) {
      return res.status(404).json({
        message: "User with that email or username was not found",
      });
    }

    // ========================================
    // Tidak boleh mengundang diri sendiri
    // ========================================

    if (Number(targetUser.id) === Number(inviterId)) {
      return res.status(400).json({
        message: "You cannot invite yourself to the group",
      });
    }

    // ========================================
    // Cek apakah user sudah pernah menjadi anggota
    // ========================================

    const existingMember = await findMemberByGroupAndUser(
      groupId,
      targetUser.id,
    );

    if (existingMember) {
      return res.status(400).json({
        message: "User is already a member of this group",
      });
    }

    // ========================================
    // Tambahkan sebagai member
    // ========================================

    const member = await addSavingsMember({
      group_id: groupId,
      user_id: targetUser.id,
      role: "member",
    });

    // ========================================
    // Jangan kirim password user
    // ========================================

    const { password, ...safeUser } = targetUser;

    res.status(201).json({
      message: "User added to savings group successfully",
      member,
      user: safeUser,
    });
  } catch (err) {
    console.error("Error inviting user to savings group:", err);

    next(err);
  }
}

// ========================================
// UPDATE ROLE / STATUS ANGGOTA
// ========================================

export async function updateUserSavingsMember(req, res, next) {
  try {
    const { id } = req.params;
    const requesterId = req.user.id;

    // ========================================
    // Cari member yang akan diubah
    // ========================================

    const existingMember = await findSavingsMemberById(id);

    if (!existingMember) {
      return res.status(404).json({
        message: "Savings member not found",
      });
    }

    // ========================================
    // Pastikan requester adalah owner grup
    // ========================================

    const requesterMember = await findMemberByGroupAndUser(
      existingMember.group_id,
      requesterId,
    );

    if (!requesterMember) {
      return res.status(403).json({
        message: "You are not a member of this savings group",
      });
    }

    if (
      requesterMember.status !== "active" ||
      requesterMember.role !== "owner"
    ) {
      return res.status(403).json({
        message: "Only the group owner can manage members",
      });
    }

    // ========================================
    // Hanya role dan status yang boleh diubah
    // ========================================

    const { role, status } = req.body;

    const updateData = {};

    if (role !== undefined) {
      if (!["owner", "member"].includes(role)) {
        return res.status(400).json({
          message: "Role must be owner or member",
        });
      }

      updateData.role = role;
    }

    if (status !== undefined) {
      if (!["active", "left"].includes(status)) {
        return res.status(400).json({
          message: "Status must be active or left",
        });
      }

      updateData.status = status;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No valid fields to update",
      });
    }

    // ========================================
    // Owner tidak boleh diubah/ditinggalkan
    // lewat endpoint ini
    // ========================================

    if (Number(existingMember.user_id) === Number(requesterId)) {
      return res.status(400).json({
        message: "The group owner cannot modify their own membership",
      });
    }

    // ========================================
    // Update member
    // ========================================

    const updatedMember = await updateSavingsMemberById(id, updateData);

    res.json({
      message: "Savings member updated successfully",
      member: updatedMember,
    });
  } catch (err) {
    console.error("Error updating user savings member:", err);

    next(err);
  }
}

// ========================================
// REMOVE / KELUARKAN ANGGOTA DARI GRUP
// ========================================

export async function removeUserSavingsMember(req, res, next) {
  try {
    const { id } = req.params;
    const requesterId = req.user.id;

    // ========================================
    // Cari member
    // ========================================

    const existingMember = await findSavingsMemberById(id);

    if (!existingMember) {
      return res.status(404).json({
        message: "Savings member not found",
      });
    }

    // ========================================
    // Pastikan requester adalah owner grup
    // ========================================

    const requesterMember = await findMemberByGroupAndUser(
      existingMember.group_id,
      requesterId,
    );

    if (!requesterMember) {
      return res.status(403).json({
        message: "You are not a member of this savings group",
      });
    }

    if (
      requesterMember.status !== "active" ||
      requesterMember.role !== "owner"
    ) {
      return res.status(403).json({
        message: "Only the group owner can remove members",
      });
    }

    // ========================================
    // Owner tidak boleh menghapus dirinya sendiri
    // ========================================

    if (Number(existingMember.user_id) === Number(requesterId)) {
      return res.status(400).json({
        message: "The group owner cannot remove themselves",
      });
    }

    // ========================================
    // Tandai member sebagai LEFT
    // Bukan DELETE permanen
    // ========================================

    const removedMember = await updateSavingsMemberById(id, {
      status: "left",
    });

    res.json({
      message: "Member removed from savings group successfully",
      member: removedMember,
    });
  } catch (err) {
    console.error("Error removing user savings member:", err);

    next(err);
  }
}
