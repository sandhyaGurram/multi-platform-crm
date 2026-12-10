import {
    ManualShopifyOrder,
    ManualShopsyOrder,
    ManualAmazonOrder,
    ManualFBAOrder,
    ManualFlipkartOrder,
    ManualMyntraOrder,
    ManualMeeshoOrder,
    ManualAjioOrder,
    ManualJioMartOrder,
    ManualOfflineOrder,
} from "../models/manual/ManualOrderModels.js";

import * as XLSX from "xlsx";

// Each platform uses its own manual-order collection.
const platformModels = {
    Shopify: ManualShopifyOrder,
    Shopsy: ManualShopsyOrder,
    Amazon: ManualAmazonOrder,
    FBA: ManualFBAOrder,
    Flipkart: ManualFlipkartOrder,
    Myntra: ManualMyntraOrder,
    Meesho: ManualMeeshoOrder,
    Ajio: ManualAjioOrder,
    JioMart: ManualJioMartOrder,
    Offline: ManualOfflineOrder,
};

const isValidOrderId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

const calculateOrderAmount = (items, shipping, tax, discount) => {
    const subtotal = items.reduce(
        (total, item) => total + Number(item.itemTotal || 0),
        0
    );

    return Math.max(
        0,
        Number((subtotal + shipping + tax - discount).toFixed(2))
    );
};

// -----------------------------------------------------------------------------
// CREATE MANUAL ORDER
// -----------------------------------------------------------------------------

