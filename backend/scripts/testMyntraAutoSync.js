
import "dotenv/config";
import mongoose from "mongoose";

import {
    syncMyntraOrders,
} from "../services/myntraAutoSyncService.js";

const runTest = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected");

        const result = await syncMyntraOrders({
            fromDate: "2026-12-01",
            toDate: "2026-12-29",
        });

        console.log("\n========== MYNTRA SYNC RESULT ==========");
        console.log(result);

    } catch (error) {
        console.error("\nMyntra sync failed:", {
            message: error.message,
            status: error.response?.status,
            response: error.response?.data,
        });
    } finally {
        await mongoose.disconnect();
    }
};

runTest();
