
import mongoose from "mongoose";
import manualOrderSchema from "./ManualOrder.js";

const createManualModel = (modelName, collectionName) => {
    return mongoose.models[modelName] ||
        mongoose.model(
            modelName,
            manualOrderSchema,
            collectionName
        );
};

export const ManualShopifyOrder = createManualModel(
    "ManualShopifyOrder",
    "manual_shopify_orders"
);


export const ManualShopsyOrder = createManualModel(
    "ManualShopsyOrder",
    "manual_shopsy_orders"
);


export const ManualAmazonOrder = createManualModel(
    "ManualAmazonOrder",
    "manual_amazon_orders"
);

export const ManualFBAOrder = createManualModel(
    "ManualFBAOrder",
    "manual_FBA_orders"
);


export const ManualFlipkartOrder = createManualModel(
    "ManualFlipkartOrder",
    "manual_flipkart_orders"
);

export const ManualMyntraOrder = createManualModel(
    "ManualMyntraOrder",
    "manual_myntra_orders"
);

export const ManualMeeshoOrder = createManualModel(
    "ManualMeeshoOrder",
    "manual_meesho_orders"
);

export const ManualAjioOrder = createManualModel(
    "ManualAjioOrder",
    "manual_ajio_orders"
);

export const ManualJioMartOrder = createManualModel(
    "ManualJioMartOrder",
    "manual_JioMart_orders"
);


export const ManualOfflineOrder = createManualModel(
    "ManualOfflineOrder",
    "manual_Offline_orders"
);
