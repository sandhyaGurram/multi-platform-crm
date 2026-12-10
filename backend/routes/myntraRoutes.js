
import express from "express";
import multer from "multer";

import {
    uploadMyntraReport,
    getMyntraOrders,
} from "../controllers/myntraController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 15 * 1024 * 1024,
    },
    fileFilter: (req, file, cb) => {
        const valid = file.originalname
            .toLowerCase()
            .endsWith(".csv");

        cb(
            valid ? null : new Error("Only CSV files are allowed"),
            valid
        );
    },
});

// Import Myntra CSV
router.post(
    "/import",
    authMiddleware,
    upload.single("file"),
    uploadMyntraReport
);

// Get Myntra orders
router.get(
    "/orders",
    authMiddleware,
    getMyntraOrders
);

export default router;








// import express from "express";
// import multer from "multer";
// import { uploadMyntraReport } from "../controllers/myntraController.js";
// import authMiddleware from "../middleware/authMiddleware.js";
// import {
//     uploadMyntraReport,
//     getMyntraOrders,
// } from "../controllers/myntraController.js";

// const router = express.Router();

// const upload = multer({
//     storage: multer.memoryStorage(),
//     limits: { fileSize: 15 * 1024 * 1024 },
//     fileFilter: (req, file, cb) => {
//         const valid = file.originalname.toLowerCase().endsWith(".csv");

//         cb(valid ? null : new Error("Only CSV files are allowed"), valid);
//     },
// });

// router.post(
//     "/import",
//     authMiddleware,
//     upload.single("file"),
//     uploadMyntraReport
// );

// router.get("/orders", authMiddleware, getMyntraOrders);


// export default router;












// // import express from "express";
// // import { myntraAuth } from "../middleware/myntraAuth.js";

// // const router = express.Router();

// // // Protect Myntra integration endpoints
// // router.use(myntraAuth);

// // router.get("/test", (req, res) => {
// //     res.json({
// //         success: true,
// //         message: "Myntra CRM authentication successful",
// //     });
// // });

// // export default router;