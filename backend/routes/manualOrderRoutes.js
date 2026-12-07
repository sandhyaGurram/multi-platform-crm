
import express from "express";

import {
    createManualOrder,
    getManualOrders,
    updateManualOrder,
    deleteManualOrder,
    importOfflineOrders,
} from "../controllers/manualOrderController.js";
import multer from "multer";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
});

// Create manual order
router.post("/", authMiddleware, createManualOrder);

// Import Offline orders from Excel
router.post(
    "/import-excel",
    authMiddleware,
    upload.single("file"),
    importOfflineOrders
);


// Get all manual orders or filter by platform
router.get("/", authMiddleware, getManualOrders);

// Update manual order
router.put("/:platform/:id", authMiddleware, updateManualOrder);

// Delete manual order
router.delete("/:platform/:id", authMiddleware, deleteManualOrder);

export default router;
