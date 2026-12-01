import mongoose from 'mongoose'
import { db_name } from '../constants.js'
const connectDb=async ()=>{
    try {
            const databaseConnection =await mongoose.connect(`${process.env.MONGODB_URI}/${db_name}`)  // after the connection it will send some respponse 
            console.log(databaseConnection.connection.host)
    } catch (error) {
        console.log('database connection error',error)
        process.exit(1)   // the process.exit will force the code to exit if it is still running after error
    }
}

export default connectDb