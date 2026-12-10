
import csv from "csv-parser";
import { Readable } from "stream";

const getValue = (row, key) =>
    String(row[key] ?? "").trim();

const getDate = (value) => {
    if (!value) return null;

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
};

const getNumber = (value) => {
    if (!value) return 0;

    const number = Number(value);

    return Number.isFinite(number) ? number : 0;
};

const statusDescriptions = {
    C: "Completed",
    F: "Failed",
    RTO: "Return to Origin",
    SH: "Shipped",
    DL: "Delivered",
    IC: "Customer Cancellation",
    WP: "Warehouse Processing",
    PK: "Packed",
};

export const parseMyntraCsv = async (buffer) => {
    const rows = [];

    await new Promise((resolve, reject) => {
        Readable.from(buffer)
            .pipe(csv())
            .on("data", (row) => rows.push(row))
            .on("end", resolve)
            .on("error", reject);
    });

    return rows.map((row) => {
        const statusCode = getValue(row, "order status");

        return {
            sellerId: getValue(row, "seller id"),
            warehouseId: getValue(row, "warehouse id"),

            storeOrderId: getValue(row, "store order id"),
            orderReleaseId: getValue(row, "order release id"),
            orderLineId: getValue(row, "order line id"),
            sellerOrderId: getValue(row, "seller order id"),
            orderIdFk: getValue(row, "order id fk"),

            createdOn: getDate(getValue(row, "created on")),

            product: {
                styleId: getValue(row, "style id"),
                sellerSkuCode: getValue(row, "seller sku code"),
                skuId: getValue(row, "sku id"),
                myntraSkuCode: getValue(row, "myntra sku code"),
                size: getValue(row, "size"),
                brand: getValue(row, "brand"),
                styleName: getValue(row, "style name"),
                articleType: getValue(row, "article type"),
                vendorArticleNumber: getValue(row, "vendor article number"),
            },

            status: {
                code: statusCode,
                description: statusDescriptions[statusCode] || "Unknown",
            },

            shipping: {
                packetId: getValue(row, "packet id"),
                sellerPacketId: getValue(row, "seller packet id"),
                courierCode: getValue(row, "courier code"),
                trackingNumber: getValue(row, "order tracking number"),
                sellerWarehouseId: getValue(row, "seller warehouse id"),
            },

            cancellation: {
                reasonId: getValue(row, "cancellation reason id fk"),
                reason: getValue(row, "cancellation reason"),
                cancelledOn: getDate(getValue(row, "cancelled on")),
            },

            timeline: {
                packedOn: getDate(getValue(row, "packed on")),
                fmpuDate: getDate(getValue(row, "fmpu date")),
                inscannedOn: getDate(getValue(row, "inscanned on")),
                shippedOn: getDate(getValue(row, "shipped on")),
                deliveredOn: getDate(getValue(row, "delivered on")),
                rtoCreationDate: getDate(getValue(row, "rto creation date")),
                lostDate: getDate(getValue(row, "lost date")),
                returnCreationDate: getDate(getValue(row, "return creation date")),
            },

            financial: {
                finalAmount: getNumber(getValue(row, "final amount")),
                totalMrp: getNumber(getValue(row, "total mrp")),
                discount: getNumber(getValue(row, "discount")),
                couponDiscount: getNumber(getValue(row, "coupon discount")),
                shippingCharge: getNumber(getValue(row, "shipping charge")),
                giftCharge: getNumber(getValue(row, "gift charge")),
                taxRecovery: getNumber(getValue(row, "tax recovery")),
                gtCharges: getNumber(getValue(row, "gt charges")),
                sellerPrice: getNumber(getValue(row, "seller price")),
            },

            location: {
                city: getValue(row, "city"),
                state: getValue(row, "state"),
                zipcode: getValue(row, "zipcode"),
            },

            rawReport: row,
            lastSyncedAt: new Date(),
        };
    });
};
