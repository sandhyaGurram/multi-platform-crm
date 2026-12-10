
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
    testMyntraAuthentication,
} from "../controllers/myntraAuthController.js";

const router = express.Router();

router.post(
    "/test-auth",
    authMiddleware,
    testMyntraAuthentication
);

export default router;
