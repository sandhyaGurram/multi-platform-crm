
import { importMyntraOrders } from "../services/myntraService.js";

import MyntraOrder from "../models/MyntraOrder.js";


export const uploadMyntraReport = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a Myntra CSV file",
            });
        }

        const result = await importMyntraOrders(req.file.buffer);

        return res.status(200).json({
            success: true,
            message: "Myntra report imported successfully",
            data: result,
        });
    } catch (error) {
        console.error("Myntra import error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};






export const getMyntraOrders = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            search = "",
            status = "",
            startDate = "",
            endDate = "",
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const pageSize = Math.min(100, Math.max(1, Number(limit) || 20));

        const filter = {};

        // Search orders by IDs, SKU or product name
        if (search.trim()) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            filter.$or = [
                { storeOrderId: searchRegex },
                { sellerOrderId: searchRegex },
                { orderLineId: searchRegex },
                { "product.sellerSkuCode": searchRegex },
                { "product.myntraSkuCode": searchRegex },
                { "product.styleName": searchRegex },
            ];
        }

        // Filter by order status
        if (status) {
            filter["status.code"] = status.toUpperCase();
        }

        // Filter by order creation date
        if (startDate || endDate) {
            filter.createdOn = {};

            if (startDate) {
                filter.createdOn.$gte = new Date(startDate);
            }

            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                filter.createdOn.$lte = end;
            }
        }

        const [orders, totalOrders] = await Promise.all([
            MyntraOrder.find(filter)
                .sort({ createdOn: -1, _id: -1 })
                .skip((currentPage - 1) * pageSize)
                .limit(pageSize)
                .lean(),

            MyntraOrder.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            data: orders,
            pagination: {
                currentPage,
                pageSize,
                totalOrders,
                totalPages: Math.ceil(totalOrders / pageSize),
            },
        });
    } catch (error) {
        console.error("Get Myntra orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve Myntra orders",
        });
    }
};
