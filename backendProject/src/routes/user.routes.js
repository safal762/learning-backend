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

router.route("/register").post(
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

router.route("/login").post(loginUser);

// secured routes

router.route("/logout").post(authMiddleware, logoutUser);
router.route("/refresh-token").post(accessAndRefreshToken);
router.route("/change-passowrd").post(authMiddleware, changePassword);
router.route("/current-user").get(authMiddleware, getCurrentUser);
router.route("/updateUser-info").patch(authMiddleware, updateUserInfo);
router
  .route("/update-avatar")
  .patch(authMiddleware, upload.single("avatar"), updateAvatar);
router
  .route("/updateCover-Image")
  .patch(authMiddleware, upload.single("coverImage"), updateCoverImage);
router
  .route("/channel/:username")
  .post(authMiddleware, subscriberAndSubscription); // here we are sending data from url so we use variable /:username both side name should be same
router.route("/watch-history").get(authMiddleware, getWatchHistory);

export default userRouter;
