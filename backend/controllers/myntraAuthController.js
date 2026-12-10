
import { generateMyntraToken } from "../services/myntraAuthService.js";

export const testMyntraAuthentication = async (req, res) => {
    try {
        const result = await generateMyntraToken();

        // Never send actual tokens to the browser.
        const data = result?.data ?? result;

        const accessToken =
            data?.access_token ??
            data?.accessToken;

        const refreshToken =
            data?.refresh_token ??
            data?.refreshToken;

        return res.status(200).json({
            success: true,
            message: "Myntra authentication request completed",
            accessTokenReceived: Boolean(accessToken),
            refreshTokenReceived: Boolean(refreshToken),
            responseKeys: Object.keys(data || {}),
        });

    } catch (error) {
        console.error("========== MYNTRA AUTH ERROR ==========");
        console.error("Message:", error.message);
        console.error("HTTP Status:", error.response?.status);
        console.error("Response Data:", error.response?.data);
        console.error("Error Code:", error.code);
        console.error("=======================================");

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