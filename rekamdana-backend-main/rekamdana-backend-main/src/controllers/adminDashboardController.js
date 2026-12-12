import {
  getAdminUserStats,
  getAdminSavingsGroupStats,
  getAdminSavingsTransactionStats,
} from "../models/adminDashboardModel.js";

// ========================================
// GET statistik Dashboard Admin
// ========================================

export async function getAdminDashboard(req, res, next) {
  try {
    const userStats = await getAdminUserStats();

    const savingsGroupStats = await getAdminSavingsGroupStats();

    const savingsTransactionStats = await getAdminSavingsTransactionStats();

    res.json({
      users: userStats,
      savings_groups: savingsGroupStats,
      savings_transactions: savingsTransactionStats,
    });
  } catch (err) {
    console.error("Error fetching admin dashboard:", err);

    next(err);
  }
}
