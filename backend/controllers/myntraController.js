
import { importMyntraOrders } from "../services/myntraService.js";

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
