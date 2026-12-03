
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
            orderDate,
            customerName,
            items,
            shippingCharge = 0,
            discountAmount = 0,
            taxAmount = 0,
        } = req.body;

        // 1. Validate platform
        const OrderModel = platformModels[platform];

        if (!OrderModel) {
            return res.status(400).json({
                message: "Invalid marketplace platform",
            });
        }

        // 2. Validate required fields
        if (
            !orderId?.trim() ||
            !customerName?.trim() ||
            !orderDate ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                message: "Please provide all required order details",
            });
        }

        // 3. Validate order date
        const parsedOrderDate = new Date(orderDate);

        if (Number.isNaN(parsedOrderDate.getTime())) {
            return res.status(400).json({
                message: "Invalid order date",
            });
        }

        // 4. Validate amounts
        const shipping = Number(shippingCharge);
        const discount = Number(discountAmount);
        const tax = Number(taxAmount);

        if (
            ![shipping, discount, tax].every(
                (value) => Number.isFinite(value) && value >= 0
            )
        ) {
            return res.status(400).json({
                message: "Invalid shipping, discount or tax amount",
            });
        }

        // 5. Validate products and calculate subtotal
        let subtotal = 0;

        const validatedItems = [];

        for (const item of items) {
            const quantity = Number(item.quantity);
            const unitPrice = Number(item.unitPrice);
            const itemTotal = Number(item.itemTotal);

            if (
                !item.productName?.trim() ||
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                !Number.isFinite(unitPrice) ||
                unitPrice < 0 ||
                !Number.isFinite(itemTotal) ||
                itemTotal < 0
            ) {
                return res.status(400).json({
                    message: "Invalid product details",
                });
            }

            subtotal += itemTotal;

            validatedItems.push({
                productName: item.productName.trim(),
                sku: item.sku || "",
                variant: item.variant || "",
                quantity,
                unitPrice,
                itemTotal,
            });
        }

        // 6. Calculate final amount on backend
        const amount = Math.max(
            0,
            Number((subtotal + shipping + tax - discount).toFixed(2))
        );

        // 7. Check duplicate order ID in this marketplace
        const existingOrder = await OrderModel.findOne({
            orderId: orderId.trim(),
        });

        if (existingOrder) {
            return res.status(409).json({
                message: "This marketplace order ID already exists",
            });
        }

        // 8. Create order
        const newOrder = await OrderModel.create({
            platform,
            orderId: orderId.trim(),
            orderDate: parsedOrderDate,
            customerName: customerName.trim(),

            customerPhone: req.body.customerPhone,
            customerEmail: req.body.customerEmail,
            customerAddress: req.body.customerAddress,
            city: req.body.city,
            state: req.body.state,
            pincode: req.body.pincode,
            country: req.body.country,

            orderStatus: req.body.orderStatus,
            paymentMethod: req.body.paymentMethod,
            paymentStatus: req.body.paymentStatus,

            courierPartner: req.body.courierPartner,
            trackingId: req.body.trackingId,
            awbNumber: req.body.awbNumber,
            trackingUrl: req.body.trackingUrl,

            shippingCharge: shipping,
            discountAmount: discount,
            taxAmount: tax,
            amount,

            items: validatedItems,

            notes: req.body.notes,


            verificationStatus: "pending",
        });

        return res.status(201).json({
            message: "Manual order saved successfully",
            order: newOrder,
        });

    } catch (error) {
        console.error("Manual Order Creation Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "This marketplace order ID already exists",
            });
        }

        return res.status(500).json({
            message: "Unable to save manual order",
        });
    }
};


// GET MANUAL ORDERS BY PLATFORM
// export const getManualOrders = async (req, res) => {
//     try {
//         const { platform } = req.query;

//         const OrderModel = platformModels[platform];

//         if (!OrderModel) {
//             return res.status(400).json({
//                 message: "Please select a valid platform",
//             });
//         }

//         const orders = await OrderModel.find()

//             .sort({ createdAt: -1 });

//         return res.status(200).json({
//             count: orders.length,
//             orders,
//         });

//     } catch (error) {
//         console.error("Get manual orders error:", error);

//         return res.status(500).json({
//             message: "Failed to fetch manual orders",
//         });
//     }
// };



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
