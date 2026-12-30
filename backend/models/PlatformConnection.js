
import mongoose from "mongoose";

const platformConnectionSchema = new mongoose.Schema(
    {
        platform: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
        },

        accessToken: {
            type: String,
            default: null,
        },

        refreshToken: {
            type: String,
            default: null,
        },

        accessTokenUpdatedAt: {
            type: Date,
            default: null,
        },

        lastAuthenticatedAt: {
            type: Date,
            default: null,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

const PlatformConnection = mongoose.model(
    "PlatformConnection",
    platformConnectionSchema
);

export default PlatformConnection;