export const createManualOrder = async (req, res) => {
    try {
        const {
            platform,
            orderId,
            orderDate,
            executiveName,
            customerName,
            items,
            shippingCharge = 0,
            discountAmount = 0,
            taxAmount = 0,
        } = req.body;

        const OrderModel = platformModels[platform];

        if (!OrderModel) {
            return res.status(400).json({
                message: "Invalid marketplace platform",
            });
        }

        if (
            typeof orderId !== "string" ||
            !orderId.trim() ||
            typeof executiveName !== "string" ||
            !executiveName.trim() ||
            typeof customerName !== "string" ||
            !customerName.trim() ||
            !orderDate ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                message: "Please provide all required order details",
            });
        }

        const parsedOrderDate = new Date(orderDate);

        if (Number.isNaN(parsedOrderDate.getTime())) {
            return res.status(400).json({
                message: "Invalid order date",
            });
        }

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

        let subtotal = 0;
        const validatedItems = [];

        for (const item of items) {
            if (!item || typeof item !== "object") {
                return res.status(400).json({
                    message: "Invalid product details",
                });
            }

            const quantity = Number(item.quantity);
            const unitPrice = Number(item.unitPrice);
            const itemTotal = Number(item.itemTotal);

            if (
                typeof item.productName !== "string" ||
                !item.productName.trim() ||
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

        const amount = Math.max(
            0,
            Number((subtotal + shipping + tax - discount).toFixed(2))
        );

        const existingOrder = await OrderModel.findOne({
            orderId: orderId.trim(),
        });

        if (existingOrder) {
            return res.status(409).json({
                message: "This marketplace order ID already exists",
            });
        }

        const newOrder = await OrderModel.create({
            platform,
            orderId: orderId.trim(),
            orderDate: parsedOrderDate,
            executiveName: executiveName.trim(),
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

// -----------------------------------------------------------------------------
// GET MANUAL ORDERS
// -----------------------------------------------------------------------------

export const getManualOrders = async (req, res) => {
    try {
        const { platform } = req.query;

        if (platform && platform !== "All") {
            const OrderModel = platformModels[platform];

            if (!OrderModel) {
                return res.status(400).json({
                    message: "Invalid marketplace platform",
                });
            }

            const orders = await OrderModel.find()
                .sort({ createdAt: -1 })
                .lean();

            return res.status(200).json({
                count: orders.length,
                orders,
            });
        }

        // Fetch from all manual-order collections.
        const results = await Promise.all(
            Object.values(platformModels).map((OrderModel) =>
                OrderModel.find().sort({ createdAt: -1 }).lean()
            )
        );

        const orders = results
            .flat()
            .sort(
                (a, b) =>
                    new Date(b.createdAt || 0) -
                    new Date(a.createdAt || 0)
            );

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

// -----------------------------------------------------------------------------
// UPDATE MANUAL ORDER
// -----------------------------------------------------------------------------

export const updateManualOrder = async (req, res) => {
    try {
        const { platform, id } = req.params;

        if (!isValidOrderId(id)) {
            return res.status(400).json({
                message: "Invalid manual order ID",
            });
        }

        const OrderModel = platformModels[platform];

        if (!OrderModel) {
            return res.status(400).json({
                message: "Invalid marketplace platform",
            });
        }

        const order = await OrderModel.findById(id);

        if (!order) {
            return res.status(404).json({
                message: "Manual order not found",
            });
        }

        const {
            orderId,
            orderDate,
            customerName,
            items,
            shippingCharge,
            discountAmount,
            taxAmount,
        } = req.body;

        if (orderId !== undefined) {
            if (typeof orderId !== "string" || !orderId.trim()) {
                return res.status(400).json({
                    message: "Order ID is required",
                });
            }

            const duplicate = await OrderModel.findOne({
                orderId: orderId.trim(),
                _id: { $ne: id },
            });

            if (duplicate) {
                return res.status(409).json({
                    message: "This marketplace order ID already exists",
                });
            }

            order.orderId = orderId.trim();
        }

        if (orderDate !== undefined) {
            const parsedDate = new Date(orderDate);

            if (Number.isNaN(parsedDate.getTime())) {
                return res.status(400).json({
                    message: "Invalid order date",
                });
            }

            order.orderDate = parsedDate;
        }

        if (customerName !== undefined) {
            if (
                typeof customerName !== "string" ||
                !customerName.trim()
            ) {
                return res.status(400).json({
                    message: "Customer name is required",
                });
            }

            order.customerName = customerName.trim();
        }

        if (req.body.executiveName !== undefined) {
            if (
                typeof req.body.executiveName !== "string" ||
                !req.body.executiveName.trim()
            ) {
                return res.status(400).json({
                    message: "Executive name is required",
                });
            }

            order.executiveName = req.body.executiveName.trim();
        }

        const textFields = [
            "customerPhone",
            "customerEmail",
            "customerAddress",
            "city",
            "state",
            "pincode",
            "country",
            "orderStatus",
            "paymentMethod",
            "paymentStatus",
            "courierPartner",
            "trackingId",
            "awbNumber",
            "trackingUrl",
            "notes",
            "paymentReceivedDate",
            "lastUpdated",
            "deliveryStatus",
        ];

        for (const field of textFields) {
            if (req.body[field] !== undefined) {
                order[field] = req.body[field];
            }
        }

        if (items !== undefined) {
            if (!Array.isArray(items) || items.length === 0) {
                return res.status(400).json({
                    message: "At least one product is required",
                });
            }

            const validatedItems = [];

            for (const item of items) {
                if (!item || typeof item !== "object") {
                    return res.status(400).json({
                        message: "Invalid product details",
                    });
                }

                const quantity = Number(item.quantity);
                const unitPrice = Number(item.unitPrice);
                const itemTotal = Number(item.itemTotal);

                if (
                    typeof item.productName !== "string" ||
                    !item.productName.trim() ||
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

                validatedItems.push({
                    productName: item.productName.trim(),
                    sku: item.sku || "",
                    variant: item.variant || "",
                    quantity,
                    unitPrice,
                    itemTotal,
                });
            }

            order.items = validatedItems;
        }

        const amountFields = [
            ["shippingCharge", shippingCharge],
            ["discountAmount", discountAmount],
            ["taxAmount", taxAmount],
        ];

        for (const [field, value] of amountFields) {
            if (value !== undefined) {
                const parsedValue = Number(value);

                if (
                    !Number.isFinite(parsedValue) ||
                    parsedValue < 0
                ) {
                    return res.status(400).json({
                        message: `Invalid ${field}`,
                    });
                }

                order[field] = parsedValue;
            }
        }

        order.amount = calculateOrderAmount(
            order.items || [],
            Number(order.shippingCharge || 0),
            Number(order.taxAmount || 0),
            Number(order.discountAmount || 0)
        );

        const updatedOrder = await order.save();

        return res.status(200).json({
            message: "Manual order updated successfully",
            order: updatedOrder,
        });
    } catch (error) {
        console.error("Update manual order error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "This marketplace order ID already exists",
            });
        }

        return res.status(500).json({
            message: "Unable to update manual order",
        });
    }
};





// -----------------------------------------------------------------------------
// DELETE MANUAL ORDER
// -----------------------------------------------------------------------------

export const deleteManualOrder = async (req, res) => {
    try {
        const { platform, id } = req.params;

        if (!isValidOrderId(id)) {
            return res.status(400).json({
                message: "Invalid manual order ID",
            });
        }

        const OrderModel = platformModels[platform];

        if (!OrderModel) {
            return res.status(400).json({
                message: "Invalid marketplace platform",
            });
        }

        const deletedOrder = await OrderModel.findByIdAndDelete(id);

        if (!deletedOrder) {
            return res.status(404).json({
                message: "Manual order not found",
            });
        }

        return res.status(200).json({
            message: "Manual order deleted successfully",
        });
    } catch (error) {
        console.error("Delete manual order error:", error);

        return res.status(500).json({
            message: "Unable to delete manual order",
        });
    }
};

// -----------------------------------------------------------------------------
// EXCEL IMPORT HELPERS
// -----------------------------------------------------------------------------

const parseExcelDate = (value) => {
    if (value === null || value === undefined || value === "") {
        return null;
    }

    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? null : value;
    }

    // Excel serial date.
    if (typeof value === "number" && Number.isFinite(value)) {
        const parsed = XLSX.SSF.parse_date_code(value);

        if (!parsed) return null;

        const date = new Date(
            parsed.y,
            parsed.m - 1,
            parsed.d
        );

        return Number.isNaN(date.getTime()) ? null : date;
    }

    const dateString = String(value).trim();

    if (!dateString) return null;

    // DD/MM/YYYY or DD-MM-YYYY.
    const match = dateString.match(
        /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/
    );

    if (match) {
        const day = Number(match[1]);
        const month = Number(match[2]);
        const year = Number(match[3]);

        const date = new Date(year, month - 1, day);

        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) {
            return null;
        }

        return date;
    }

    // Fallback for other date strings.
    const fallbackDate = new Date(dateString);

    return Number.isNaN(fallbackDate.getTime())
        ? null
        : fallbackDate;
};

// Convert Excel price/quantity values into numbers.
const parseExcelNumber = (value) => {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return null;
    }

    if (typeof value === "number") {
        return Number.isFinite(value) ? value : null;
    }

    const cleaned = String(value)
        .replace(/,/g, "")
        .replace(/[₹$]/g, "")
        .trim();

    if (!cleaned) return null;

    const parsed = Number(cleaned);

    return Number.isFinite(parsed) ? parsed : null;
};

// Normalize Excel headings such as ORDER-ID, Order ID and order_id.
const normalizeHeader = (value) =>
    String(value ?? "")
        .trim()
        .toUpperCase()
        .replace(/[\s_-]+/g, "");

// Normalize marketplace/channel names.
const normalizeChannel = (value) =>
    String(value ?? "")
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "");

// Convert Excel channel names into platform model names.
const getPlatform = (channel) => {
    const aliases = {
        WEBSITE: "Shopify",
        SHOPIFY: "Shopify",
        SHOPSY: "Shopsy",
        AMAZON: "Amazon",
        AMAZONFBA: "FBA",
        AMAZONEFBA: "FBA",
        FBA: "FBA",
        FLIPKART: "Flipkart",
        MYNTRA: "Myntra",
        MEESHO: "Meesho",
        AJIO: "Ajio",
        JIOMART: "JioMart",
        OFFLINE: "Offline",
    };

    return aliases[normalizeChannel(channel)] || null;
};

// -----------------------------------------------------------------------------
// IMPORT ORDERS FROM EXCEL / CSV
// -----------------------------------------------------------------------------

// Keep this export name so your existing route does not need to change.
// Orders are saved to their respective platform collections.






export const importOfflineOrders = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select an Excel or CSV file",
            });
        }

        const workbook = XLSX.read(req.file.buffer, {
            type: "buffer",
            cellDates: true,
        });

        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        if (!sheet) {
            return res.status(400).json({
                message: "First worksheet is empty",
            });
        }

        const rows = XLSX.utils.sheet_to_json(sheet, {
            header: 1,
            defval: "",
            raw: true,
        });

        if (rows.length < 2) {
            return res.status(400).json({
                message: "No order records found",
            });
        }

        const headers = rows[0].map(normalizeHeader);

        // Find a column using accepted heading names.
        const column = (...names) => {
            const acceptedNames = names.map(normalizeHeader);

            return headers.findIndex((header) =>
                acceptedNames.includes(header)
            );
        };

        // Required columns.
        const requiredColumns = [
            {
                label: "ORDER-ID",
                aliases: ["ORDER-ID", "ORDER ID"],
            },
            {
                label: "CHANNEL",
                aliases: ["CHANNEL", "PLATFORM"],
            },
        ];

        const missingColumns = requiredColumns
            .filter((item) => column(...item.aliases) === -1)
            .map((item) => item.label);

        if (
            column("ORDER DATE", "ORDERDATE") === -1 &&
            column("DATE") === -1
        ) {
            missingColumns.push("ORDER DATE or DATE");
        }

        if (missingColumns.length > 0) {
            return res.status(400).json({
                message: "Missing required Excel columns",
                missingColumns,
            });
        }

        const getValue = (row, ...names) => {
            const index = column(...names);

            return index === -1 ? "" : row[index];
        };

        const report = {
            imported: 0,
            updated: 0,
            skipped: 0,
            details: [],
        };

        // Duplicate tracking is platform-specific.


        // Supports merged DATE cells in Excel.
        let currentDate = null;

        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            const excelRow = i + 1;

            // Ignore completely empty rows.
            if (
                !row.some((value) =>
                    String(value ?? "").trim()
                )
            ) {
                continue;
            }

            // Read DATE and carry forward its last valid value.
            const dateValue = getValue(row, "DATE");

            if (dateValue !== "") {
                const parsedDate = parseExcelDate(dateValue);

                if (parsedDate) {
                    currentDate = parsedDate;
                }
            }

            // Use order date first; if blank, use DATE.
            const orderDateValue = getValue(
                row,
                "ORDER DATE",
                "ORDERDATE"
            );

            const orderDate =
                parseExcelDate(orderDateValue) ||
                (orderDateValue === "" ? currentDate : null);

            const orderId = String(
                getValue(row, "ORDER-ID", "ORDER ID") ?? ""
            ).trim();

            const rawChannel = getValue(
                row,
                "CHANNEL",
                "PLATFORM"
            );

            const platform = getPlatform(rawChannel);

            const executiveName = String(
                getValue(row, "EXECUTIVE") ?? ""
            ).trim();

            const customerName = String(
                getValue(
                    row,
                    "CUSTOMER NAME",
                    "CUSTOMERNAME"
                ) ?? ""
            ).trim();

            const location = String(
                getValue(row, "LOCATION") ?? ""
            ).trim();

            const contact = String(
                getValue(row, "CONTACT") ?? ""
            ).trim();

            const productName = String(
                getValue(row, "PRODUCTS", "PRODUCT") ?? ""
            ).trim();

            // Supports both QUANTITY and your Excel typo QUNATITY.
            const quantityValue = getValue(
                row,
                "QUANTITY",
                "QUNATITY",
                "QTY"
            );

            const parsedQuantity =
                parseExcelNumber(quantityValue);

            const quantity =
                parsedQuantity === null || parsedQuantity === 0
                    ? 1
                    : parsedQuantity;

            const price = parseExcelNumber(
                getValue(row, "PRICE")
            );

            const shippingCharge =
                parseExcelNumber(
                    getValue(
                        row,
                        "SHIPPING CHARGES",
                        "SHIPPING CHARGE"
                    )
                ) ?? 0;

            const paymentMethod = String(
                getValue(row, "PAYMENT") ?? ""
            ).trim();

            const normalizedPayment =
                normalizeChannel(paymentMethod);

            const paymentStatus =
                normalizedPayment === "PREPAID"
                    ? "Paid"
                    : normalizedPayment === "COD"
                        ? "Pending"
                        : "";

            const orderStatus = String(
                getValue(
                    row,
                    "ORDER STATUS",
                    "ORDERSTATUS"
                ) ?? ""
            ).trim();

            const paymentReceivedDate = parseExcelDate(
                getValue(
                    row,
                    "PAYMENT RECIEVED DATE",
                    "PAYMENT RECEIVED DATE"
                )
            );

            const awbNumber = String(
                getValue(row, "AWB") ?? ""
            ).trim();

            const courierPartner = String(
                getValue(row, "SERVICE") ?? ""
            ).trim();

            const deliveryStatus = String(
                getValue(
                    row,
                    "DELIVERY STATUS",
                    "DELIVERYSTATUS"
                ) ?? ""
            ).trim();

            const trackingId = String(
                getValue(
                    row,
                    "TRACKING ID",
                    "TRACKINGID"
                ) ?? ""
            ).trim();

            const lastUpdatedValue = getValue(
                row,
                "LAST UPDATED",
                "LASTUPDATED"
            );

            const lastUpdated =
                lastUpdatedValue instanceof Date
                    ? lastUpdatedValue.toISOString()
                    : String(lastUpdatedValue ?? "").trim();

            // Validate each row.
            let reason = "";

            if (!orderId) {
                reason = "Missing Order ID";
            } else if (!platform) {
                reason = `Unknown channel/platform: ${String(
                    rawChannel
                ).trim()}`;
            } else if (!orderDate) {
                reason = "Missing or invalid order date";
            } else if (
                parsedQuantity !== null &&
                (!Number.isInteger(quantity) || quantity < 1)
            ) {
                reason = "Invalid quantity";
            } else if (price !== null && price < 0) {
                reason = "Invalid price";
            } else if (shippingCharge < 0) {
                reason = "Invalid shipping charge";
            }

            if (reason) {
                report.skipped++;

                report.details.push({
                    row: excelRow,
                    orderId,
                    status: "Skipped",
                    reason,
                });

                continue;
            }

            // Check duplicates within this upload and platform.
            // const duplicateKey = `${platform}::${orderId}`;

            // if (seenOrderIds.has(duplicateKey)) {
            //     report.skipped++;

            //     report.details.push({
            //         row: excelRow,
            //         orderId,
            //         status: "Skipped",
            //         reason:
            //             "Duplicate Order ID in this platform in uploaded file",
            //     });

            //     continue;
            // }

            // seenOrderIds.add(duplicateKey);

            // Select the correct platform collection.

            // Select the correct platform collection.
            const OrderModel = platformModels[platform];

            try {
                // PRICE is treated as the total product-line price.
                const itemTotal = price ?? 0;

                const unitPrice =
                    quantity > 0
                        ? Number((itemTotal / quantity).toFixed(2))
                        : 0;

                // Product name may be blank.
                const items = productName
                    ? [{
                        productName,
                        quantity,
                        unitPrice,
                        itemTotal,
                    }]
                    : [];

                const amount = Number(
                    (itemTotal + shippingCharge).toFixed(2)
                );

                // Prepare order data BEFORE checking for an existing order.
                const orderData = {
                    platform,
                    orderId,
                    orderDate,
                    executiveName,
                    customerName,

                    customerAddress: location,
                    customerPhone: contact,

                    items,
                    amount,
                    shippingCharge,

                    paymentMethod,
                    paymentStatus,
                    paymentReceivedDate,

                    orderStatus,
                    deliveryStatus,

                    awbNumber,
                    courierPartner,
                    trackingId,
                    lastUpdated,

                    verificationStatus: "pending",
                };

                // Check only the selected platform collection.
                const existingOrder = await OrderModel.findOne({
                    orderId,
                });

                if (existingOrder) {
                    // Update the existing order.
                    Object.assign(existingOrder, orderData);

                    await existingOrder.save();

                    report.updated++;

                    report.details.push({
                        row: excelRow,
                        orderId,
                        platform,
                        status: "Updated",
                        reason: `Existing ${platform} order updated successfully`,
                    });

                } else {
                    // Insert a new order.
                    await OrderModel.create(orderData);

                    report.imported++;

                    report.details.push({
                        row: excelRow,
                        orderId,
                        platform,
                        status: "Imported",
                        reason: `New ${platform} order imported successfully`,
                    });
                }

            } catch (error) {
                report.skipped++;

                report.details.push({
                    row: excelRow,
                    orderId,
                    platform,
                    status: "Skipped",
                    reason:
                        error.code === 11000
                            ? `Duplicate Order ID in ${platform} manual orders`
                            : error.message,
                });
            }
        }

        return res.status(200).json({
            message: "Excel import completed",

            totalRows:
                report.imported +
                report.updated +
                report.skipped,

            imported: report.imported,
            updated: report.updated,
            skipped: report.skipped,

            details: report.details,
        });
    } catch (error) {
        console.error("Manual Excel Import Error:", error);

        return res.status(500).json({
            message: "Unable to import Excel orders",
        });
    }
};




















