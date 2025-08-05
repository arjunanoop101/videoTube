import express from "express";
import {
  getCurrentUser,
  registerUser,
} from "../controllers/auth.controller.js";
import { loginUser } from "../controllers/auth.controller.js";
const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", getCurrentUser);

export default router;
