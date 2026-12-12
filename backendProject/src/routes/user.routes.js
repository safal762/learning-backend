import { Router } from "express";
import {
  loginUser,
  registerUser,
  logoutUser,
  accessAndRefreshToken,
  changePassword,
  getCurrentUser,
  updateUserInfo,
  updateAvatar,
  updateCoverImage,
  subscriberAndSubscription,
  getWatchHistory,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
const userRouter = Router();

userRouter.route("/register").post(
  upload.fields([
    // here we are injecting the middleware for files
    {
      name: "avatar",
      maxCount: 1,
    },
    {
      name: "coverImage",
      maxCount: 1,
    },
  ]),
  registerUser,
);

userRouter.route("/login").post(loginUser);

// secured routes

userRouter.route("/logout").post(authMiddleware, logoutUser);
userRouter.route("/refresh-token").post(accessAndRefreshToken);
userRouter.route("/change-passowrd").post(authMiddleware, changePassword);
userRouter.route("/current-user").get(authMiddleware, getCurrentUser);
userRouter.route("/updateUser-info").patch(authMiddleware, updateUserInfo);
userRouter
  .route("/update-avatar")
  .patch(authMiddleware, upload.single("avatar"), updateAvatar);
userRouter
  .route("/updateCover-Image")
  .patch(authMiddleware, upload.single("coverImage"), updateCoverImage);
userRouter
  .route("/channel/:username")
  .post(authMiddleware, subscriberAndSubscription); // here we are sending data from url so we use variable /:username both side name should be same
userRouter.route("/watch-history").get(authMiddleware, getWatchHistory);

export default userRouter;