// import {
//     ManualShopifyOrder,
//     ManualShopsyOrder,
//     ManualAmazonOrder,
//     ManualFBAOrder,
//     ManualFlipkartOrder,
//     ManualMyntraOrder,
//     ManualMeeshoOrder,
//     ManualAjioOrder,
//     ManualJioMartOrder,
//     ManualOfflineOrder,
// } from "../models/manual/ManualOrderModels.js";


// import * as XLSX from "xlsx";

// // Platform-to-model mapping
// const platformModels = {
//     Shopify: ManualShopifyOrder,
//     Shopsy: ManualShopsyOrder,
//     Amazon: ManualAmazonOrder,
//     FBA: ManualFBAOrder,
//     Flipkart: ManualFlipkartOrder,
//     Myntra: ManualMyntraOrder,
//     Meesho: ManualMeeshoOrder,
//     Ajio: ManualAjioOrder,
//     JioMart: ManualJioMartOrder,
//     Offline: ManualOfflineOrder,
// };

// // Validate MongoDB ObjectId
// const isValidOrderId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

// // CREATE MANUAL ORDER
// export const createManualOrder = async (req, res) => {
//     try {
//         const {
//             platform,
//             orderId,
//             orderDate,
//             executiveName,
//             customerName,
//             items,
//             shippingCharge = 0,
//             discountAmount = 0,
//             taxAmount = 0,
//         } = req.body;

