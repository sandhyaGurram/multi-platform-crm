
import express from "express";

import {
    createManualOrder,
    getManualOrders,
    updateManualOrder,
    deleteManualOrder,
} from "../controllers/manualOrderController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Create manual order
router.post("/", authMiddleware, createManualOrder);

// Get all manual orders or filter by platform
router.get("/", authMiddleware, getManualOrders);

// Update manual order
router.put("/:platform/:id", authMiddleware, updateManualOrder);

// Delete manual order
router.delete("/:platform/:id", authMiddleware, deleteManualOrder);

export default router;
