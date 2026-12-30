
import { generateMyntraToken } from "../services/myntraAuthService.js";


export const testMyntraAuthentication = async (req, res) => {
    try {
        const result = await generateMyntraToken();

        return res.status(200).json({
            success: true,
            message: "Myntra authentication successful",
            accessTokenReceived: Boolean(result.accessToken),
            refreshTokenReceived: Boolean(result.refreshToken),
        });

    } catch (error) {
        console.error("Myntra authentication failed:", {
            message: error.message,
            status: error.response?.status,
            errorCode: error.code,
            response: error.response?.data,
        });

        return res.status(500).json({
            success: false,
            message: "Myntra authentication failed",
            status: error.response?.status || null,
            errorCode: error.code || null,
            error: error.response?.data || error.message,
        });
    }
};


export const checkMyntraConfig = async (req, res) => {
    return res.status(200).json({
        success: true,
        baseUrlConfigured: Boolean(process.env.MYNTRA_BASE_URL),
        merchantIdConfigured: Boolean(process.env.MYNTRA_MERCHANT_ID),
        secretKeyConfigured: Boolean(process.env.MYNTRA_SECRET_KEY),
    });
};