//         const OrderModel = platformModels[platform];

//         if (!OrderModel) {
//             return res.status(400).json({
//                 message: "Invalid marketplace platform",
//             });
//         }

//         // Validate required fields
//         if (
//             typeof orderId !== "string" ||
//             !orderId.trim() ||
//             typeof executiveName !== "string" ||
//             !executiveName.trim() ||
//             typeof customerName !== "string" ||
//             !customerName.trim() ||
//             !orderDate ||
//             !Array.isArray(items) ||
//             items.length === 0
//         ) {
//             return res.status(400).json({
//                 message: "Please provide all required order details",
//             });
//         }

//         // Validate order date
//         const parsedOrderDate = new Date(orderDate);

//         if (Number.isNaN(parsedOrderDate.getTime())) {
//             return res.status(400).json({
//                 message: "Invalid order date",
//             });
//         }

//         // Validate amounts
//         const shipping = Number(shippingCharge);
//         const discount = Number(discountAmount);
//         const tax = Number(taxAmount);

//         if (
//             ![shipping, discount, tax].every(
//                 (value) => Number.isFinite(value) && value >= 0
//             )
//         ) {
//             return res.status(400).json({
//                 message: "Invalid shipping, discount or tax amount",
//             });
//         }

//         // Validate products and calculate subtotal
//         let subtotal = 0;
//         const validatedItems = [];

//         for (const item of items) {
//             if (!item || typeof item !== "object") {
//                 return res.status(400).json({
//                     message: "Invalid product details",
//                 });
//             }

//             const quantity = Number(item.quantity);
//             const unitPrice = Number(item.unitPrice);
//             const itemTotal = Number(item.itemTotal);

//             if (
//                 typeof item.productName !== "string" ||
//                 !item.productName.trim() ||
//                 !Number.isInteger(quantity) ||
//                 quantity < 1 ||
//                 !Number.isFinite(unitPrice) ||
//                 unitPrice < 0 ||
//                 !Number.isFinite(itemTotal) ||
//                 itemTotal < 0
//             ) {
//                 return res.status(400).json({
//                     message: "Invalid product details",
//                 });
//             }

//             subtotal += itemTotal;

//             validatedItems.push({
//                 productName: item.productName.trim(),
//                 sku: item.sku || "",
//                 variant: item.variant || "",
//                 quantity,
//                 unitPrice,
//                 itemTotal,
//             });
//         }

//         // Calculate final amount on backend
//         const amount = Math.max(
//             0,
//             Number((subtotal + shipping + tax - discount).toFixed(2))
//         );

//         // Check duplicate order ID in this marketplace
//         const existingOrder = await OrderModel.findOne({
//             orderId: orderId.trim(),
//         });

//         if (existingOrder) {
//             return res.status(409).json({
//                 message: "This marketplace order ID already exists",
//             });
//         }

//         // Create order
//         const newOrder = await OrderModel.create({
//             platform,
//             orderId: orderId.trim(),
//             orderDate: parsedOrderDate,
//             executiveName: executiveName.trim(),
//             customerName: customerName.trim(),

//             customerPhone: req.body.customerPhone,
//             customerEmail: req.body.customerEmail,
//             customerAddress: req.body.customerAddress,
//             city: req.body.city,
//             state: req.body.state,
//             pincode: req.body.pincode,
//             country: req.body.country,

//             orderStatus: req.body.orderStatus,
//             paymentMethod: req.body.paymentMethod,
//             paymentStatus: req.body.paymentStatus,

//             courierPartner: req.body.courierPartner,
//             trackingId: req.body.trackingId,
//             awbNumber: req.body.awbNumber,
//             trackingUrl: req.body.trackingUrl,

//             shippingCharge: shipping,
//             discountAmount: discount,
//             taxAmount: tax,
//             amount,

//             items: validatedItems,

//             notes: req.body.notes,
//             verificationStatus: "pending",
//         });

//         return res.status(201).json({
//             message: "Manual order saved successfully",
//             order: newOrder,
//         });

//     } catch (error) {
//         console.error("Manual Order Creation Error:", error);

//         if (error.code === 11000) {
//             return res.status(409).json({
//                 message: "This marketplace order ID already exists",
//             });
//         }

//         return res.status(500).json({
//             message: "Unable to save manual order",
//         });
//     }
// };

// // GET MANUAL ORDERS
// export const getManualOrders = async (req, res) => {
//     try {
//         const { platform } = req.query;

//         // Fetch selected marketplace
//         if (platform) {
//             const OrderModel = platformModels[platform];

//             if (!OrderModel) {
//                 return res.status(400).json({
//                     message: "Invalid marketplace platform",
//                 });
//             }

//             const orders = await OrderModel.find()
//                 .sort({ createdAt: -1 })
//                 .lean();

//             return res.status(200).json({
//                 count: orders.length,
//                 orders,
//             });
//         }

//         // Fetch all six marketplace collections
//         const results = await Promise.all(
//             Object.values(platformModels).map((OrderModel) =>
//                 OrderModel.find()
//                     .sort({ createdAt: -1 })
//                     .lean()
//             )
//         );

