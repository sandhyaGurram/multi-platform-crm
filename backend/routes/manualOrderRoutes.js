
import express from "express";

import {
    createManualOrder,
    getManualOrders,
} from "../controllers/manualOrderController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, createManualOrder);

router.get("/", authMiddleware, getManualOrders);

export default router;
