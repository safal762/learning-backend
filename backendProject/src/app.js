import express from "express";
import cookieparser from "cookie-parser";
import cors from "cors";
import { limit } from "./constants.js";

const app = express();

app.use(
  cors({
    origin: process.env.CORS_URL, // we will take the origin url from env and used * env which means request from any url is accepted
    // but it is not a good practice
  }),
);

app.use(express.json({ limit: limit })); // we can get the data in the json form so need to handel it // and limit is used to prevent the access data flow which crash the app

app.use(express.urlencoded({ limit: limit, extended: true })); // sending data from url is a special case we use space special characters and we can see that it is converted into % + or any other
// that is handeled by urlencoded

app.use(cookieparser());

// here the segration is performed to make the file  well sorted and easy
// router import
import userRouter from "./routes/user.routes.js";
import likeRouter from "./routes/like.routes.js";
import { commentRouter } from "./routes/comments.routes.js";
import { healthRoute } from "./routes/healthcheck.routes.js";
import { tweetRouter } from "./routes/tweers.route.js";
import { subscriptionRouter } from "./routes/subscription.routes.js";
import { videoRouter } from "./routes/video.routes.js";
import { playlistRouter } from "./routes/playlist.routes.js";
import { dashboardRoute } from "./routes/dashboard.routes.js";
// routes declaration

app.use("/api/v1/user", userRouter); // when we extract the Router from the express then we need to use the middleware // otherwise it is not needed
// here when user hit the url /user then middleware give control to user.routes.router router
// this the standarized url

app.use("/api/v1/like", likeRouter);
app.use("/api/v1/comment", commentRouter);
app.use("/api/v1/check", healthRoute);
app.use("/api/v1/tweet", tweetRouter);
app.use("/api/v1/subscription",subscriptionRouter)
app.use("/api/v1/video",videoRouter)
app.use("/api/v1/playlist",playlistRouter)
app.use("/api/v1/dashboard",dashboardRoute)
export { app };
