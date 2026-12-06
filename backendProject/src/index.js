import connectDb from "./db/index.js";
import { app } from "./app.js";
connectDb() // in production grade when we connect the database then something is passed using the promises
  .then(() => {
    app.listen(process.env.PORT || 5000, () => {
      console.log(`app is listening at ${process.env.PORT}`);
    });
  })
  .catch((error) => {
    console.log("database connection error", error);
  });
