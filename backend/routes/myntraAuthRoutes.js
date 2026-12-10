
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
    testMyntraAuthentication,
    checkMyntraConfig,
} from "../controllers/myntraAuthController.js";

const router = express.Router();

// Check environment configuration
router.get(
    "/check-config",
    authMiddleware,
    checkMyntraConfig
);

// Test Myntra authentication
router.post(
    "/test-auth",
    authMiddleware,
    testMyntraAuthentication
);

export default router;






// import express from "express";
// import authMiddleware from "../middleware/authMiddleware.js";

// import {
//     testMyntraAuthentication,
//     checkMyntraConfig,
// } from "../controllers/myntraAuthController.js";

// const router = express.Router();

// router.post(
//     "/test-auth",
//     authMiddleware,
//     testMyntraAuthentication
// );

// router.get("/check-config", authMiddleware, checkMyntraConfig);

// export default router;
