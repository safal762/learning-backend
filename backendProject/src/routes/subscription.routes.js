import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  getAllVideos,
  getSubscribedChannels,
  getUserChannelSubscribers,
  toggleSubscription,
} from "../controllers/subscription.controller";
const subscriptionRouter = Router();

subscriptionRouter.route("/get-allvideos").get(authMiddleware, getAllVideos);
subscriptionRouter
  .route("/toggle-subscription/:channelId")
  .post(authMiddleware, toggleSubscription);
subscriptionRouter
  .route("/get-channel-subscribers")
  .get(authMiddleware, getUserChannelSubscribers);
subscriptionRouter
  .route("/get-subscribed-channels")
  .get(authMiddleware, getSubscribedChannels);

export { subscriptionRouter };
