import express from "express";
import {
  createTabungan,
  updateTabungan,
  getAllTabungan,
  getDetailTabungan,
  addTransaksiTabungan,
  inviteMember,
  updateMemberRole,
  removeMember,
  joinTabungan,
} from "../controllers/TabunganBersamaController.js";

const router = express.Router();

router.get("/", getAllTabungan);
router.post("/", createTabungan);
router.get("/:id", getDetailTabungan);
router.put("/:id", updateTabungan);
router.post("/:id/transaksi", addTransaksiTabungan);
router.post("/:id/invite", inviteMember);
router.post("/:id/join", joinTabungan);

// --- Rute Baru untuk Kelola Anggota ---
router.put("/:id/member/:email", updateMemberRole);
router.delete("/:id/member/:email", removeMember);

export default router;
