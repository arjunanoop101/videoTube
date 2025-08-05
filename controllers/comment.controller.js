import commentModels from "../models/comment.models.js";
import videoModels from "../models/video.models.js";

export const addComment = async (req, res) => {
  const { videoId } = req.params;
  const { text } = req.body;

  if (!text?.trim()) {
    return res.status(400, { message: "Comment text is required" });
  }

  const comment = await commentModels.create({
    video: videoId,
    commentBy: req.user._id,
    text,
  });

  await videoModels.findByIdAndUpdate(videoId, {
    $push: { comments: comment._id },
  });

  res.status(201).json(comment);
};

export const getCommentsByVideo = async (req, res) => {
  const { videoId } = req.params;

  const comments = await commentModels
    .find({ video: videoId })
    .populate("commentBy", "username avatar")
    .sort({ createdAt: -1 });

  res.status(200).json(comments);
};

export const deleteComment = async (req, res) => {
  const { commentId } = req.params;
  const userId = req.user._id;

  const comment = await commentModels.findById(commentId);

  if (!comment) {
    return res.status(404).json({ message: "Comment not found" });
  }

  if (
    comment.commentBy.toString() !== userId.toString() &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({ message: "Unauthorized to delete comment" });
  }

  await comment.deleteOne();

  res.status(200).json({ message: "Comment deleted successfully" });
};
