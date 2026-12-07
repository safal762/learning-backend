import { Router } from "express";
import {
  loginUser,
  registerUser,
  logoutUser,
  accessAndRefreshToken,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
const router = Router();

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
router.route("/refresh-token").post(accessAndRefreshToken)
export default router;
