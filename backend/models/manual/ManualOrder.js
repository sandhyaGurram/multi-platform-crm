
import mongoose from "mongoose";

const manualOrderSchema = new mongoose.Schema(
    {
        orderId: {
            type: String,
            required: true,
            trim: true,
            index: true,
        },

        platform: {
            type: String,
            required: true,
        },

        amount: {
            type: Number,
            required: true,
            min: 0,
        },

        // CUSTOMER DETAILS
        customerName: {
            type: String,
            required: true,
        },

        customerPhone: String,
        customerEmail: String,
        customerAddress: String,
        city: String,
        state: String,
        pincode: String,
        country: String,

        // PRODUCT DETAILS
        items: [
            {
                productName: {
                    type: String,
                    required: true,
                },
                sku: String,
                variant: String,
                quantity: {
                    type: Number,
                    required: true,
                    min: 1,
                },
                unitPrice: {
                    type: Number,
                    required: true,
                    min: 0,
                },
            },
        ],

        // PAYMENT
        paymentMethod: String,
        paymentStatus: String,

        // ORDER STATUS
        orderStatus: {
            type: String,
            default: "New",
        },

        // SHIPPING
        fulfillmentStatus: String,
        deliveryStatus: String,
        trackingId: String,
        courierPartner: String,
        awbNumber: String,
        trackingUrl: String,

        // AMOUNT BREAKDOWN
        taxAmount: Number,
        shippingCharge: Number,
        discountAmount: Number,

        // MARKETPLACE INFORMATION
        marketplaceData: {
            catalogId: String,
            packetId: String,
            subOrderNo: String,
            orderItemId: String,
            flipkartOrderId: String,
            fsn: String,
            fulfilmentSource: String,
            fulfilmentType: String,
        },

        // ORDER DATES
        orderDate: {
            type: Date,
            required: true,
        },

        deliveryDate: Date,

        // EMPLOYEE TRACKING
        enteredBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        enteredByName: String,

        enteredAt: {
            type: Date,
            default: Date.now,
        },

        lastEditedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        // VERIFICATION
        verificationStatus: {
            type: String,
            enum: ["pending", "verified", "rejected"],
            default: "pending",
        },

        notes: String,
    },
    {
        timestamps: true,
    }
);

// Separate marketplace order IDs within each collection.
// If an order ID is missing, a generated internal ID should be used.
manualOrderSchema.index(
    { orderId: 1 },
    { unique: true }
);

export default manualOrderSchema;
