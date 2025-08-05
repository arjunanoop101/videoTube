import cloudinary from "../config/cloudinary.js";
import videoModel from "../models/video.models.js";

export const uploadVideo = async (req, res) => {
  const { title, description } = req.body;
  const videFile = req.files?.video?.[0];
  const thumbnailFile = req.files?.thumbnail?.[0];

  if (!videFile || !thumbnailFile) {
    return res.status(400).json({ message: "Video and thumbnail required" });
  }

  const videoUpload = cloudinary.uploader.upload_stream(
    { resource_type: "video", folder: "videotube/videos" },
    async (error, videoResult) => {
      if (error)
        return res.status(500).json({ message: "Video upload failed", error });
      const thumbUpload = cloudinary.uploader.upload_stream(
        { foler: "videotube/thumbnails" },
        async (thumbErr, thumbResult) => {
          if (thumbErr)
            return res
              .status(500)
              .json({ message: "Thumbnail upload failed", thumbErr });

          const newVideo = await videoModel.create({
            title,
            description,
            videoUrl: videoResult.secure_url,
            thumbnailUrl: thumbResult.secure_url,
            duration: videoResult.duration.toFixed(0) + "s",
            owner: req.user._id,
          });

          res.status(201).json({ message: "Video uploaded", video: newVideo });
        }
      );
      thumbUpload.end(thumbnailFile.buffer);
    }
  );
  videoUpload.end(videFile.buffer);
};

export const likeVideo = async (req, res) => {
  const userId = req.user._id;
  const { videoId } = req.params;

  const video = await videoModel.findById(videoId);
  if (!video) return res.status(404).json({ message: "Video not found" });

  if (!video.likes.includes(userId)) {
    video.likes.push(userId);
    await video.save();
  }
  res.status(200).json({ message: "Video liked", likes: video.likes.length });
};

export const unlikeVideo = async (req, res) => {
  const userId = req.user._id;
  const { videoId } = req.params;

  const video = await videoModel.findById(videoId);
  if (!video) return res.status(400).json({ message: "Video not found" });

  video.likes = video.likes.filter((id) => id.toString() !== userId.toString());
  await video.save();

  res.status(200).json({ message: "Video unliked", likes: video.likes.length });
};

export const getAllVideos = async (req, res) => {
  try {
    const videos = await videoModel
      .find()
      .populate("owner", "username avatar")
      .sort({ createdAt: -1 });

    res.status(200).json(videos);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch videos" });
  }
};

export const getVideoById = async (req, res) => {
  const { videoId } = req.params;
  //   console.log(videoId);
  try {
    const video = await videoModel
      .findById(videoId)
      .populate("owner", "username avatar")
      .populate("comments.commentBy", "username avatar");

    console.log(video);
    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }
    res.status(200).json(video);
  } catch (error) {
    res.status(500).json({ message: "Error getting video" });
  }
};

export const incrementView = async (req, res) => {
  const { videoId } = req.params;

  const video = await videoModel.findByIdAndUpdate(
    videoId,
    {
      $inc: { views: 1 },
    },
    { new: true }
  );

  if (!video) {
    return res.status(404).json({ message: "Video not found" });
  }

  res
    .status(200)
    .json({ message: "View count incremented", views: video.views });
};

export const getPopularVideos = async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const videos = await videoModel
    .find({})
    .sort({ views: -1 })
    .limit(limit)
    .populate("owner", "username avatar");

  if (!videos) {
    return res.status(404).json({ message: "Failed to get videos" });
  }

  res.status(200).json(videos);
};
