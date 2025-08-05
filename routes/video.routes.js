import express from "express";
import { protect } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";
import {
  getAllVideos,
  getVideoById,
  likeVideo,
  unlikeVideo,
  uploadVideo,
} from "../controllers/video.controller.js";

const router = express.Router();

router.post(
  "/upload",
  protect,
  upload.fields([
    { name: "video", maxCount: 1 },
    { name: "thumbnail", maxCount: 1 },
  ]),
  uploadVideo
);

router.put("/:videoId/like", protect, likeVideo);
router.put("/:videoId/unlike", protect, unlikeVideo);
router.get("/", getAllVideos);
router.get("/:videoId", getVideoById);

export default router;