//         const orders = results
//             .flat()
//             .sort(
//                 (a, b) =>
//                     new Date(b.createdAt) - new Date(a.createdAt)
//             );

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

// // UPDATE MANUAL ORDER
// export const updateManualOrder = async (req, res) => {
//     try {
//         const { platform, id } = req.params;

//         // Validate MongoDB ID
//         if (!isValidOrderId(id)) {
//             return res.status(400).json({
//                 message: "Invalid manual order ID",
//             });
//         }

//         const OrderModel = platformModels[platform];

//         if (!OrderModel) {
//             return res.status(400).json({
//                 message: "Invalid marketplace platform",
//             });
//         }

//         const order = await OrderModel.findById(id);

//         if (!order) {
//             return res.status(404).json({
//                 message: "Manual order not found",
//             });
//         }

//         const {
//             orderId,
//             orderDate,
//             customerName,
//             items,
//             shippingCharge,
//             discountAmount,
//             taxAmount,
//         } = req.body;

//         // Update order ID and check duplicates
//         if (orderId !== undefined) {
//             if (
//                 typeof orderId !== "string" ||
//                 !orderId.trim()
//             ) {
//                 return res.status(400).json({
//                     message: "Order ID is required",
//                 });
//             }

//             const duplicate = await OrderModel.findOne({
//                 orderId: orderId.trim(),
//                 _id: { $ne: id },
//             });

//             if (duplicate) {
//                 return res.status(409).json({
//                     message: "This marketplace order ID already exists",
//                 });
//             }

//             order.orderId = orderId.trim();
//         }

//         // Update order date
//         if (orderDate !== undefined) {
//             const parsedDate = new Date(orderDate);

//             if (Number.isNaN(parsedDate.getTime())) {
//                 return res.status(400).json({
//                     message: "Invalid order date",
//                 });
//             }

//             order.orderDate = parsedDate;
//         }

//         // Update customer name
//         if (customerName !== undefined) {
//             if (
//                 typeof customerName !== "string" ||
//                 !customerName.trim()
//             ) {
//                 return res.status(400).json({
//                     message: "Customer name is required",
//                 });
//             }

//             order.customerName = customerName.trim();
//         }


//         // Update executive name
//         if (req.body.executiveName !== undefined) {
//             if (
//                 typeof req.body.executiveName !== "string" ||
//                 !req.body.executiveName.trim()
//             ) {
//                 return res.status(400).json({
//                     message: "Executive name is required",
//                 });
//             }

//             order.executiveName = req.body.executiveName.trim();
//         }

//         // Update other text fields
//         const textFields = [
//             "customerPhone",
//             "customerEmail",
//             "customerAddress",
//             "city",
//             "state",
//             "pincode",
//             "country",
//             "orderStatus",
//             "executiveName",
//             "paymentMethod",
//             "paymentStatus",
//             "courierPartner",
//             "trackingId",
//             "awbNumber",
//             "trackingUrl",
//             "notes",
//         ];

//         textFields.forEach((field) => {
//             if (req.body[field] !== undefined) {
//                 order[field] = req.body[field];
//             }
//         });

//         // Update products
//         if (items !== undefined) {
//             if (!Array.isArray(items) || items.length === 0) {
//                 return res.status(400).json({
//                     message: "At least one product is required",
//                 });
//             }

//             const validatedItems = [];

//             for (const item of items) {
//                 if (!item || typeof item !== "object") {
//                     return res.status(400).json({
//                         message: "Invalid product details",
//                     });
//                 }

//                 const quantity = Number(item.quantity);
//                 const unitPrice = Number(item.unitPrice);
//                 const itemTotal = Number(item.itemTotal);

//                 if (
//                     typeof item.productName !== "string" ||
//                     !item.productName.trim() ||
//                     !Number.isInteger(quantity) ||
//                     quantity < 1 ||
//                     !Number.isFinite(unitPrice) ||
//                     unitPrice < 0 ||
//                     !Number.isFinite(itemTotal) ||
//                     itemTotal < 0
//                 ) {
//                     return res.status(400).json({
//                         message: "Invalid product details",
//                     });
//                 }

//                 validatedItems.push({
//                     productName: item.productName.trim(),
//                     sku: item.sku || "",
//                     variant: item.variant || "",
//                     quantity,
//                     unitPrice,
//                     itemTotal,
//                 });
//             }

//             order.items = validatedItems;
//         }

//         // Validate and update shipping, discount and tax
//         const amountFields = [
//             ["shippingCharge", shippingCharge],
//             ["discountAmount", discountAmount],
//             ["taxAmount", taxAmount],
//         ];

//         for (const [field, value] of amountFields) {
//             if (value !== undefined) {
//                 const parsedValue = Number(value);

//                 if (
//                     !Number.isFinite(parsedValue) ||
//                     parsedValue < 0
//                 ) {
//                     return res.status(400).json({
//                         message: `Invalid ${field}`,
//                     });
//                 }

//                 order[field] = parsedValue;
//             }
//         }

//         // Recalculate final amount using itemTotal
//         const subtotal = order.items.reduce(
//             (total, item) =>
//                 total + Number(item.itemTotal || 0),
//             0
//         );

//         order.amount = Math.max(
//             0,
//             Number((
//                 subtotal +
//                 Number(order.shippingCharge || 0) +
//                 Number(order.taxAmount || 0) -
//                 Number(order.discountAmount || 0)
//             ).toFixed(2))
//         );

//         const updatedOrder = await order.save();

//         return res.status(200).json({
//             message: "Manual order updated successfully",
//             order: updatedOrder,
//         });

//     } catch (error) {
//         console.error("Update manual order error:", error);

//         return res.status(500).json({
//             message: "Unable to update manual order",
//         });
//     }
// };

// // DELETE MANUAL ORDER
// export const deleteManualOrder = async (req, res) => {
//     try {
//         const { platform, id } = req.params;

//         // Validate MongoDB ID
//         if (!isValidOrderId(id)) {
//             return res.status(400).json({
//                 message: "Invalid manual order ID",
//             });
//         }

//         const OrderModel = platformModels[platform];

//         if (!OrderModel) {
//             return res.status(400).json({
//                 message: "Invalid marketplace platform",
//             });
//         }

//         const deletedOrder = await OrderModel.findByIdAndDelete(id);

//         if (!deletedOrder) {
//             return res.status(404).json({
//                 message: "Manual order not found",
//             });
//         }

//         return res.status(200).json({
//             message: "Manual order deleted successfully",
//         });

//     } catch (error) {
//         console.error("Delete manual order error:", error);

//         return res.status(500).json({
//             message: "Unable to delete manual order",
//         });
//     }
// };




// // Convert Excel date values into JavaScript Date

// const parseExcelDate = (value) => {
//     if (!value) return null;

//     if (value instanceof Date && !isNaN(value.getTime())) {
//         return value;
//     }

//     if (typeof value === "number") {
//         const parsed = XLSX.SSF.parse_date_code(value);

//         if (!parsed) return null;

//         return new Date(
//             parsed.y,
//             parsed.m - 1,
//             parsed.d
//         );
//     }

