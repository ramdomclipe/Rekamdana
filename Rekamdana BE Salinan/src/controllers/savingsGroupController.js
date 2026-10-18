import {
  getAllSavingsGroups,
  findSavingsGroupById,
  createSavingsGroup,
  updateSavingsGroupById,
  deleteSavingsGroupById,
} from "../models/savingsGroupModel.js";

// ========================================
// GET semua grup tabungan
// ========================================

export async function getSavingsGroups(req, res, next) {
  try {
    const groups = await getAllSavingsGroups();

    res.json({
      groups,
    });
  } catch (err) {
    console.error("Error fetching savings groups:", err);
    next(err);
  }
}

// ========================================
// GET satu grup berdasarkan ID
// ========================================

export async function getSavingsGroupById(req, res, next) {
  try {
    const { id } = req.params;

    const group = await findSavingsGroupById(id);

    if (!group) {
      return res.status(404).json({
        message: "Savings group not found",
      });
    }

    res.json({
      group,
    });
  } catch (err) {
    console.error("Error fetching savings group:", err);
    next(err);
  }
}

// ========================================
// CREATE grup tabungan
// ========================================

export async function addSavingsGroup(req, res, next) {
  try {
    const {
      name,
      description,
      target_amount,
      kategori,
      tanggal_tercapai,
      frekuensi,
      created_by,
      owner_id,
      user_id,
      status,
    } = req.body;

    // Validasi wajib
    if (!name || target_amount === undefined) {
      return res.status(400).json({
        message: "Name and target_amount are required",
      });
    }

    // Pastikan target berupa angka
    const targetAmount = Number(target_amount);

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

    // Validasi tanggal jika dikirim
    let formattedDate = null;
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
      formattedDate = tanggal_tercapai;
    }

    // Tentukan creator / owner id (opsional ditentukan admin, default akun admin)
    const creatorId = created_by || owner_id || user_id || req.user.id;

    // Normalisasi status
    let normalizedStatus = "active";
    if (status) {
      const s = String(status).toLowerCase();
      if (s === "selesai" || s === "completed") normalizedStatus = "completed";
      else if (s === "batal" || s === "cancelled") normalizedStatus = "cancelled";
      else normalizedStatus = "active";
    }

    const group = await createSavingsGroup({
      name,
      description: description || null,
      target_amount: targetAmount,
      created_by: creatorId,
      kategori: kategori || null,
      tanggal_tercapai: formattedDate,
      frekuensi: frekuensi || "Mingguan",
      status: normalizedStatus,
    });

    res.status(201).json({
      message: "Savings group created successfully",
      group,
    });
  } catch (err) {
    console.error("Error creating savings group:", err);
    next(err);
  }
}

// ========================================
// UPDATE grup tabungan
// ========================================

export async function updateSavingsGroup(req, res, next) {
  try {
    const { id } = req.params;

    // Cek apakah grup ada
    const existingGroup = await findSavingsGroupById(id);

    if (!existingGroup) {
      return res.status(404).json({
        message: "Savings group not found",
      });
    }

    // Hanya field berikut yang boleh diubah
    const allowedFields = [
      "name",
      "description",
      "target_amount",
      "status",
      "kategori",
      "tanggal_tercapai",
      "frekuensi",
    ];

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

    // Validasi target_amount kalau dikirim
    if (updateData.target_amount !== undefined) {
      const targetAmount = Number(updateData.target_amount);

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

      updateData.target_amount = targetAmount;
    }

    // Validasi tanggal kalau dikirim
    if (
      updateData.tanggal_tercapai !== undefined &&
      updateData.tanggal_tercapai !== null &&
      updateData.tanggal_tercapai !== ""
    ) {
      const datePattern = /^\d{4}-\d{2}-\d{2}$/;

      if (!datePattern.test(updateData.tanggal_tercapai)) {
        return res.status(400).json({
          message: "tanggal_tercapai must use YYYY-MM-DD format",
        });
      }
    }

    const updatedGroup = await updateSavingsGroupById(id, updateData);

    res.json({
      message: "Savings group updated successfully",
      group: updatedGroup,
    });
  } catch (err) {
    console.error("Error updating savings group:", err);
    next(err);
  }
}

// ========================================
// DELETE grup tabungan
// ========================================

export async function deleteSavingsGroup(req, res, next) {
  try {
    const { id } = req.params;

    const deletedGroup = await deleteSavingsGroupById(id);

    if (!deletedGroup) {
      return res.status(404).json({
        message: "Savings group not found",
      });
    }

    res.json({
      message: "Savings group deleted successfully",
      group: deletedGroup,
    });
  } catch (err) {
    console.error("Error deleting savings group:", err);
    next(err);
  }
}
