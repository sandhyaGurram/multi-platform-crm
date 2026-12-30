
import "dotenv/config";
import mongoose from "mongoose";

import {
    testMyntraReportConfigurations,
} from "../services/myntraReportTestService.js";

const runTest = async () => {
    try {
        console.log("Starting Myntra report configuration tests...");

        await mongoose.connect(process.env.MONGO_URI);

        const results = await testMyntraReportConfigurations();

        console.log("\n========== TEST RESULTS ==========");

        results.forEach((result) => {
            console.log({
                partnerType: result.partnerType,
                partnerStore: result.partnerStore,
                success: result.success,
                status: result.status,
                message: result.message,
                response: result.response,
            });
        });

    } catch (error) {
        console.error("Test failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

runTest();
