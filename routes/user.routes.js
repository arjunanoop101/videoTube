import express from "express";
import { protect } from "../middlewares/auth.middleware.js";
import { getCurrentUser } from "../controllers/auth.controller.js";

const router = express.Router();

router.get("/me", protect, getCurrentUser);

export default router;
