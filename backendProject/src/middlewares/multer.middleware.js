import multer from "multer";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url); // gives the current file path
const __dirname = path.dirname(__filename); // gives the current directory/folder

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // cb is the callback function provided my multer
    cb(null, path.resolve(__dirname, "../../public/temp")); // this is the file destination in server
    // here cb sends destination // where the file will be saved // destination is send to muulter
    // path.resolve() takes the path you provide, interprets it, and converts it into a normalized absolute path.
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname); // here cb sends multer the file name/url to save the file in the provided destination
  },
});

export const upload = multer({ storage: storage });
// multer combines both the information and saves the file in the server
