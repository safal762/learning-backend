import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  getLikedVideos,
  toggleCommentLike,
  toggleTweetLike,
  toggleVideoLike,
} from "../controllers/like.controller";

const likeRouter = Router();

// secured router 
router.route("/comment/:commentId").post(authMiddleware, toggleCommentLike);
router.route("/tweet/:tweetId").post(authMiddleware, toggleTweetLike);
router.route("/video/:videoId").post(authMiddleware, toggleVideoLike);
router.route("/get-liked-videos").get(authMiddleware, getLikedVideos);


export default likeRouter