
import MyntraOrder from "../models/MyntraOrder.js";
import { parseMyntraCsv } from "../utils/myntraCsvParser.js";

export const importMyntraOrders = async (fileBuffer) => {
    const orders = await parseMyntraCsv(fileBuffer);

    const validOrders = orders.filter(
        (order) => order.sellerId && order.orderLineId
    );

    if (!validOrders.length) {
        throw new Error("No valid Myntra orders found in CSV");
    }

    const operations = validOrders.map((order) => ({
        updateOne: {
            filter: {
                sellerId: order.sellerId,
                orderLineId: order.orderLineId,
            },
            update: {
                $set: order,
            },
            upsert: true,
        },
    }));

    const result = await MyntraOrder.bulkWrite(operations, {
        ordered: false,
    });

    return {
        totalRows: orders.length,
        validRows: validOrders.length,
        inserted: result.upsertedCount,
        updated: result.modifiedCount,
        matched: result.matchedCount,
    };
};
