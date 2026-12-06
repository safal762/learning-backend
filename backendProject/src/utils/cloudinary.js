import { v2 as cloudaniry } from "cloudinary";
import fs, { fstatSync } from "fs"; // this is the file management sysytem provided from node

cloudaniry.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_SECRET_KEY,
});

const fileUpload = async (localFileUrl) => {
  // localfile url is the local url of the file uploded
  try {
    if (!localFileUrl) return null;
    const file = await cloudaniry.uploader.upload(localFileUrl, {
      // uploads files to cloudinary
      resource_type: "auto",
    });
    // console.log(file.url);
    // console.log(file)
    fs.unlinkSync(localFileUrl)
    return file;
  } catch (error) {
    fs.unlinkSync(localFileUrl); // deletes the local file from your server's filesystem
    console.log("problem in file upload");
  }
};

export { fileUpload };
