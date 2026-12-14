import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import {
  deleteVideo,
  getAllVideos,
  getVideoById,
  publishAVideo,
  togglePublishStatus,
  updateVideo,
} from "../controllers/video.controller";
import { upload } from "../middlewares/multer.middleware.js";
const videoRouter = Router();

videoRouter.route("/get-allvideos").get(authMiddleware, getAllVideos);
videoRouter.route("/publish-video").post(
  authMiddleware,
  upload.fields[
    ({
      name: "video",
      maxcount: 1,
    },
    {
      name: "thumbnail",
      maxcount: 1,
    })
  ],
  publishAVideo,
);
videoRouter.route("/get-videobyid/:videoId").get(authMiddleware, getVideoById);
videoRouter
  .route("/update-video/:videoId")
  .patch(authMiddleware, upload.single("video"), updateVideo);
videoRouter.route("/delete-video/:videoId").delete(authMiddleware, deleteVideo);
videoRouter
  .route("/toggle-publish/:videoId")
  .patch(authMiddleware, togglePublishStatus);

export { videoRouter };
