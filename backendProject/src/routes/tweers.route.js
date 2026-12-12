import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  createTweet,
  deleteTweet,
  updateTweet,
} from "../controllers/tweets.controller";
const tweetRouter = Router();

tweetRouter.route("/create-tweet").post(authMiddleware, createTweet);
tweetRouter.route("/get-user-tweets").get(authMiddleware, getUserTweets);
tweetRouter.route("/update-tweet/:tweetId").patch(authMiddleware, updateTweet);
tweetRouter
  .route("/delete-tweet/:tweetId")
  .delete(authMiddleware, deleteTweet);

export { tweetRouter };