//     const dateString = String(value).trim();

//     const match = dateString.match(
//         /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/
//     );

//     if (match) {
//         const day = Number(match[1]);
//         const month = Number(match[2]);
//         const year = Number(match[3]);

//         const date = new Date(year, month - 1, day);

//         if (
//             date.getFullYear() !== year ||
//             date.getMonth() !== month - 1 ||
//             date.getDate() !== day
//         ) {
//             return null;
//         }

//         return date;
//     }

//     return null;
// };


// // Convert Excel price values into numbers
// const parseExcelNumber = (value) => {
//     if (typeof value === "number") {
//         return Number.isFinite(value) ? value : null;
//     }

//     const parsed = Number(
//         String(value ?? "").replace(/,/g, "").trim()
//     );

//     return Number.isFinite(parsed) ? parsed : null;
// };

// // IMPORT OFFLINE ORDERS FROM EXCEL

// export const importOfflineOrders = async (req, res) => {
//     try {
//         if (!req.file) {
//             return res.status(400).json({
//                 message: "Please select an Excel or CSV file",
//             });
//         }

//         const workbook = XLSX.read(req.file.buffer, {
//             type: "buffer",
//             cellDates: true,
//         });

//         const sheet = workbook.Sheets[workbook.SheetNames[0]];

//         if (!sheet) {
//             return res.status(400).json({
//                 message: "First worksheet is empty",
//             });
//         }

//         const rows = XLSX.utils.sheet_to_json(sheet, {
//             header: 1,
//             defval: "",
//             raw: true,
//         });

//         if (rows.length < 2) {
//             return res.status(400).json({
//                 message: "No order records found",
//             });
//         }

//         // Normalize all headers

//         // Normalize Excel headings
//         const normalizeHeader = (value) =>
//             String(value ?? "")
//                 .trim()
//                 .toUpperCase()
//                 .replace(/[\s_-]+/g, "");

//         const headers = rows[0].map(normalizeHeader);

//         // Find a column using one or more accepted heading names
//         const column = (...names) => {
//             const acceptedNames = names.map(normalizeHeader);

//             return headers.findIndex((header) =>
//                 acceptedNames.includes(header)
//             );
//         };



//         const requiredColumns = [
//             { label: "DATE", aliases: ["DATE"] },
//             { label: "ORDER ID", aliases: ["ORDER-ID", "Order ID"] },

//             { label: "CUSTOMER NAME", aliases: ["CUSTOMER NAME", "Customer Name"] },
//             { label: "PRODUCTS", aliases: ["PRODUCTS", "PRODUCT"] },
//             { label: "PRICE", aliases: ["PRICE"] },
//         ];

//         const missingColumns = requiredColumns
//             .filter((item) => column(...item.aliases) === -1)
//             .map((item) => item.label);

//         if (missingColumns.length) {
//             return res.status(400).json({
//                 message: "Missing Excel columns",
//                 missingColumns,
//             });
//         }


//         const getValue = (row, ...names) => {
//             const index = column(...names);
//             return index === -1 ? "" : row[index];
//         };

//         let currentDate = null;

//         const report = {
//             imported: 0,
//             skipped: 0,
//             details: [],
//         };

//         const seenOrderIds = new Set();

//         // Process every non-empty data row
//         for (let i = 1; i < rows.length; i++) {
//             const row = rows[i];
//             const excelRow = i + 1;

//             // Ignore completely blank rows
//             if (!row.some((value) => String(value).trim())) {
//                 continue;
//             }

//             const dateValue = getValue(row, "DATE");

//             if (dateValue !== "") {
//                 currentDate = parseExcelDate(dateValue);
//             }

//             const orderId = String(
//                 getValue(row, "ORDER-ID", "Order ID")
//             ).trim();

//             const executiveName = String(
//                 getValue(row, "EXECUTIVE", "Executive")
//             ).trim();

//             const excelChannel = String(
//                 getValue(row, "Channel", "Platform") || ""
//             ).trim().toUpperCase();

//             const platformMap = {
//                 WEBSITE: "Shopify",
//                 MYNTRA: "Myntra",
//                 FLIPKART: "Flipkart",
//                 "AMAZON FBA": "FBA",
//             };

//             const platform = platformMap[excelChannel] || excelChannel || "Offline";

//             const customerName = String(
//                 getValue(row, "CUSTOMER NAME")
//             ).trim();

//             const productName = String(
//                 getValue(row, "PRODUCTS", "Product")
//             ).trim();

//             const price = parseExcelNumber(
//                 getValue(row, "PRICE")
//             );

//             const shippingCharge =
//                 parseExcelNumber(
//                     getValue(row, "SHIPPING CHARGES")
//                 ) ?? 0;

//             // Validate required fields
//             let reason = "";

//             if (!orderId) {
//                 reason = "Missing Order ID";
//             } else if (!customerName) {
//                 reason = "Missing Customer Name";
//             } else if (!productName) {
//                 reason = "Missing Product Name";
//             } else if (!currentDate) {
//                 reason = "Missing or invalid date (DD/MM/YYYY)";
//             } else if (price === null || price < 0) {
//                 reason = "Missing or invalid price";
//             } else if (shippingCharge < 0) {
//                 reason = "Invalid shipping charge";
//             }

//             if (reason) {
//                 report.skipped++;
//                 report.details.push({
//                     row: excelRow,
//                     orderId,
//                     status: "Skipped",
//                     reason,
//                 });
//                 continue;
//             }

//             // Duplicate check within this upload
//             if (seenOrderIds.has(orderId)) {
//                 report.skipped++;
//                 report.details.push({
//                     row: excelRow,
//                     orderId,
//                     status: "Skipped",
//                     reason: "Duplicate Order ID in uploaded file",
//                 });
//                 continue;
//             }

//             seenOrderIds.add(orderId);

//             // Duplicate check only in Offline collection
//             const existingOrder = await OrderModel.findOne({
//     orderId,
// });

//             if (existingOrder) {
//                 report.skipped++;
//                 report.details.push({
//                     row: excelRow,
//                     orderId,
//                     status: "Skipped",
//                     reason: "Order ID already exists in Offline orders",
//                 });
//                 continue;
//             }

//             const paymentMethod = String(
//                 getValue(row, "PAYMENT") || ""
//             ).trim().toUpperCase();

//             const paymentStatus =
//                 paymentMethod === "PREPAID" ? "Paid" :
//                     paymentMethod === "COD" ? "Pending" : "";

//             try {
//                 await ManualOfflineOrder.create({
//                     platform: platform,
//                     orderId,
//                     executiveName,
//                     orderDate: currentDate,
//                     customerName,

//                     customerAddress: String(
//                         getValue(row, "LOCATION") || ""
//                     ).trim(),

//                     customerPhone: String(
//                         getValue(row, "CONTACT") || ""
//                     ).trim(),

//                     items: [
//                         {
//                             productName,
//                             quantity: 1,
//                             unitPrice: price,
//                             itemTotal: price,
//                         },
//                     ],

