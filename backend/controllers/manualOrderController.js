
import {
    ManualShopifyOrder,
    ManualAmazonOrder,
    ManualFlipkartOrder,
    ManualMyntraOrder,
    ManualMeeshoOrder,
    ManualAjioOrder,
} from "../models/manual/ManualOrderModels.js";

// Platform-to-model mapping
const platformModels = {
    Shopify: ManualShopifyOrder,
    Amazon: ManualAmazonOrder,
    Flipkart: ManualFlipkartOrder,
    Myntra: ManualMyntraOrder,
    Meesho: ManualMeeshoOrder,
    Ajio: ManualAjioOrder,
};

// CREATE MANUAL ORDER
export const createManualOrder = async (req, res) => {
    try {
        const {
            platform,
            orderId,
            customerName,
            amount,
            items,
            orderDate,
            ...otherDetails
        } = req.body;

        // Validate platform
        const OrderModel = platformModels[platform];

        if (!OrderModel) {
            return res.status(400).json({
                message: "Invalid marketplace platform",
            });
        }

        // Validate required fields
        if (
            !orderId ||
            !customerName ||
            amount === undefined ||
            !items?.length ||
            !orderDate
        ) {
            return res.status(400).json({
                message: "Please provide all required order details",
            });
        }

        // Prevent duplicate marketplace order IDs
        const existingOrder = await OrderModel.findOne({
            orderId: orderId.trim(),
        });

        if (existingOrder) {
            return res.status(409).json({
                message: "This order ID already exists",
            });
        }

        // Save in the selected platform collection
        const newOrder = await OrderModel.create({
            ...otherDetails,
            platform,
            orderId: orderId.trim(),
            customerName,
            amount,
            items,
            orderDate,
            enteredBy: req.user.id,
            enteredByName: req.user.name,
            enteredAt: new Date(),
            verificationStatus: "pending",
        });

        return res.status(201).json({
            message: "Manual order saved successfully",
            order: newOrder,
        });

    } catch (error) {
        console.error("Manual order error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Duplicate order ID",
            });
        }

        return res.status(500).json({
            message: "Failed to save manual order",
        });
    }
};

// GET MANUAL ORDERS BY PLATFORM
export const getManualOrders = async (req, res) => {
    try {
        const { platform } = req.query;

        const OrderModel = platformModels[platform];

        if (!OrderModel) {
            return res.status(400).json({
                message: "Please select a valid platform",
            });
        }

        const orders = await OrderModel.find()
            .populate("enteredBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: orders.length,
            orders,
        });

    } catch (error) {
        console.error("Get manual orders error:", error);

        return res.status(500).json({
            message: "Failed to fetch manual orders",
        });
    }
};
