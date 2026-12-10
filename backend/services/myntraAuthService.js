
import axios from "axios";

const MYNTRA_BASE_URL = process.env.MYNTRA_BASE_URL;
const MERCHANT_ID = process.env.MYNTRA_MERCHANT_ID;
const SECRET_KEY = process.env.MYNTRA_SECRET_KEY;

export const generateMyntraToken = async () => {
    if (!MYNTRA_BASE_URL || !MERCHANT_ID || !SECRET_KEY) {
        throw new Error("Myntra environment variables are missing");
    }

    const response = await axios.post(
        `${MYNTRA_BASE_URL}/authorization/generate_token`,
        {
            merchant_id: MERCHANT_ID,
        },
        {
            headers: {
                secret_key: SECRET_KEY,
                "Content-Type": "application/json",
            },
            timeout: 30000,
        }
    );

    return response.data;
};
