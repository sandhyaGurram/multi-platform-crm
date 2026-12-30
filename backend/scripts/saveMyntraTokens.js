
import dotenv from "dotenv";
import mongoose from "mongoose";
import PlatformConnection from "../models/PlatformConnection.js";

dotenv.config();

const saveTokens = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const accessToken = process.env.MYNTRA_ACCESS_TOKEN;
        const refreshToken = process.env.MYNTRA_REFRESH_TOKEN;

        if (!accessToken || !refreshToken) {
            throw new Error("Myntra tokens are missing from .env");
        }

        await PlatformConnection.findOneAndUpdate(
            { platform: "MYNTRA" },
            {
                $set: {
                    platform: "MYNTRA",
                    accessToken,
                    refreshToken,
                    accessTokenUpdatedAt: new Date(),
                    lastAuthenticatedAt: new Date(),
                    isActive: true,
                },
            },
            {
                upsert: true,
                new: true,
            }
        );

        console.log("Myntra tokens saved successfully.");

    } catch (error) {
        console.error("Failed to save Myntra tokens:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

saveTokens();
