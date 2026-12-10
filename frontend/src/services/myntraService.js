
import axios from "axios";
import { API_URL } from "../config/api";

const getHeaders = () => {
    const crmUser = JSON.parse(
        localStorage.getItem("crmUser") || "{}"
    );

    if (!crmUser.token) {
        throw new Error("Please login again. Authentication token missing.");
    }

    return {
        Authorization: `Bearer ${crmUser.token}`,
    };
};

export const fetchMyntraOrders = async (params = {}) => {
    const response = await axios.get(
        `${API_URL}/api/myntra/orders`,
        {
            headers: getHeaders(),
            params,
        }
    );

    return response.data;
};

export const fetchMyntraOrderCounts = async () => {
    const statuses = ["C", "DL", "SH", "F", "IC", "WP", "PK"];

    const [totalResponse, ...statusResponses] = await Promise.all([
        fetchMyntraOrders({ page: 1, limit: 1 }),
        ...statuses.map((status) =>
            fetchMyntraOrders({
                page: 1,
                limit: 1,
                status,
            })
        ),
    ]);

    const counts = {};

    statuses.forEach((status, index) => {
        counts[status] =
            statusResponses[index]?.pagination?.totalOrders || 0;
    });

    return {
        total: totalResponse.pagination?.totalOrders || 0,
        completed: counts.C,
        delivered: counts.DL,
        shipped: counts.SH,
        failed: counts.F,
        cancelled: counts.IC,
        processing: counts.WP + counts.PK,
    };
};
