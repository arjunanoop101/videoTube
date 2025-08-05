import jwt from "jsonwebtoken";
import userModel from "../models/user.models.js";

export const protect = async (req, res, next) => {
  const token = req.cookies.token;
  //   console.log("token", token);
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // console.log("decoded token", decoded);
    req.user = await userModel.findById(decoded.id).select("-password");
    // console.log("user", req.user);
    if (!req.user) return res.status(401).json({ message: "User not found" });
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
