
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Create a manual order
export const createManualOrder = async (orderData) => {
    const token = localStorage.getItem("token");

    const response = await axios.post(
        `${API_URL}/api/manual-orders`,
        orderData,
        {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        }
    );

    return response.data;
};

// Get manual orders
export const getManualOrders = async (platform) => {
    const token = localStorage.getItem("token");

    const response = await axios.get(
        `${API_URL}/api/manual-orders`,
        {
            params: platform ? { platform } : {},
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    return response.data;
};
