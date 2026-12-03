
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "No token or invalid authorization format",
        });
    }

    try {
        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                message: "User not found",
            });
        }

        req.user = user;

        return next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        return res.status(401).json({
            message: "Not authorized",
        });
    }
};

export default protect;














// import jwt from "jsonwebtoken";
// import User from "../models/User.js";

// const protect = async (req, res, next) => {

//     let token;

//     if (

//         req.headers.authorization &&

//         req.headers.authorization.startsWith("Bearer")

//     ) {

//         try {

//             token = req.headers.authorization.split(" ")[1];

//             const decoded = jwt.verify(

//                 token,

//                 process.env.JWT_SECRET

//             );

//             req.user = await User.findById(
//                 decoded.id
//             ).select("-password");

//             next();

//         } catch (error) {

//             res.status(401).json({
//                 message: "Not authorized",
//             });

//         }

//     }

//     if (!token) {

//         res.status(401).json({
//             message: "No token",
//         });

//     }

// };

// export default protect;