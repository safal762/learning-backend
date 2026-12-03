import multer from 'multer'


const storage = multer.diskStorage({
  destination: function (req, file, cb) { // cb is the callback function provided my multer
    cb(null, '../../public/temp')  // this is the file destination in server 
    // here cb sends destination // where the file will be saved // destination is send to muulter
  },
  filename: function (req, file, cb) {
     const uniqueName= `${Date.now()}-${file.originalname}`
      cb(null, uniqueName) // here cb sends multer the file name/url to save the file in the provided destination 
    
  }
})

export const upload = multer({ storage: storage })
// multer combines both the information and saves the file in the server 