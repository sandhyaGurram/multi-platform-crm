
import axios from "axios";
import "dotenv/config";
import PlatformConnection from "../models/PlatformConnection.js";

const BASE_URL =
    process.env.MYNTRA_BASE_URL || "https://api-integration.myntra.com";

export const testMyntraReportConfigurations = async () => {
    const connection = await PlatformConnection.findOne({
        platform: "MYNTRA",
        isActive: true,
    });

    if (!connection?.accessToken) {
        throw new Error("Myntra access token not found in MongoDB");
    }

    const basicAuth = Buffer.from(
        `${process.env.MYNTRA_MERCHANT_ID}:${process.env.MYNTRA_SECRET_KEY}`
    ).toString("base64");

    const configurations = [
        {
            partnerType: "PPMP",
            reportName: "Seller_Orders_Report",
        },
        {
            partnerType: "SJIT",
            reportName: "SJIT_Orders_Report",
        },
    ];

    const results = [];

    const toDate = new Date();
    const fromDate = new Date();
    fromDate.setDate(toDate.getDate() - 1);

    const formatDate = (date) => date.toISOString().slice(0, 10);

    for (const config of configurations) {
        console.log(
            `Testing ${config.partnerType} - ${config.reportName}`
        );

        try {
            const response = await axios.post(
                `${BASE_URL}/partner/v4/portal/report/${config.reportName}`,
                {
                    fromDate: formatDate(fromDate),
                    toDate: formatDate(toDate),
                    partnerType: config.partnerType,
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

            results.push({
                partnerType: config.partnerType,
                reportName: config.reportName,
                success: true,
                status: response.status,
                response: response.data,
            });

        } catch (error) {
            results.push({
                partnerType: config.partnerType,
                reportName: config.reportName,
                success: false,
                status: error.response?.status || null,
                response: error.response?.data || error.message,
            });
        }
    }

    return results;
};