//                     amount: price + shippingCharge,
//                     shippingCharge,

//                     paymentMethod,
//                     paymentStatus,

//                     // Keep order status empty
//                     orderStatus: "",

//                     awbNumber: String(
//                         getValue(row, "AWB") || ""
//                     ).trim(),

//                     courierPartner: String(
//                         getValue(row, "SERVICE") || ""
//                     ).trim(),

//                     verificationStatus: "pending",
//                 });

//                 report.imported++;

//                 report.details.push({
//                     row: excelRow,
//                     orderId,
//                     status: "Imported",
//                     reason: "Successfully imported",
//                 });

//             } catch (error) {
//                 report.skipped++;

//                 report.details.push({
//                     row: excelRow,
//                     orderId,
//                     status: "Skipped",
//                     reason:
//                         error.code === 11000
//                             ? "Duplicate Order ID in Offline orders"
//                             : error.message,
//                 });
//             }
//         }

//         return res.status(200).json({
//             message: "Excel import completed",
//             totalRows: report.imported + report.skipped,
//             imported: report.imported,
//             skipped: report.skipped,
//             details: report.details,
//         });

//     } catch (error) {
//         console.error("Offline Excel Import Error:", error);

//         return res.status(500).json({
//             message: "Unable to import Excel orders",
//         });
//     }
// };















// import {
//     ManualShopifyOrder,
//     ManualAmazonOrder,
//     ManualFlipkartOrder,
//     ManualMyntraOrder,
//     ManualMeeshoOrder,
//     ManualAjioOrder,
// } from "../models/manual/ManualOrderModels.js";

// // Platform-to-model mapping
// const platformModels = {
//     Shopify: ManualShopifyOrder,
//     Amazon: ManualAmazonOrder,
//     Flipkart: ManualFlipkartOrder,
//     Myntra: ManualMyntraOrder,
//     Meesho: ManualMeeshoOrder,
//     Ajio: ManualAjioOrder,
// };

// // CREATE MANUAL ORDER

// export const createManualOrder = async (req, res) => {
//     try {
//         const {
//             platform,
//             orderId,
//             orderDate,
//             customerName,
//             items,
//             shippingCharge = 0,
//             discountAmount = 0,
//             taxAmount = 0,
//         } = req.body;

//         // 1. Validate platform
//         const OrderModel = platformModels[platform];

//         if (!OrderModel) {
//             return res.status(400).json({
//                 message: "Invalid marketplace platform",
//             });
//         }

//         // 2. Validate required fields
//         if (
//             !orderId?.trim() ||
//             !customerName?.trim() ||
//             !orderDate ||
//             !Array.isArray(items) ||
//             items.length === 0
//         ) {
//             return res.status(400).json({
//                 message: "Please provide all required order details",
//             });
//         }

//         // 3. Validate order date
//         const parsedOrderDate = new Date(orderDate);

//         if (Number.isNaN(parsedOrderDate.getTime())) {
//             return res.status(400).json({
//                 message: "Invalid order date",
//             });
//         }

//         // 4. Validate amounts
//         const shipping = Number(shippingCharge);
//         const discount = Number(discountAmount);
//         const tax = Number(taxAmount);

//         if (
//             ![shipping, discount, tax].every(
//                 (value) => Number.isFinite(value) && value >= 0
//             )
//         ) {
//             return res.status(400).json({
//                 message: "Invalid shipping, discount or tax amount",
//             });
//         }

//         // 5. Validate products and calculate subtotal
//         let subtotal = 0;

//         const validatedItems = [];

//         for (const item of items) {
//             const quantity = Number(item.quantity);
//             const unitPrice = Number(item.unitPrice);
//             const itemTotal = Number(item.itemTotal);

//             if (
//                 !item.productName?.trim() ||
//                 !Number.isInteger(quantity) ||
//                 quantity < 1 ||
//                 !Number.isFinite(unitPrice) ||
//                 unitPrice < 0 ||
//                 !Number.isFinite(itemTotal) ||
//                 itemTotal < 0
//             ) {
//                 return res.status(400).json({
//                     message: "Invalid product details",
//                 });
//             }

//             subtotal += itemTotal;

//             validatedItems.push({
//                 productName: item.productName.trim(),
//                 sku: item.sku || "",
//                 variant: item.variant || "",
//                 quantity,
//                 unitPrice,
//                 itemTotal,
//             });
//         }

//         // 6. Calculate final amount on backend
//         const amount = Math.max(
//             0,
//             Number((subtotal + shipping + tax - discount).toFixed(2))
//         );

//         // 7. Check duplicate order ID in this marketplace
//         const existingOrder = await OrderModel.findOne({
//             orderId: orderId.trim(),
//         });

//         if (existingOrder) {
//             return res.status(409).json({
//                 message: "This marketplace order ID already exists",
//             });
//         }

//         // 8. Create order
//         const newOrder = await OrderModel.create({
//             platform,
//             orderId: orderId.trim(),
//             orderDate: parsedOrderDate,
//             customerName: customerName.trim(),

//             customerPhone: req.body.customerPhone,
//             customerEmail: req.body.customerEmail,
//             customerAddress: req.body.customerAddress,
//             city: req.body.city,
//             state: req.body.state,
//             pincode: req.body.pincode,
//             country: req.body.country,

//             orderStatus: req.body.orderStatus,
//             paymentMethod: req.body.paymentMethod,
//             paymentStatus: req.body.paymentStatus,

//             courierPartner: req.body.courierPartner,
//             trackingId: req.body.trackingId,
//             awbNumber: req.body.awbNumber,
//             trackingUrl: req.body.trackingUrl,

//             shippingCharge: shipping,
//             discountAmount: discount,
//             taxAmount: tax,
//             amount,

//             items: validatedItems,

//             notes: req.body.notes,


//             verificationStatus: "pending",
//         });

//         return res.status(201).json({
//             message: "Manual order saved successfully",
//             order: newOrder,
//         });

//     } catch (error) {
//         console.error("Manual Order Creation Error:", error);

//         if (error.code === 11000) {
//             return res.status(409).json({
//                 message: "This marketplace order ID already exists",
//             });
//         }

//         return res.status(500).json({
//             message: "Unable to save manual order",
//         });
//     }
// };


// // GET MANUAL ORDERS BY PLATFORM
// // export const getManualOrders = async (req, res) => {
// //     try {
// //         const { platform } = req.query;

// //         const OrderModel = platformModels[platform];

// //         if (!OrderModel) {
// //             return res.status(400).json({
// //                 message: "Please select a valid platform",
// //             });
// //         }

// //         const orders = await OrderModel.find()

// //             .sort({ createdAt: -1 });

// //         return res.status(200).json({
// //             count: orders.length,
// //             orders,
// //         });

// //     } catch (error) {
// //         console.error("Get manual orders error:", error);

// //         return res.status(500).json({
// //             message: "Failed to fetch manual orders",
// //         });
// //     }
// // };



// // export const getManualOrders = async (req, res) => {
// //     try {
// //         const { platform } = req.query;

// //         const OrderModel = platformModels[platform];

