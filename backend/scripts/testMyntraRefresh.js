
import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import { refreshMyntraAccessToken } from "../services/myntraTokenService.js";

dotenv.config();

const testRefresh = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("Testing Myntra token refresh...");
        console.log("Myntra configuration:", {
            baseUrlConfigured: Boolean(process.env.MYNTRA_BASE_URL),
            merchantIdConfigured: Boolean(process.env.MYNTRA_MERCHANT_ID),
            refreshTokenConfigured: Boolean(process.env.MYNTRA_REFRESH_TOKEN),
        });

        const result = await refreshMyntraAccessToken();

        console.log("Refresh successful:", {
            accessTokenReceived: Boolean(result.accessToken),
            refreshTokenReceived: Boolean(result.refreshToken),
        });

    } catch (error) {
        console.error("Refresh test failed:", error.message);
        console.error("HTTP status:", error.response?.status);
        console.error("Response:", error.response?.data);
    } finally {
        await mongoose.disconnect();
    }
};

testRefresh();
