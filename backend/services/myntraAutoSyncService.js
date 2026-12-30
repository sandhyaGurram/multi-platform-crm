
import axios from "axios";
import "dotenv/config";

import PlatformConnection from "../models/PlatformConnection.js";
import { importMyntraOrders } from "./myntraService.js";

const BASE_URL =
    process.env.MYNTRA_BASE_URL || "https://api-integration.myntra.com";

const REPORT_NAME = "SJIT_Orders_Report";
const PARTNER_TYPE = "SJIT";
const PARTNER_STORE = "omni";

const delay = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

const formatDate = (date) => date.toISOString().slice(0, 10);

export const syncMyntraOrders = async ({
    fromDate,
    toDate,
} = {}) => {
    console.log("Starting Myntra automatic order sync...");

    const connection = await PlatformConnection.findOne({
        platform: "MYNTRA",
        isActive: true,
    });

    if (!connection?.accessToken) {
        throw new Error("Myntra access token not found in MongoDB");
    }

    const merchantId = process.env.MYNTRA_MERCHANT_ID;
    const secretKey = process.env.MYNTRA_SECRET_KEY;

    if (!merchantId || !secretKey) {
        throw new Error("Myntra authentication credentials are missing");
    }

    // Default to yesterday's date when dates are not supplied.
    const endDate = toDate ? new Date(toDate) : new Date();
    const startDate = fromDate
        ? new Date(fromDate)
        : new Date(endDate.getTime() - 24 * 60 * 60 * 1000);

    if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime()) ||
        startDate > endDate
    ) {
        throw new Error("Invalid Myntra report date range");
    }

    const days = Math.ceil(
        (endDate - startDate) / (24 * 60 * 60 * 1000)
    );

    if (days > 30) {
        throw new Error("Myntra report date range cannot exceed 30 days");
    }

    const basicAuth = Buffer.from(
        `${merchantId}:${secretKey}`
    ).toString("base64");

    // 1. Schedule report
    console.log("Scheduling SJIT orders report...");

    const scheduleResponse = await axios.post(
        `${BASE_URL}/partner/v4/portal/report/${REPORT_NAME}`,
        {
            fromDate: formatDate(startDate),
            toDate: formatDate(endDate),
            partnerType: PARTNER_TYPE,
        },
        {
            headers: {
                Accept: "application/json",
                Authorization: `Basic ${basicAuth}`,
                "Content-Type": "application/json",
                access_token: connection.accessToken,
            },
            timeout: 30000,
        }
    );

    const jobId = scheduleResponse.data?.jobId;

    if (!jobId) {
        throw new Error(
            `Myntra did not return a report job ID: ${scheduleResponse.data?.statusMessage || "Unknown response"
            }`
        );
    }

    console.log("Myntra report scheduled. Job ID:", jobId);

    // 2. Poll until the report is ready
    let successFile = null;
    let completed = false;

    for (let attempt = 1; attempt <= 20; attempt++) {
        console.log(`Checking report status: ${attempt}/20`);

        const fetchResponse = await axios.get(
            `${BASE_URL}/partner/v4/portal/report/download/${jobId}`,
            {
                headers: {
                    "Content-Type": "application/json",
                    access_token: connection.accessToken,
                    "x-partner-store": PARTNER_STORE,
                },
                timeout: 30000,
            }
        );

        const report = fetchResponse.data;

        if (report.successFile) {
            successFile = report.successFile;
            completed = true;
            break;
        }

        if (report.status === "FAILED") {
            throw new Error(
                `Myntra report failed: ${report.statusMessage || "Unknown error"}`
            );
        }

        if (attempt < 20) {
            await delay(15000);
        }
    }

    if (!completed || !successFile) {
        throw new Error(
            `Myntra report is not ready yet. Job ID: ${jobId}`
        );
    }

    // 3. Download CSV
    console.log("Report completed. Downloading CSV...");

    const csvResponse = await axios.get(successFile, {
        responseType: "arraybuffer",
        timeout: 60000,
    });

    const fileBuffer = Buffer.from(csvResponse.data);

    if (!fileBuffer.length) {
        throw new Error("Downloaded Myntra CSV is empty");
    }

    console.log("CSV downloaded. Importing orders...");

    // 4. Import through your existing importer
    const importResult = await importMyntraOrders(fileBuffer);

    console.log("Myntra automatic sync completed:", importResult);

    return {
        jobId,
        reportName: REPORT_NAME,
        ...importResult,
    };
};
