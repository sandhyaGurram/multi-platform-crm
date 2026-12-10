
import mongoose from "mongoose";

const myntraOrderSchema = new mongoose.Schema(
    {
        sellerId: { type: String, required: true },
        warehouseId: String,

        storeOrderId: String,
        orderReleaseId: String,
        orderLineId: { type: String, required: true },
        sellerOrderId: String,
        orderIdFk: String,

        createdOn: Date,

        product: {
            styleId: String,
            sellerSkuCode: String,
            skuId: String,
            myntraSkuCode: String,
            size: String,
            brand: String,
            styleName: String,
            articleType: String,
            vendorArticleNumber: String,
        },

        status: {
            code: String,
            description: String,
        },

        shipping: {
            packetId: String,
            sellerPacketId: String,
            courierCode: String,
            trackingNumber: String,
            sellerWarehouseId: String,
        },

        cancellation: {
            reasonId: String,
            reason: String,
            cancelledOn: Date,
        },

        timeline: {
            packedOn: Date,
            fmpuDate: Date,
            inscannedOn: Date,
            shippedOn: Date,
            deliveredOn: Date,
            rtoCreationDate: Date,
            lostDate: Date,
            returnCreationDate: Date,
        },

        financial: {
            finalAmount: Number,
            totalMrp: Number,
            discount: Number,
            couponDiscount: Number,
            shippingCharge: Number,
            giftCharge: Number,
            taxRecovery: Number,
            gtCharges: Number,
            sellerPrice: Number,
        },

        location: {
            city: String,
            state: String,
            zipcode: String,
        },

        rawReport: mongoose.Schema.Types.Mixed,

        lastSyncedAt: Date,
    },
    { timestamps: true }
);

// One order line per seller
myntraOrderSchema.index(
    { sellerId: 1, orderLineId: 1 },
    { unique: true }
);

export default mongoose.model("MyntraOrder", myntraOrderSchema);