// //         if (!OrderModel) {
// //             return res.status(400).json({
// //                 message: "Please select a valid platform",
// //             });
// //         }

// //         const orders = await OrderModel.find()
// //             .sort({ createdAt: -1 });

// //         return res.status(200).json({
// //             count: orders.length,
// //             orders,
// //         });

// //     } catch (error) {
// //         console.error("Get manual orders error:", error);

// //         return res.status(500).json({
// //             message: "Failed to fetch manual orders",
// //         });
// //     }
// // };



// export const getManualOrders = async (req, res) => {
//     try {
//         const { platform } = req.query;

//         // If a platform is selected, fetch only that collection
//         if (platform) {
//             const OrderModel = platformModels[platform];

//             if (!OrderModel) {
//                 return res.status(400).json({
//                     message: "Invalid marketplace platform",
//                 });
//             }

//             const orders = await OrderModel.find()
//                 .sort({ createdAt: -1 })
//                 .lean();

//             return res.status(200).json({
//                 count: orders.length,
//                 orders,
//             });
//         }

//         // If no platform is selected, fetch all six collections
//         const results = await Promise.all(
//             Object.values(platformModels).map((OrderModel) =>
//                 OrderModel.find().sort({ createdAt: -1 }).lean()
//             )
//         );

//         const orders = results
//             .flat()
//             .sort(
//                 (a, b) =>
//                     new Date(b.createdAt) - new Date(a.createdAt)
//             );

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






// export const updateManualOrder = async (req, res) => {
//     try {
//         const { platform, id } = req.params;
//         const OrderModel = platformModels[platform];

//         if (!OrderModel) {
//             return res.status(400).json({
//                 message: "Invalid marketplace platform",
//             });
//         }

//         const order = await OrderModel.findById(id);

//         if (!order) {
//             return res.status(404).json({
//                 message: "Manual order not found",
//             });
//         }

//         const {
//             orderId,
//             orderDate,
//             customerName,
//             items,
//             shippingCharge,
//             discountAmount,
//             taxAmount,
//         } = req.body;

//         if (orderId !== undefined) {
//             if (typeof orderId !== "string" || !orderId.trim()) {
//                 return res.status(400).json({
//                     message: "Order ID is required",
//                 });
//             }

//             const duplicate = await OrderModel.findOne({
//                 orderId: orderId.trim(),
//                 _id: { $ne: id },
//             });

//             if (duplicate) {
//                 return res.status(409).json({
//                     message: "This marketplace order ID already exists",
//                 });
//             }

//             order.orderId = orderId.trim();
//         }

//         const duplicate = await OrderModel.findOne({
//             orderId: orderId.trim(),
//             _id: { $ne: id },
//         });

//         if (duplicate) {
//             return res.status(409).json({
//                 message: "This marketplace order ID already exists",
//             });
//         }

//         order.orderId = orderId.trim();
//     }

//         if (orderDate !== undefined) {
//         const parsedDate = new Date(orderDate);

//         if (Number.isNaN(parsedDate.getTime())) {
//             return res.status(400).json({
//                 message: "Invalid order date",
//             });
//         }

//         order.orderDate = parsedDate;
//     }

//     if (customerName !== undefined) {
//         if (!customerName.trim()) {
//             return res.status(400).json({
//                 message: "Customer name is required",
//             });
//         }

//         order.customerName = customerName.trim();
//     }

//     const textFields = [
//         "customerPhone",
//         "customerEmail",
//         "customerAddress",
//         "city",
//         "state",
//         "pincode",
//         "country",
//         "orderStatus",
//         "paymentMethod",
//         "paymentStatus",
//         "courierPartner",
//         "trackingId",
//         "awbNumber",
//         "trackingUrl",
//         "notes",
//     ];

//     textFields.forEach((field) => {
//         if (req.body[field] !== undefined) {
//             order[field] = req.body[field];
//         }
//     });

//     if (items !== undefined) {
//         if (!Array.isArray(items) || items.length === 0) {
//             return res.status(400).json({
//                 message: "At least one product is required",
//             });
//         }

//         const validatedItems = [];

//         for (const item of items) {
//             if (!item || typeof item !== "object") {
//                 return res.status(400).json({
//                     message: "Invalid product details",
//                 });
//             }

//             const quantity = Number(item.quantity);
//             const unitPrice = Number(item.unitPrice);
//             const itemTotal = Number(item.itemTotal);

//             if (
//                 typeof item.productName !== "string" ||
//                 !item.productName.trim() ||
//                 !Number.isInteger(quantity) ||
//                 quantity < 1 ||
//                 !Number.isFinite(unitPrice) ||
//                 unitPrice < 0 ||
//                 !Number.isFinite(itemTotal) ||
//                 itemTotal < 0
//             ) {
//                 return res.status(400).json({
//                     message: "Invalid product details",
//                 });
//             }

//             validatedItems.push({
//                 productName: item.productName.trim(),
//                 sku: item.sku || "",
//                 variant: item.variant || "",
//                 quantity,
//                 unitPrice,
//                 itemTotal,
//             });
//         }

//         order.items = validatedItems;
//     }

//     const amountFields = [
//         ["shippingCharge", shippingCharge],
//         ["discountAmount", discountAmount],
//         ["taxAmount", taxAmount],
//     ];

//     for (const [field, value] of amountFields) {
//         if (value !== undefined) {
//             const parsedValue = Number(value);

//             if (!Number.isFinite(parsedValue) || parsedValue < 0) {
//                 return res.status(400).json({
//                     message: `Invalid ${field}`,
//                 });
//             }

//             order[field] = parsedValue;
//         }
//     }

//     const subtotal = order.items.reduce(
//         (total, item) => total + Number(item.itemTotal || 0),
//         0
//     );

//     order.amount = Math.max(
//         0,
//         Number((
//             subtotal +
//             Number(order.shippingCharge || 0) +
//             Number(order.taxAmount || 0) -
//             Number(order.discountAmount || 0)
//         ).toFixed(2))
//     );

//     const updatedOrder = await order.save();

//     return res.status(200).json({
//         message: "Manual order updated successfully",
//         order: updatedOrder,
//     });

// } catch (error) {
//     console.error("Update manual order error:", error);

//     return res.status(500).json({
//         message: "Unable to update manual order",
//     });
// }
// };





// export const deleteManualOrder = async (req, res) => {
//     try {
//         const { platform, id } = req.params;

//         const OrderModel = platformModels[platform];

//         if (!OrderModel) {
//             return res.status(400).json({
//                 message: "Invalid marketplace platform",
//             });
//         }

//         const deletedOrder = await OrderModel.findByIdAndDelete(id);

//         if (!deletedOrder) {
//             return res.status(404).json({
//                 message: "Manual order not found",
//             });
//         }

//         return res.status(200).json({
//             message: "Manual order deleted successfully",
//         });

//     } catch (error) {
//         console.error("Delete manual order error:", error);

//         return res.status(500).json({
//             message: "Unable to delete manual order",
//         });
//     }
// };
