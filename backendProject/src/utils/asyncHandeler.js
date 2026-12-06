// we are using this utils because we will use async and try catch block many time in code so we are making
// a utility of it

const asyncHandeler = (requestHandeler) => async (req, res, next) => {
  // here asyncHandler is a higerorder function // a higerorder function accepts the functin as parameter and exexutes another function
  try {
    return await requestHandeler(req, res, next); // here the next is use for middlewares if there are middleware in our code we have to use the next // next provides the flag which after completing one move to another
  } catch (err) {
    if (err.code === 11000) {
          return res.status(409).json({
            sucess: false,
            message: "User already exists"
          });
        }

        return res.status(err.statusCode || 500).json({
          sucess: false,
          message: err.message
        });
  }
};

export default asyncHandeler;

// const asyncHandeler =(requestHandeler)=>{
//     (req,res,next)=>{
//         Promise.resolve(requestHandeler(req,res,next)).catch(error=>console.log(error))
//     }
// }
