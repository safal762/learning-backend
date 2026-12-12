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
likeRouter.route("/comment/:commentId").post(authMiddleware, toggleCommentLike);
likeRouter.route("/tweet/:tweetId").post(authMiddleware, toggleTweetLike);
likeRouter.route("/video/:videoId").post(authMiddleware, toggleVideoLike);
likeRouter.route("/get-liked-videos").get(authMiddleware, getLikedVideos);


export default likeRouter