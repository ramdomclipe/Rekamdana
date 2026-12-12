import express from "express";

import { getUser } from "../controllers/userController.js";
import { listAllTransactions } from "../controllers/transactionController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// GET all users
router.get("/users", getUser);

// GET all transactions - harus login
router.get("/transactions", verifyToken, listAllTransactions);

export default router;
