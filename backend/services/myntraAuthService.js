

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

    // Myntra returns tokens in response headers.
    const accessToken = response.headers["access_token"];
    const refreshToken = response.headers["refresh_token"];

    if (!accessToken) {
        throw new Error(
            "Access token was not found in Myntra response headers"
        );
    }

    return {
        accessToken,
        refreshToken: refreshToken || null,
    };
};



















// import axios from "axios";

// const MYNTRA_BASE_URL = process.env.MYNTRA_BASE_URL;
// const MERCHANT_ID = process.env.MYNTRA_MERCHANT_ID;
// const SECRET_KEY = process.env.MYNTRA_SECRET_KEY;

// export const generateMyntraToken = async () => {
//     if (!MYNTRA_BASE_URL || !MERCHANT_ID || !SECRET_KEY) {
//         throw new Error("Myntra environment variables are missing");
//     }

//     const response = await axios.post(
//         `${MYNTRA_BASE_URL}/authorization/generate_token`,
//         {
//             merchant_id: MERCHANT_ID,
//         },
//         {
//             headers: {
//                 secret_key: SECRET_KEY,
//                 "Content-Type": "application/json",
//             },
//             timeout: 30000,
//         }
//     );

//     return response.data;
// };






// export const checkMyntraConnection = async () => {
//     const url = process.env.MYNTRA_BASE_URL;

//     try {
//         const response = await axios.get(url, {
//             timeout: 15000,
//             validateStatus: () => true,
//         });

//         return {
//             reachable: true,
//             status: response.status,
//         };
//     } catch (error) {
//         return {
//             reachable: false,
//             errorCode: error.code || null,
//             message: error.message,
//         };
//     }
// };
