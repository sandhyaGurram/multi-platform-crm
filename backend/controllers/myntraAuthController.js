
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
        console.error(
            "Myntra authentication error:",
            error.response?.status,
            error.response?.data?.message || error.message
        );

        return res.status(500).json({
            success: false,
            message: "Myntra authentication failed",
            status: error.response?.status || null,
            error:
                error.response?.data?.message ||
                "Check backend logs and Myntra API configuration",
        });
    }
};
