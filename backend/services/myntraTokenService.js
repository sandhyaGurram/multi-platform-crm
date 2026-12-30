import "dotenv/config";
import axios from "axios";
import PlatformConnection from "../models/PlatformConnection.js";

const BASE_URL = process.env.MYNTRA_BASE_URL;
const MERCHANT_ID = process.env.MYNTRA_MERCHANT_ID;
const PARTNER_STORE =
    process.env.MYNTRA_PARTNER_STORE || "MYNTRA";

export const refreshMyntraAccessToken = async () => {
    if (!BASE_URL || !MERCHANT_ID) {
        throw new Error("Myntra configuration is missing");
    }

    // Get the latest saved refresh token.
    const connection = await PlatformConnection.findOne({
        platform: "MYNTRA",
    });

    const refreshToken =
        connection?.refreshToken ||
        process.env.MYNTRA_REFRESH_TOKEN;

    if (!refreshToken) {
        throw new Error("Myntra refresh token is missing");
    }

    try {
        const response = await axios.post(
            `${BASE_URL}/authorization/refresh_token`,
            {
                merchant_id: MERCHANT_ID,
            },
            {
                headers: {
                    refresh_token: refreshToken,
                    "Content-Type": "application/json",
                    "x-partner-store": PARTNER_STORE,
                },
                timeout: 30000,
            }
        );

        const accessToken =
            response.headers["access_token"];

        const newRefreshToken =
            response.headers["refresh_token"] || refreshToken;

        if (!accessToken) {
            throw new Error(
                "Access token missing in Myntra response headers"
            );
        }

        // Save the latest tokens in MongoDB.
        await PlatformConnection.findOneAndUpdate(
            { platform: "MYNTRA" },
            {
                $set: {
                    platform: "MYNTRA",
                    accessToken,
                    refreshToken: newRefreshToken,
                    accessTokenUpdatedAt: new Date(),
                    lastAuthenticatedAt: new Date(),
                    isActive: true,
                },
            },
            {
                upsert: true,
                returnDocument: "after",
                runValidators: true,
                setDefaultsOnInsert: true,
            }
        );

        console.log("Myntra token refreshed and saved successfully");

        return {
            accessToken,
            refreshToken: newRefreshToken,
        };

    } catch (error) {
        console.error("Myntra token refresh failed:", {
            status: error.response?.status,
            message: error.message,
            response: error.response?.data,
        });

        throw error;
    }
};


















// import axios from "axios";

// const BASE_URL = process.env.MYNTRA_BASE_URL;
// const MERCHANT_ID = process.env.MYNTRA_MERCHANT_ID;

// export const refreshMyntraAccessToken = async () => {
//     const refreshToken = process.env.MYNTRA_REFRESH_TOKEN;

//     if (!BASE_URL || !refreshToken || !MERCHANT_ID) {
//         throw new Error("Myntra configuration is missing");
//     }

//     try {
//         const response = await axios.post(
//             `${BASE_URL}/authorization/refresh_token`,
//             {
//                 merchant_id: MERCHANT_ID,
//             },
//             {
//                 headers: {
//                     refresh_token: refreshToken,
//                     "Content-Type": "application/json",
//                     "x-partner-store": "MYNTRA",
//                 },
//                 timeout: 30000,
//             }
//         );

//         const accessToken = response.headers.access_token;
//         const newRefreshToken =
//             response.headers.refresh_token || refreshToken;

//         if (!accessToken) {
//             throw new Error(
//                 "Access token missing in Myntra response headers"
//             );
//         }

//         console.log("Myntra access token refreshed successfully");

//         return {
//             accessToken,
//             refreshToken: newRefreshToken,
//         };

//     } catch (error) {
//         console.error(
//             "Myntra token refresh failed:",
//             error.response?.data || error.message
//         );

//         throw error;
//     }
// };
