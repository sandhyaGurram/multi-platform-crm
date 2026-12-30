
import "dotenv/config";
import mongoose from "mongoose";
import axios from "axios";

import PlatformConnection from "../models/PlatformConnection.js";
import { importMyntraOrders } from "../services/myntraService.js";

const BASE_URL =
    process.env.MYNTRA_BASE_URL || "https://api-integration.myntra.com";

const JOB_ID = "8356143";

const runImport = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected");

        const connection = await PlatformConnection.findOne({
            platform: "MYNTRA",
            isActive: true,
        });

        if (!connection?.accessToken) {
            throw new Error("Myntra access token not found in MongoDB");
        }

        // Step 1: Get the completed report download URL
        console.log("Getting Myntra report download URL...");

        const reportResponse = await axios.get(
            `${BASE_URL}/partner/v4/portal/report/download/${JOB_ID}`,
            {
                headers: {
                    "Content-Type": "application/json",
                    access_token: connection.accessToken,
                    "x-partner-store": "omni",
                },
                timeout: 30000,
            }
        );

        const successFile = reportResponse.data?.successFile;

        if (!successFile) {
            throw new Error(
                `CSV is not available. Report status: ${reportResponse.data?.status || "Unknown"
                }`
            );
        }

        // Step 2: Download CSV
        console.log("Downloading Myntra CSV...");

        const csvResponse = await axios.get(successFile, {
            responseType: "arraybuffer",
            timeout: 60000,
        });

        const fileBuffer = Buffer.from(csvResponse.data);

        if (!fileBuffer.length) {
            throw new Error("Downloaded CSV is empty");
        }

        console.log("CSV downloaded successfully.");
        console.log("File size:", fileBuffer.length, "bytes");
        const csvText = fileBuffer.toString("utf8");
        const lines = csvText.split(/\r?\n/);

        console.log("\n========== CSV INSPECTION ==========");
        console.log("First line (CSV headers):");
        console.log(lines[0]);

        console.log("Total lines:", lines.length);
        console.log("Content type:", csvResponse.headers["content-type"]);
        console.log("First 200 characters:", csvText.slice(0, 200));

        // Step 3: Import CSV into MongoDB
        console.log("Importing Myntra orders into MongoDB...");

        const result = await importMyntraOrders(fileBuffer);

        console.log("\n========== MYNTRA IMPORT RESULT ==========");
        console.log(result);

    } catch (error) {
        console.error("Myntra CSV import failed:", {
            message: error.message,
            status: error.response?.status,
            response: error.response?.data,
        });
    } finally {
        await mongoose.disconnect();
    }
};

runImport();
