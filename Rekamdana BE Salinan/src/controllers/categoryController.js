import pool from "../config/db.js";

export async function getCategories(req, res, next) {
  try {
    const result = await pool.query("SELECT * FROM categories ORDER BY id ASC");
    res.json({ categories: result.rows });
  } catch (err) {
    next(err);
  }
}
