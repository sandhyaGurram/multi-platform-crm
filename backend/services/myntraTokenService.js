
import axios from "axios";

const BASE_URL = process.env.MYNTRA_BASE_URL;
const MERCHANT_ID = process.env.MYNTRA_MERCHANT_ID;

export const refreshMyntraAccessToken = async () => {
    const refreshToken = process.env.MYNTRA_REFRESH_TOKEN;

    if (!BASE_URL || !refreshToken || !MERCHANT_ID) {
        throw new Error("Myntra configuration is missing");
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
                    "x-partner-store": "MYNTRA",
                },
                timeout: 30000,
            }
        );

        const accessToken = response.headers.access_token;
        const newRefreshToken =
            response.headers.refresh_token || refreshToken;

        if (!accessToken) {
            throw new Error(
                "Access token missing in Myntra response headers"
            );
        }

        console.log("Myntra access token refreshed successfully");

        return {
            accessToken,
            refreshToken: newRefreshToken,
        };

    } catch (error) {
        console.error(
            "Myntra token refresh failed:",
            error.response?.data || error.message
        );

        throw error;
    }
};
