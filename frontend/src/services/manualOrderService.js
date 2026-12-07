
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Get authentication token from existing CRM login data
const getAuthToken = () => {
    const crmUser = JSON.parse(
        localStorage.getItem("crmUser") || "{}"
    );

    return crmUser.token;
};

// Common request headers
const getHeaders = () => {
    const token = getAuthToken();

    if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
    }

    return {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
    };
};

// Create a manual order
export const createManualOrder = async (orderData) => {
    const response = await axios.post(
        `${API_URL}/api/manual-orders`,
        orderData,
        { headers: getHeaders() }
    );

    return response.data;
};

// Get manual orders from all platforms or a selected platform
export const getManualOrders = async (platform) => {
    const response = await axios.get(
        `${API_URL}/api/manual-orders`,
        {
            params: platform ? { platform } : {},
            headers: getHeaders(),
        }
    );

    return response.data;
};

// Update a manual order
export const updateManualOrder = async (platform, orderId, orderData) => {
    const response = await axios.put(
        `${API_URL}/api/manual-orders/${encodeURIComponent(platform)}/${orderId}`,
        orderData,
        { headers: getHeaders() }
    );

    return response.data;
};

// Delete a manual order
export const deleteManualOrder = async (platform, orderId) => {
    const response = await axios.delete(
        `${API_URL}/api/manual-orders/${encodeURIComponent(platform)}/${orderId}`,
        { headers: getHeaders() }
    );

    return response.data;
};





// Import Offline orders from Excel
export const importOfflineOrders = async (file) => {
    const token = getAuthToken();

    if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await axios.post(
        `${API_URL}/api/manual-orders/import-excel`,
        formData,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    return response.data;
};















// import axios from "axios";

// const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// // Get authentication token from existing CRM login data
// const getAuthToken = () => {
//     const crmUser = JSON.parse(
//         localStorage.getItem("crmUser") || "{}"
//     );

//     return crmUser.token;
// };

// // Create a manual order
// export const createManualOrder = async (orderData) => {
//     const token = getAuthToken();

//     if (!token) {
//         throw new Error("Authentication token not found. Please log in again.");
//     }

//     const response = await axios.post(
//         `${API_URL}/api/manual-orders`,
//         orderData,
//         {
//             headers: {
//                 Authorization: `Bearer ${token}`,
//                 "Content-Type": "application/json",
//             },
//         }
//     );

//     return response.data;
// };

// // Get manual orders
// export const getManualOrders = async (platform) => {
//     const token = getAuthToken();

//     if (!token) {
//         throw new Error("Authentication token not found. Please log in again.");
//     }

//     const response = await axios.get(
//         `${API_URL}/api/manual-orders`,
//         {
//             params: platform ? { platform } : {},
//             headers: {
//                 Authorization: `Bearer ${token}`,
//             },
//         }
//     );

//     return response.data;
// };























// import axios from "axios";

// const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// // Create a manual order
// export const createManualOrder = async (orderData) => {
//     const token = localStorage.getItem("token");

//     const response = await axios.post(
//         `${API_URL}/api/manual-orders`,
//         orderData,
//         {
//             headers: {
//                 Authorization: `Bearer ${token}`,
//                 "Content-Type": "application/json",
//             },
//         }
//     );

//     return response.data;
// };

// // Get manual orders
// export const getManualOrders = async (platform) => {
//     const token = localStorage.getItem("token");

//     const response = await axios.get(
//         `${API_URL}/api/manual-orders`,
//         {
//             params: platform ? { platform } : {},
//             headers: {
//                 Authorization: `Bearer ${token}`,
//             },
//         }
//     );

//     return response.data;
// };
