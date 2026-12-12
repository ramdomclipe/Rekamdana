import express from "express";
import { getCategories } from "../controllers/categoryController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// GET all categories
router.get("/", verifyToken, getCategories);

export default router;
