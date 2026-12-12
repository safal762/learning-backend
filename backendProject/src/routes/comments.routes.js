import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  addComment,
  deleteComment,
  getVideoComments,
  updateComment,
} from "../controllers/comments.controller";
const commentRouter = Router();

commentRouter
  .route("/video-comments/:videoId")
  .get(authMiddleware, getVideoComments);
commentRouter
  .route("/create-comments/:videoId")
  .post(authMiddleware, addComment);
commentRouter
  .route("/update-comment/:commentId")
  .patch(authMiddleware, updateComment);
commentRouter
  .route("/delete-comment/:commentId")
  .delete(authMiddleware, deleteComment);

export { commentRouter };
