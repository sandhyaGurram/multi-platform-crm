
import "dotenv/config";
import mongoose from "mongoose";
import axios from "axios";
import PlatformConnection from "../models/PlatformConnection.js";

const BASE_URL =
    process.env.MYNTRA_BASE_URL || "https://api-integration.myntra.com";

const JOB_ID = "8355742";

const delay = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

const runTest = async () => {
    try {
        console.log("Checking Myntra report job:", JOB_ID);

        await mongoose.connect(process.env.MONGO_URI);

        const connection = await PlatformConnection.findOne({
            platform: "MYNTRA",
            isActive: true,
        });

        if (!connection?.accessToken) {
            throw new Error("Myntra access token not found in MongoDB");
        }

        for (let attempt = 1; attempt <= 20; attempt++) {
            console.log(`Checking attempt ${attempt}/20...`);

            const response = await axios.get(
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

            const data = response.data;

            console.log({
                statusCode: data.statusCode,
                statusMessage: data.statusMessage,
                reportStatus: data.status,
                successFileAvailable: Boolean(data.successFile),
            });

            if (data.successFile) {
                console.log("REPORT COMPLETED!");
                console.log("CSV download URL received.");
                break;
            }

            if (data.status === "FAILED") {
                console.log("Myntra report generation failed.");
                break;
            }

            if (attempt < 20) {
                await delay(15000);
            }
        }

    } catch (error) {
        console.error("Report fetch failed:", {
            status: error.response?.status,
            response: error.response?.data || error.message,
        });
    } finally {
        await mongoose.disconnect();
    }
};

runTest();
